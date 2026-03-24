import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role} from '../constants'
import {Attendance, Group, Student, Study} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const setAttendance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {student, group, date, status} = req.body as Record<string, string>
    const {user} = req.body
    const studentFound = await Student.findById(student)
    if (!studentFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    const groupFound = await Study.exists({group, student})
    if (!groupFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (user.role === Role.TEACHER) {
      const teacherGroup = await Group.findOne({teacher: user._id, _id: group})
      if (!teacherGroup) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
        return
      }
    } else {
      checkPermissions(user, studentFound.branch, Permission.ATTENDANCE)
    }
    const attendance = await Attendance.findOne({student, group, date})
    if (attendance) {
      attendance.status = status || attendance.status
      await attendance.save()
    } else {
      await Attendance.create({student, group, date, status})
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

export const allAttendance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      group,
      year = `${new Date().getFullYear()}`,
      month = `${new Date().getMonth()}`,
    } = req.query as Record<string, string>
    const {user} = req.body
    const userGroup = await Group.findOne({teacher: user.role === Role.TEACHER ? user._id : {$ne: null}, _id: group})
    if (req.body.user.role !== Role.CEO && !userGroup) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    const start = `${year}-${month.padStart(2, '0')}-01`
    const end = new Date(start)
    end.setMonth(end.getMonth() + 1)
    const attendance = await Attendance.find({group, date: {$gte: start, $lt: end.toISOString().slice(0, 10)}})
    res.status(StatusCodes.OK).json({attendance})
  } catch (error: any) {
    next(error)
  }
}

export const unsetAttendance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const attendance = await Attendance.findById(id)
    if (!attendance) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'attendance_not_found'))
      return
    }
    const userGroup = await Group.findOne({
      teacher: user.role === Role.TEACHER ? user._id : {$ne: null},
      _id: attendance.group,
    })
    if (req.body.user.role !== Role.CEO && !userGroup) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    await attendance.deleteOne()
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
