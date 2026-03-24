import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role, Status} from '../constants'
import {Course, Group, Lead, Room, Section, Student, Study, User} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getSections = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch} = req.body
    const sections = await Section.find({branch, status: Status.ACTIVE}).lean()
    res.status(StatusCodes.OK).json({sections})
  } catch (error: any) {
    next(error)
  }
}

export const getSection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const section = await Section.findById(id).lean()
    if (!section) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
      return
    }
    checkPermissions(req.body.user, section.branch, Permission.LEADS)
    res.status(StatusCodes.OK).json(section)
  } catch (error: any) {
    next(error)
  }
}

export const addSection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title, branch} = req.body
    if (await Section.exists({title, branch})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'section_already_exists'))
      return
    }
    await Section.create({title, branch})
    res.status(StatusCodes.CREATED).json({
      status: {
        code: StatusCodes.CREATED,
        msg: ReasonPhrases.CREATED,
      },
      msg: ReasonPhrases.CREATED,
    })
  } catch (error: any) {
    next(error)
  }
}

export const editSection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {title} = req.body
    const section = await Section.findById(id)
    if (!section) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
      return
    }
    checkPermissions(req.body.user, section.branch, Permission.LEADS)
    section.title = title || section.title
    await section.save()
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error: any) {
    next(error)
  }
}

export const sectionToGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {name, room, course, teacher, days, startTime, startDate, endDate} = req.body
    const section = await Section.findById(id)
    if (!section) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
      return
    }
    checkPermissions(req.body.user, section.branch, Permission.LEADS)
    const roomFound = await Room.exists({branch: section.branch, _id: room})
    if (!roomFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    const courseFound = await Course.findById(course)
    if (!courseFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    const teacherFound = await User.exists({
      _id: teacher,
      $or: [
        {role: {$in: [Role.CEO, Role.TEACHER]}, branches: section.branch},
        {role: Role.ADMIN, ['permissions.name']: Permission.ATTENDANCE, ['permissions.branch']: section.branch},
      ],
    })
    if (!teacherFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'teacher_found'))
      return
    }
    const groupExists = await Group.exists({
      name,
      branch: section.branch,
      status: Status.ACTIVE,
      endDate: {$gte: startDate},
    })
    if (groupExists) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'group_already_exists'))
      return
    }
    const somethingBusy = await Group.find({
      $or: [
        {
          $or: [{teacher}, {room}],
          days: {$in: days},
          startTime: {$gte: startTime, $lte: startTime + courseFound.lessonDuration},
          status: Status.ACTIVE,
          endDate: {$gte: new Date().toISOString().slice(0, 10)},
        },
      ],
    })
    if (somethingBusy?.length) {
      next(
        new HttpException(
          StatusCodes.CONFLICT,
          ReasonPhrases.CONFLICT,
          room !== somethingBusy[0].room ? 'teacher_busy' : 'room_busy',
        ),
      )
      return
    }
    const group = await Group.create({
      branch: section.branch,
      name: name || section.title,
      room,
      course,
      teacher,
      days,
      startTime,
      startDate,
      endDate,
    })
    const leads = await Lead.find({section: id})
    for (const lead of leads) {
      const student = await Student.create({
        fullName: lead.fullName,
        phoneNumber: lead.phoneNumber,
        branch: lead.branch,
      })
      await Study.create({group: group._id, student: student._id, startDate})
      await lead.deleteOne()
    }
    await section.deleteOne()
    res.status(StatusCodes.CREATED).json({
      status: {
        code: StatusCodes.CREATED,
        msg: ReasonPhrases.CREATED,
      },
      msg: ReasonPhrases.CREATED,
    })
  } catch (error: any) {
    next(error)
  }
}

export const deleteSection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const section = await Section.findById(id)
    if (!section) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
      return
    }
    checkPermissions(req.body.user, section.branch, Permission.LEADS)
    const leads = await Lead.countDocuments({section: id})
    if (leads) {
      await Lead.updateMany({section: id}, {$set: {status: Status.INACTIVE}})
      await section.updateOne({$set: {status: Status.INACTIVE}})
    } else {
      await section.deleteOne()
    }
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error: any) {
    next(error)
  }
}
