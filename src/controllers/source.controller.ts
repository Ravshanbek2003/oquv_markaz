import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role} from '../constants'
import {Lead, Source} from '../models'
import {HttpException} from '../utils/http-exception'

export const getSources = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sources = await Source.find().lean()
    const [{leads} = {leads: {}}] = await Lead.aggregate([
      {
        $match: {source: {$exists: true}},
      },
      {
        $group: {
          _id: '$source',
          count: {
            $sum: 1,
          },
        },
      },
      {
        $group: {
          _id: null,
          leads: {
            $push: {k: '$_id', v: '$count'},
          },
        },
      },
      {
        $project: {
          leads: {$arrayToObject: '$leads'},
        },
      },
    ])
    res.status(StatusCodes.OK).json({sources: sources.map(source => ({...source, leads: leads[source._id] || 0}))})
  } catch (error: any) {
    next(error)
  }
}

export const getSource = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const source = await Source.findById(id).lean()
    if (!source) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'source_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(source)
  } catch (error: any) {
    next(error)
  }
}

export const addSource = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title, user} = req.body
    if (user.role !== Role.CEO && !user.permissions.find(({name}: {name: Permission}) => name === Permission.LEADS)) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    if (await Source.exists({title})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'source_already_exists'))
      return
    }
    await Source.create({title})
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

export const editSource = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {title, user} = req.body
    if (user.role !== Role.CEO && !user.permissions.find(({name}: {name: Permission}) => name === Permission.LEADS)) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const source = await Source.findById(id)
    if (!source) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'source_not_found'))
      return
    }
    source.title = title || source.title
    await source.save()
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

export const deleteSource = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const source = await Source.findByIdAndDelete(id)
    if (!source) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'source_not_found'))
      return
    }
    await Lead.updateMany({source: id}, {$unset: {source: 1}})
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
