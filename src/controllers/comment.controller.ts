import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Comment, Student} from '../models'
import {HttpException} from '../utils/http-exception'

export const getComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {student} = req.query
    const comments = await Comment.find({student}).populate('user', 'fullName').lean()
    res.status(StatusCodes.OK).json({comments})
  } catch (error) {
    next(error)
  }
}

export const getComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const comment = await Comment.findById(id).lean()
    if (!comment) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'comment_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(comment)
  } catch (error) {
    next(error)
  }
}

export const addComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {message, user, student} = req.body
    const studentFound = await Student.findById(student)
    if (!studentFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'student_not_found'))
      return
    }
    if (await Comment.exists({student, message})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'comment_already_exists'))
      return
    }
    await Comment.create({message, user: user._id, student})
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

export const editComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {message} = req.body

    const comment = await Comment.findById(id)
    if (!comment) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'comment_not_found'))
      return
    }
    comment.message = message || comment.message
    await comment.save()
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

export const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const comment = await Comment.findById(id)
    if (!comment) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'comment_not_found'))
      return
    }
    await comment.deleteOne()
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
