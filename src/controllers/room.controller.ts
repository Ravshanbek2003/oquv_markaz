import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Group, Room} from '../models'
import {checkBranches} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getRooms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch} = req.body
    const rooms = await Room.find({branch}).lean()
    res.status(StatusCodes.OK).json({rooms})
  } catch (error: any) {
    next(error)
  }
}

export const getRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const room = await Room.findById(id).lean()
    if (!room) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    checkBranches(req.body.user, room.branch)
    res.status(StatusCodes.OK).json(room)
  } catch (error: any) {
    next(error)
  }
}

export const addRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title, branch} = req.body
    if (await Room.exists({title, branch})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'room_already_exists'))
      return
    }
    await Room.create({title, branch})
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

export const editRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {title} = req.body
    const room = await Room.findById(id)
    if (!room) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    checkBranches(req.body.user, room.branch)
    room.title = title || room.title
    await room.save()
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

export const deleteRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const room = await Room.findById(id)
    if (!room) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'room_not_found'))
      return
    }
    checkBranches(req.body.user, room.branch)
    if (await Group.exists({room: room._id})) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'group_already_exists'))
      return
    }
    await room.deleteOne()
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
