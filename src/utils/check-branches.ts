import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {Permission, Role} from '../constants'
import {HttpException} from './http-exception'

export const checkBranches = (user: any, branchID: string) => {
  if (user.role !== Role.CEO && Array.isArray(user?.branches) && !user.branches?.includes(branchID)) {
    throw new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed')
  }
}

export const checkPermissions = (user: any, branchID: string, ...permissions: Permission[]) => {
  if (
    user.role !== Role.CEO &&
    !user.permissions.find(
      (p: {name: Permission; branch: string}) => p.branch === branchID && permissions.includes(p.name),
    )
  ) {
    throw new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed')
  }
}
