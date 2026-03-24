import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {CollectionNames, Permission, Role, Status, StudyStatus} from '../constants'
import {Attendance, Comment, Group, Log, Payment, Student, Study} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'
import {regexEscape} from '../utils/regex-escape'

export const addStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch, fullName, phoneNumber, birthday, gender, parentPhone, group, startDate} = req.body
    const found = await Student.exists({branch, fullName, phoneNumber})
    if (found) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_already_exists'))
      return
    }
    const student = await Student.create({fullName, phoneNumber, branch, birthday, parentPhone, gender})
    if (group) {
      const groupFound = await Group.findById(group)
      if (!groupFound || branch !== groupFound?.branch) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
        return
      }
      await Study.create({
        student: student._id,
        group,
        startDate: new Date(startDate || Date.now()).toISOString().slice(0, 10),
      })
    }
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

export const getStudents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user, branch} = req.body
    const {
      teacher,
      course,
      status,
      study,
      group,
      search,
      page = '1',
      perPage = '25',
    } = req.query as Record<string, string | undefined>
    const studyStatus = (s: string) =>
      s.split(',').map(i => {
        switch (Number(i)) {
          case 1:
            return StudyStatus.ACTIVE
          case 2:
            return StudyStatus.FROZEN
          case 3:
            return StudyStatus.LEFT
          default:
            return StudyStatus.ACTIVE
        }
      })
    const [data = {students: [], page: Number(page), perPage: Number(perPage), total: 0, count: 1}] =
      await Student.aggregate([
        {
          $match: {
            $or: [
              {
                fullName: {$regex: regexEscape(search), $options: 'i'},
              },
              {
                phoneNumber: {$regex: regexEscape(search), $options: 'i'},
              },
              {
                parentPhone: {$regex: regexEscape(search), $options: 'i'},
              },
            ],
            status:
              user.role === Role.TEACHER
                ? Status.ACTIVE
                : status
                  ? {$in: status.split(',').map(Number)}
                  : Status.ACTIVE,
            branch,
          },
        },
        {
          $lookup: {
            from: CollectionNames.STUDY,
            localField: '_id',
            foreignField: 'student',
            as: 'groups',
            pipeline: [
              {
                $lookup: {
                  from: CollectionNames.GROUP,
                  localField: 'group',
                  foreignField: '_id',
                  as: 'group',
                  pipeline: [
                    {
                      $lookup: {
                        from: CollectionNames.USER,
                        localField: 'teacher',
                        foreignField: '_id',
                        as: 'teacher',
                        pipeline: [
                          {
                            $project: {
                              fullName: 1,
                            },
                          },
                        ],
                      },
                    },
                    {
                      $unwind: '$teacher',
                    },
                    {
                      $lookup: {
                        from: CollectionNames.COURSE,
                        localField: 'course',
                        foreignField: '_id',
                        as: 'course',
                        pipeline: [
                          {
                            $project: {
                              title: 1,
                            },
                          },
                        ],
                      },
                    },
                    {
                      $unwind: '$course',
                    },
                    {
                      $project: {
                        name: 1,
                        teacher: 1,
                        course: 1,
                      },
                    },
                  ],
                },
              },
              {
                $unwind: '$group',
              },
              {$project: {status: 1, group: 1}},
            ],
          },
        },
        {
          $match: {
            ...(user.role !== Role.TEACHER
              ? teacher
                ? {['groups.group.teacher._id']: {$in: teacher.split(',')}}
                : {}
              : {['groups.group.teacher._id']: user._id}),
            ...(group ? {['groups.group._id']: {$in: group.split(',')}} : {}),
            ...(course ? {['groups.group.course._id']: {$in: course.split(',')}} : {}),
            ...(study
              ? {
                  ['groups.status']: {
                    $in: studyStatus(study),
                  },
                }
              : {}),
          },
        },
        {$sort: {createdAt: -1}},
        {
          $project: {
            groups: 1,
            fullName: 1,
            phoneNumber: 1,
          },
        },
        {
          $facet: {
            students: [{$skip: Number(perPage) * Number(page) - Number(perPage)}, {$limit: Number(perPage)}],
            total: [{$count: 'total'}],
          },
        },
        {$unwind: '$total'},
        {
          $project: {
            students: 1,
            total: '$total.total',
          },
        },
        {
          $addFields: {
            page: Number(page),
            perPage: Number(perPage),
            count: {$ceil: {$divide: ['$total', Number(perPage)]}},
          },
        },
      ])
    res.status(StatusCodes.OK).json(data)
  } catch (error: any) {
    next(error)
  }
}

export const getStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const student = await Student.findById(id).populate<{branch: {_id: string; title: string}}>('branch', 'title')
    if (!student) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    if (user.role !== Role.TEACHER) {
      checkPermissions(user, student.branch._id, Permission.STUDENTS, Permission.PAYMENTS, Permission.GROUPS)
    } else {
      const groups = await Study.distinct('group', {student: id})
      const access = await Group.exists({_id: {$in: groups}, teacher: user._id})
      if (!access) {
        next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
        return
      }
    }
    const groups = await Study.find({student: id}).populate({
      path: 'group',
      populate: [
        {
          path: 'course',
          select: 'title lessonDuration duration price',
        },
        {
          path: 'teacher',
          select: 'fullName',
        },
        {
          path: 'room',
          select: 'title',
        },
      ],
    })
    res.status(StatusCodes.OK).json({...student.toObject(), groups})
  } catch (error: any) {
    next(error)
  }
}

export const editStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, fullName, phoneNumber, birthday, gender, parentPhone, status} = req.body
    const student = await Student.findById(id)
    if (!student) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    checkPermissions(user, student.branch, Permission.STUDENTS)
    student.fullName = fullName || student.fullName
    student.phoneNumber = phoneNumber || student.phoneNumber
    student.birthday = birthday || student.birthday
    student.gender = gender || student.gender
    student.parentPhone = parentPhone || student.parentPhone
    if (status ?? student.status !== status) {
      await Log.create({user: req.body.user._id, student: id, status})
    }
    student.status = status ?? student.status
    await student.save()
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

export const setGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, action, group, startDate, status} = req.body
    const student = await Student.findById(id)
    if (!student) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    const groupFound = await Group.findOne({_id: group, branch: student.branch})
    if (!groupFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (user.role !== Role.TEACHER) {
      checkPermissions(user, student.branch, Permission.STUDENTS, Permission.GROUPS)
    } else if (group.teacher !== user._id) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const studyFound = await Study.findOne({student: id, group})
    if (action === 'add') {
      if (studyFound) {
        next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'group_already_exists'))
        return
      }
      await Study.create({student: id, group, startDate})
    } else {
      if (!studyFound) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
        return
      }
      if (studyFound.status !== status) {
        await Log.create({user: user._id, student: id, group, oldStatus: studyFound.status, newStatus: status})
      }
      await studyFound.updateOne({$set: {status}})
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

export const deleteStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const student = await Student.findById(id)
    if (!student) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    checkPermissions(user, student.branch, Permission.STUDENTS)
    if (student.status) {
      next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'student_is_active'))
      return
    }
    await Study.deleteMany({student: id})
    await Log.deleteMany({student: id})
    await Payment.deleteMany({student: id})
    await Attendance.deleteMany({student: id})
    await Comment.deleteMany({student: id})
    // TODO: delete everything linked to student
    await student.deleteOne()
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
