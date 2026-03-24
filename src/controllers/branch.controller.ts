import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role, Status} from '../constants'
import {Branch, Notification, Room, Section} from '../models'
import {checkBranches} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const getBranches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user} = req.body
    const branches = await Branch.find(
      {
        status: user.role === Role.CEO ? {$ne: -1} : Status.ACTIVE,
        _id: {$in: user.branches},
      },
      user.role === Role.CEO || user.permissions.includes(Permission.BUDGET) ? undefined : {balance: 0},
    ).lean()
    res.status(StatusCodes.OK).json({branches})
  } catch (error: any) {
    next(error)
  }
}

export const getBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    checkBranches(user, id)
    const branch = await Branch.findById(
      id,
      user.role === Role.CEO || user.permissions.includes(Permission.BUDGET) ? undefined : {balance: 0},
    ).lean()
    if (!branch) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'branch_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(branch)
  } catch (error: any) {
    next(error)
  }
}

export const addBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title, user} = req.body
    if (await Branch.exists({title})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'branch_already_exists'))
      return
    }
    const branch = await Branch.create({title})
    await user.updateOne({$push: {branches: branch._id}})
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

export const editBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {title, status} = req.body
    const branch = await Branch.findById(id)
    if (!branch) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'branch_not_found'))
      return
    }
    branch.title = title || branch.title
    if (status === Status.INACTIVE && branch.status !== status) {
      branch.status = Status.INACTIVE
      // TODO: ARCHIVE EVERYTHING FROM BRANCH
    }
    if (status === Status.ACTIVE && branch.status !== status) {
      branch.status = Status.ACTIVE
      // TODO: ACTIVATE EVERYTHING FROM BRANCH
    }
    await branch.save()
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

export const deleteBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const branch = await Branch.findById(id)
    if (!branch) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'branch_not_found'))
      return
    }
    await user.updateOne({$pull: {branches: id}})
    await Room.deleteMany({branch: id})
    await Section.deleteMany({branch: id})
    await Notification.deleteMany({branch: id})
    // TODO: DELETE EVERYTHING FROM BRANCH
    await branch.deleteOne()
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
