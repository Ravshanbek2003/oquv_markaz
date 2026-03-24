import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {CollectionNames, Permission, Status, StudyStatus} from '../constants'
import {Branch, Group, Payment, Student, Study, User} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const addPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user, group, student, amount, date, method, comment} = req.body
    const groupFound = await Group.findById(group)
    if (!groupFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    checkPermissions(user, groupFound.branch, Permission.PAYMENTS)
    const study = await Study.findOne({student, group}).populate<{student?: {_id: string; status: Status}}>(
      'student',
      'status',
    )
    if (study?.student?.status !== Status.ACTIVE) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'study_not_found'))
      return
    }
    const teacher = await User.findById(groupFound.teacher)
    if (!teacher) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'teacher_not_found'))
      return
    }
    if (typeof teacher.percent !== 'number') {
      next(new HttpException(StatusCodes.FAILED_DEPENDENCY, ReasonPhrases.FAILED_DEPENDENCY, 'set_teacher_percent'))
      return
    }
    const exists = await Payment.findOne({student, group, date, amount, method, comment})
    if (exists) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'payment_already_exists'))
      return
    }
    await Payment.create({group, student, date, method, comment, amount, receiver: user._id})
    await teacher.updateOne({$inc: {balance: (amount / 100) * teacher.percent}})
    await Branch.findByIdAndUpdate(group.branch, {$inc: {balance: (amount / 100) * (100 - teacher.percent)}})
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

export const getPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {student} = req.query
    const studentFound = await Student.findById(student)
    if (studentFound?.status !== Status.ACTIVE) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    checkPermissions(req.body.user, studentFound.branch, Permission.PAYMENTS)
    const payments = await Payment.find({student})
      .populate([
        {path: 'student', select: 'fullName phoneNumber'},
        {path: 'receiver', select: 'fullName'},
        {path: 'group', select: 'name'},
      ])
      .lean()
    res.status(StatusCodes.OK).json({payments})
  } catch (error: any) {
    next(error)
  }
}

export const getIncome = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lastMoth = new Date()
    lastMoth.setMonth(lastMoth.getMonth() - 1)
    const {
      startDate = lastMoth.toISOString().slice(0, 10),
      endDate = new Date().toISOString().slice(0, 10),
      group,
      teacher = {$ne: null},
    } = req.query as Record<string, string>
    const {branch} = req.body
    const groups = await Group.distinct('_id', {branch, teacher, status: Status.ACTIVE})
    const payments = await Payment.aggregate([
      {$match: {group: group || {$in: groups}, date: {$gte: startDate, $lte: endDate}}},
      {
        $lookup: {
          from: CollectionNames.STUDENT,
          localField: 'student',
          foreignField: '_id',
          as: 'student',
          pipeline: [{$match: {status: Status.ACTIVE}}, {$project: {fullName: 1, phoneNumber: 1}}],
        },
      },
      {
        $lookup: {
          from: CollectionNames.USER,
          localField: 'receiver',
          foreignField: '_id',
          as: 'receiver',
          pipeline: [{$project: {fullName: 1}}],
        },
      },
      {
        $lookup: {
          from: CollectionNames.GROUP,
          localField: 'group',
          foreignField: '_id',
          as: 'group',
          pipeline: [{$project: {name: 1}}],
        },
      },
      {$unwind: '$student'},
      {$unwind: '$receiver'},
      {$unwind: '$group'},
      {$sort: {date: -1}},
    ])
    res.status(StatusCodes.OK).json({payments})
  } catch (error: any) {
    next(error)
  }
}

export const getExpected = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {group, teacher = {$ne: null}} = req.query as Record<string, string>
    const {branch} = req.body
    const groups = await Group.find({branch, teacher, status: Status.ACTIVE})
    const groupIds = groups.map(item => item._id)
    const students = await Study.find({group: group || {$in: groupIds}, status: StudyStatus.ACTIVE})
      .populate<{
        group: {
          _id: string
          course: {
            lessonDuration: number
            duration: number
            price: number
          }
        }
      }>({
        path: 'group',
        select: 'course',
        populate: {
          path: 'course',
          select: 'lessonDuration duration price',
        },
      })
      .populate<{student: {_id: string; fullName: string; phoneNumber: string; status: Status}}>(
        'student',
        'fullName phoneNumber status',
      )
      .lean()
    const studentIds = students.map(item => item.student._id)
    const [{payments} = {payments: {}}] = await Payment.aggregate([
      {$match: {group: group || {$in: groupIds}, student: {$in: studentIds}}},
      {$sort: {student: 1, date: -1}},
      {
        $group: {
          _id: '$student',
          total: {$sum: '$amount'},
        },
      },
      {
        $group: {
          _id: null,
          payments: {$push: {k: '$_id', v: '$total'}},
        },
      },
      {
        $project: {
          payments: {$arrayToObject: '$payments'},
        },
      },
    ])
    const data = students.reduce(
      (acc, item) => {
        if (item.student.status !== Status.ACTIVE) {
          return acc
        }
        const oneMonth = 1000 * 60 * 60 * 24 * 30
        const past = new Date().getTime() - new Date(item.startDate).getTime()
        const months = Math.floor(past / oneMonth)
        const expected = (item?.group?.course?.price || 0) * months
        const paid = payments[item.student._id] || 0
        const prev = acc[item.student._id]
        if (expected > 0) {
          acc[item.student._id] = {expected: expected + (prev?.expected || 0), paid, student: item.student}
        }
        return acc
      },
      {} as Record<string, any>,
    )
    res.status(StatusCodes.OK).json({data})
  } catch (error: any) {
    next(error)
  }
}

export const deletePayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const payment = await Payment.findById(id).populate<{group: {_id: string; branch: string; teacher: string}}>(
      'group',
      'branch teacher',
    )
    if (!payment) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'payment_not_found'))
      return
    }
    const teacher = await User.findById(payment.group.teacher)
    if (!teacher) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'teacher_not_found'))
      return
    }
    checkPermissions(req.body.user, payment.group.branch, Permission.PAYMENTS)
    if (typeof teacher.percent !== 'number') {
      next(new HttpException(StatusCodes.FAILED_DEPENDENCY, ReasonPhrases.FAILED_DEPENDENCY, 'set_teacher_percent'))
      return
    }
    await teacher.updateOne({$inc: {balance: -1 * ((payment.amount / 100) * teacher.percent)}})
    await Branch.findByIdAndUpdate(payment.group.branch, {
      $inc: {balance: -1 * ((payment.amount / 100) * (100 - teacher.percent))},
    })
    await payment.deleteOne()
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
