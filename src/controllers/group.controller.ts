import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role, Status, StudyStatus} from '../constants'
import {Attendance, Course, Group, Lesson, Log, Payment, Room, Student, Study, User} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getGroups = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch, user} = req.body
    const {status, course, teacher, room} = req.query as Record<string, string | undefined>
    const access =
      user.role === Role.CEO ||
      (user.role === Role.ADMIN &&
        [Permission.GROUPS, Permission.STUDENTS].some(permission =>
          user.permissions.find(
            (p: {name: Permission; branch: string}) => p.name === permission && p.branch === branch,
          ),
        ))
    const groups = await Group.find(
      {
        branch,
        status: status ? {$in: status.split(',').map(Number)} : Status.ACTIVE,
        ...(access ? {teacher: teacher ? {$in: teacher.split(',')} : {$ne: null}} : {teacher: user._id}),
        ...(course ? {course: {$in: course.split(',')}} : {}),
        ...(room ? {room: {$in: room.split(',')}} : {}),
      },
      {
        name: 1,
        course: 1,
        teacher: 1,
        room: 1,
        startTime: 1,
        startDate: 1,
        endDate: 1,
        days: 1,
      },
    )
      .populate('course', 'title lessonDuration')
      .populate('room', 'title')
      .populate('teacher', 'fullName')
      .lean()
    const [{data} = {data: {}}] = await Study.aggregate([
      {
        $match: {
          group: {$in: groups.map(g => g._id)},
          status: StudyStatus.ACTIVE,
        },
      },
      {
        $group: {
          _id: '$group',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $group: {
          _id: null,
          data: {
            $push: {k: '$_id', v: '$count'},
          },
        },
      },
      {
        $project: {
          data: {$arrayToObject: '$data'},
        },
      },
    ])
    res.status(StatusCodes.OK).json({
      groups: groups.map(group => ({
        ...group,
        students: data[group._id],
      })),
    })
  } catch (error: any) {
    next(error)
  }
}

export const getGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const group = await Group.findById(id)
      .populate('course', 'title lessonDuration duration price')
      .populate('room', 'title')
      .populate<{teacher: {_id: string; fullName: string}}>('teacher', 'fullName')
      .lean()
    if (!group) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (user.role !== Role.TEACHER) {
      checkPermissions(user, group.branch, Permission.GROUPS)
    } else if (group.teacher._id !== user._id) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    const students = await Study.find({group: id, status: StudyStatus.ACTIVE})
      .populate<{
        student: {_id: string; status: Status}
      }>('student', 'status')
      .lean()
    res
      .status(StatusCodes.OK)
      .json({...group, students: students.filter(s => s.student.status === Status.ACTIVE).length})
  } catch (error: any) {
    next(error)
  }
}

export const addGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch, name, room, course, teacher, days, startTime, startDate, endDate} = req.body
    const roomFound = await Room.exists({branch, _id: room})
    if (!roomFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    const courseFound = await Course.findOne({_id: course, branch})
    if (!courseFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    const teacherFound = await User.exists({
      _id: teacher,
      $or: [
        {role: {$in: [Role.CEO, Role.TEACHER]}, branches: branch},
        {role: Role.ADMIN, ['permissions.name']: Permission.ATTENDANCE, ['permissions.branch']: branch},
      ],
    })
    if (!teacherFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'teacher_found'))
      return
    }
    const groupFound = await Group.exists({
      name,
      branch,
      status: Status.ACTIVE,
      endDate: {$gte: startDate},
    })
    if (groupFound) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'group_already_exists'))
      return
    }
    const teacherOrRoomBusy = await Group.find({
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
    if (teacherOrRoomBusy?.length) {
      next(
        new HttpException(
          StatusCodes.CONFLICT,
          ReasonPhrases.CONFLICT,
          room !== teacherOrRoomBusy[0].room ? 'teacher_busy' : 'room_busy',
        ),
      )
      return
    }
    await Group.create({
      branch,
      name,
      room,
      course,
      teacher,
      days,
      startTime,
      startDate,
      endDate,
    })
    res.status(StatusCodes.CREATED).json({
      status: {
        code: StatusCodes.CREATED,
        msg: ReasonPhrases.CREATED,
      },
      msg: ReasonPhrases.CREATED,
    })
  } catch (error) {
    next(error)
  }
}

export const editGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, name, room, course, teacher, days, startTime, startDate, status, endDate} = req.body
    const group = await Group.findById(id)
    if (!group) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    checkPermissions(user, group.branch, Permission.GROUPS)
    const roomFound = await Room.exists({branch: group.branch, _id: room || group.room})
    if (!roomFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    const courseFound = await Course.findOne({_id: course || group.course, branch: group.branch})
    if (!courseFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    const teacherFound = await User.exists({
      _id: teacher || group.teacher,
      $or: [
        {role: {$in: [Role.CEO, Role.TEACHER]}, branches: group.branch},
        {role: Role.ADMIN, ['permissions.name']: Permission.ATTENDANCE, ['permissions.branch']: group.branch},
      ],
    })
    if (!teacherFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'teacher_found'))
      return
    }
    const groupFound = await Group.exists({
      name,
      branch: group.branch,
      status: Status.ACTIVE,
      endDate: {$gte: startDate || group.startDate},
    })
    if (name && name !== group.name && groupFound) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'group_already_exists'))
      return
    }
    const teacherOrRoomBusy = await Group.find({
      $or: [
        {
          $or: [{teacher: teacher || group.teacher}, {room: room || group.room}],
          days: {$in: days?.length ? days : group.days},
          startTime: {
            $gte: startTime || group.startTime,
            $lte: (startTime || group.startTime) + courseFound.lessonDuration,
          },
          status: Status.ACTIVE,
          endDate: {$gte: new Date().toISOString().slice(0, 10)},
        },
      ],
    })
    if (
      Object.entries({teacher, room, startTime, days}).some(([key, value]) => value && group.get(key) !== value) &&
      teacherOrRoomBusy.length &&
      teacherOrRoomBusy.some(busy => busy._id !== id)
    ) {
      next(
        new HttpException(
          StatusCodes.CONFLICT,
          ReasonPhrases.CONFLICT,
          room !== teacherOrRoomBusy[0].room ? 'teacher_busy' : 'room_busy',
        ),
      )
      return
    }
    await group.updateOne({
      $set: {
        name: name || group.name,
        room: room || group.room,
        course: course || group.course,
        teacher: teacher || group.teacher,
        days: days?.length ? days : group.days,
        startTime: startTime || group.startTime,
        startDate: startDate || group.startDate,
        status: status ?? group.status,
        endDate: endDate || group.endDate,
      },
    })
    res.status(StatusCodes.OK).json({
      status: {
        code: StatusCodes.OK,
        msg: ReasonPhrases.OK,
      },
      msg: ReasonPhrases.OK,
    })
  } catch (error) {
    next(error)
  }
}

export const addStudents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {students, startDate, user} = req.body
    const group = await Group.findById(id)
    if (!group) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    checkPermissions(user, group.branch, Permission.GROUPS, Permission.STUDENTS)
    const studentsFound = await Student.find({_id: {$in: students}, branch: group.branch}).lean()
    if (studentsFound.length !== students.length) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'some_students_not_found'))
      return
    }
    const already = await Study.find({group: id, student: {$in: students}})
    const leftStudents = already.filter(a => a.status === (StudyStatus.LEFT as string))
    if (already.length - leftStudents.length) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'some_students_already_added'))
      return
    }
    if (leftStudents.length) {
      for (const student of leftStudents) {
        await Log.create({
          user: user._id,
          group: student.group,
          student: student.student,
          oldStatus: StudyStatus.LEFT,
          newStatus: StudyStatus.ACTIVE,
          date: new Date(),
        })
        await student.updateOne({$set: {status: StudyStatus.ACTIVE, startDate}})
      }
    }
    await Study.insertMany(students.map((student: string) => ({group: id, student, startDate})))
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

export const deleteGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const group = await Group.findById(id)
    if (!group) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    checkPermissions(req.body.user, group.branch, Permission.GROUPS)
    if (group.status) {
      next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'group_is_active'))
      return
    }
    await Study.deleteMany({group: id})
    await Log.deleteMany({group: id})
    await Attendance.deleteMany({group: id})
    await Lesson.deleteMany({group: id})
    await Payment.deleteMany({group: id})
    await Log.deleteMany({group: id})
    // TODO: Delete everything linked to group
    await group.deleteOne()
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
