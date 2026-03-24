import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission} from '../constants'
import {Group, Log, Student} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id, page, perPage} = req.query as Record<string, string | undefined>
    const {user} = req.body
    const isStudentLogs = req.path.replace(/\//g, '').endsWith('student')
    const groupOrStudent = isStudentLogs ? await Student.findById(id) : await Group.findById(id)
    if (!groupOrStudent) {
      next(
        new HttpException(
          StatusCodes.NOT_FOUND,
          ReasonPhrases.NOT_FOUND,
          isStudentLogs ? 'student_not_found' : 'group_not_found',
        ),
      )
      return
    }
    checkPermissions(user, groupOrStudent.branch, Permission.GROUPS)
    const logs = await Log.find(isStudentLogs ? {student: id} : {group: id})
      .populate([
        {path: 'user', select: 'fullName'},
        {path: 'student', select: 'fullName'},
        {path: 'group', select: 'name'},
      ])
      .skip(Number(perPage || '20') * Number(page || '1') - Number(perPage || '20'))
      .limit(Number(perPage || '20'))
    const total = await Log.countDocuments(isStudentLogs ? {student: id} : {group: id})
    res.status(StatusCodes.OK).json({
      logs,
      page: Number(page || '1'),
      perPage: Number(perPage || '20'),
      total,
      count: Math.ceil(total / Number(perPage || '20')),
    })
  } catch (error: any) {
    next(error)
  }
}
