import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Permission, Role} from '../constants'
import {HttpException} from '../utils/http-exception'

export const Ceo = () => (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user} = req.body
    if (user?.role !== Role.CEO) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    next()
  } catch (error: any) {
    next(error)
  }
}

export const Admin =
  (...permissions: Permission[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const {user, branch, branches} = req.body
      if (user?.role === Role.CEO) {
        next()
        return
      }

      if (
        user?.role === Role.ADMIN &&
        branches?.length &&
        branches?.every(
          (b: string) =>
            !!user?.branches?.includes(b) &&
            !!user?.permissions?.find(
              (p: {name: Permission; branch: string}) => p.branch === b && permissions.includes(p.name),
            ),
        )
      ) {
        next()
        return
      }

      if (
        user?.role === Role.ADMIN &&
        branch &&
        user?.permissions?.find(
          (p: {name: Permission; branch: string}) => p.branch === branch && permissions.includes(p.name),
        )
      ) {
        next()
        return
      }

      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
    } catch (error: any) {
      next(error)
    }
  }

export const Teacher = () => (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user} = req.body
    if (user?.role === Role.CEO) {
      next()
      return
    }

    if (
      user?.role === Role.ADMIN &&
      [Permission.ATTENDANCE, Permission.STUDENTS, Permission.TEACHERS, Permission.GROUPS, Permission.PAYMENTS].some(
        p => !!user.permissions.find((po: {name: Permission}) => po.name === p),
      )
    ) {
      next()
      return
    }

    if (user?.role !== Role.TEACHER) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }

    next()
  } catch (error: any) {
    next(error)
  }
}
