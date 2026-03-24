import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role} from '../constants'
import {Notification, User} from '../models'
import {checkBranches} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user, branch} = req.body
    const {type = 'new'} = req.query as {type?: 'new' | 'all'}
    const access = user.role === Role.CEO || user.permissions.includes(Permission.NOTIFICATION)
    const notifications = await Notification.aggregate([
      {
        $match: {
          ['users._id']: access ? {$ne: null} : user._id,
          ...(type !== 'all' ? {['users.seen']: 0} : {}),
          branch,
        },
      },
      {
        $addFields: {
          seen: {
            $reduce: {
              input: '$users',
              initialValue: 0,
              in: {$add: ['$$value', '$$this.seen']},
            },
          },
          users: access ? '$users' : {$filter: {input: '$users', as: 'user', cond: {$eq: ['$$user._id', user._id]}}},
        },
      },
      {
        $sort: {createdAt: -1},
      },
      {
        $project: {
          title: 1,
          seen: type === 'new' ? {$literal: 0} : access ? '$seen' : {$first: '$users.seen'},
          createdAt: 1,
        },
      },
    ])
    res.status(StatusCodes.OK).json({notifications})
  } catch (error: any) {
    next(error)
  }
}

export const getNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const data = await Notification.findOne({
      _id: id,
      ['users._id']: user.role === Role.CEO ? {$ne: null} : user._id,
    })

    if (!data) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'notification_not_found'))
      return
    }

    checkBranches(user, data.branch)

    const newOne = data.users.find(({seen, _id}) => _id === user._id && !seen)

    if (newOne) {
      newOne.seen = 1
      data.markModified('users')
      await data.save()
    }

    res.status(StatusCodes.OK).json({
      ...data.toObject(),
      users: user.role !== Role.CEO ? undefined : data.users,
      seen: user.role === Role.CEO ? data.users.reduce((acc, {seen}) => Number(acc + seen), 0) : undefined,
    })
  } catch (error: any) {
    next(error)
  }
}

export const addNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch, title, users = [], message} = req.body
    if (await Notification.exists({branch, title})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'notification_already_exists'))
      return
    }
    if (!users.length) {
      const userIds = await User.distinct('_id', {
        _id: {$ne: req.body.user._id},
        branches: branch,
        role: {$ne: Role.CEO},
      })
      for (const userId of userIds) {
        users.push({_id: userId, seen: false})
      }
    } else {
      users.forEach((userId: string, i: number) => {
        users[i] = {_id: userId, seen: false}
      })
    }
    await Notification.create({title, users, branch, message})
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

export const editNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, title, users = [], message, all = false} = req.body
    const data = await Notification.findById(id)
    if (!data) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'notification_not_found'))
      return
    }
    checkBranches(user, data.branch)
    data.title = title || data.title
    data.message = message || data.message
    if (users?.length) {
      data.users = users.map((userId: string) => {
        const found = data.users.find(({_id}) => _id === userId)
        if (found) {
          return found as {_id: string; seen: number}
        }
        return {_id: userId, seen: false}
      })
    }
    if (all) {
      const userIds = await User.distinct('_id', {
        _id: {$nin: data.users.map(({_id}) => _id as string)},
        branches: data.branch,
        role: {$ne: Role.CEO},
      })
      for (const userId of userIds) {
        data.users.push({_id: userId, seen: false})
      }
    }
    await data.save()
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

export const deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const data = await Notification.findById(id)
    if (!data) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'notification_not_found'))
      return
    }
    checkBranches(user, data.branch)
    await data.deleteOne()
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
