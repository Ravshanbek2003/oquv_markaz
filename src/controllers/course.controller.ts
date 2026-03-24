import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Course, Group} from '../models'
import {deleteFile} from '../utils/delete-file'
import {HttpException} from '../utils/http-exception'

export const addCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title, description, image, lessonDuration, duration, price, branch} = req.body
    if (await Course.exists({title, branch})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'course_already_exists'))
      return
    }
    await Course.create({title, description, image, lessonDuration, duration, price, branch})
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

export const getCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch} = req.body
    const courses = await Course.find({branch}).lean()
    res.status(StatusCodes.OK).json({courses})
  } catch (error: any) {
    next(error)
  }
}

export const getCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const course = await Course.findById(id).lean()
    if (!course) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(course)
  } catch (error: any) {
    next(error)
  }
}

export const editCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const course = await Course.findById(id)
    if (!course) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    const {title, description, image, lessonDuration, duration, price} = req.body
    course.title = title || course.title
    course.description = description || course.description
    course.lessonDuration = lessonDuration || course.lessonDuration
    course.duration = duration || course.duration
    course.price = price || course.price
    if (image && image !== course.image) {
      deleteFile(course.image)
      course.image = image
    }
    await course.save()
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

export const deleteCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const course = await Course.findById(id)
    if (!course) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'course_not_found'))
      return
    }
    if (await Group.exists({course: id})) {
      next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'group_already_exists'))
      return
    }
    deleteFile(course.image)
    await course.deleteOne()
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
