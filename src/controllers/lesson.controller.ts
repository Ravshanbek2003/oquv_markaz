import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Role} from '../constants'
import {Group, Lesson} from '../models'
import {HttpException} from '../utils/http-exception'

export const getLessons = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const group = await Group.findById(id)
    if (!group) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (req.body.user.role === Role.TEACHER && group.teacher !== req.body.user._id) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const lessons = await Lesson.find({group: id}, {}, {sort: {date: 1}}).lean()
    res.status(StatusCodes.OK).json({lessons})
  } catch (error: any) {
    next(error)
  }
}

export const moveLesson = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {group, date, newDate, user} = req.body
    const groupFound = await Group.findById(group)
    if (!groupFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (user.role === Role.TEACHER && groupFound.teacher !== user._id) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const found = await Lesson.findOne({group, date})
    if (found) {
      next(
        new HttpException(
          StatusCodes.CONFLICT,
          ReasonPhrases.CONFLICT,
          found.status === 'moved' ? 'lesson_already_moved' : 'lesson_already_cancelled',
        ),
      )
      return
    }
    const movedLesson = await Lesson.findOne({group, date: newDate, newDate: date})
    if (movedLesson) {
      await movedLesson.deleteOne()
    } else {
      if (groupFound.days.includes(new Date(newDate).getDay())) {
        next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'lesson_already_exists'))
        return
      }
      await Lesson.create({group, status: 'moved', date, newDate})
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

export const restoreLesson = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {group, date, user} = req.body
    const lesson = await Lesson.findOne({group, date}).populate<{group: {_id: string; teacher: string}}>(
      'group',
      'teacher',
    )
    if (!lesson) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'lesson_not_found'))
      return
    }
    if (user.role === Role.TEACHER && lesson.group.teacher !== user._id) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    await lesson.deleteOne()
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

export const cancelLesson = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {group, date, user} = req.body
    const found = await Group.findById(group)
    if (!found) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    if (user.role === Role.TEACHER && found.teacher !== user._id) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const lesson = await Lesson.findOne({group, date})
    if (lesson) {
      next(
        new HttpException(
          StatusCodes.CONFLICT,
          ReasonPhrases.CONFLICT,
          lesson.status === 'moved' ? 'lesson_already_moved' : 'lesson_already_cancelled',
        ),
      )
      return
    }
    await Lesson.create({group, date, status: 'cancelled'})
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
