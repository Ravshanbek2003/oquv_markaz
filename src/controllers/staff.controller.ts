import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {CollectionNames, Permission, Role, Status} from '../constants'
import {Group, User} from '../models'
import {deleteFile} from '../utils/delete-file'
import {HashingHelpers} from '../utils/hashing-helpers'
import {HttpException} from '../utils/http-exception'
import {regexEscape} from '../utils/regex-escape'

export const getStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {role, search, status = '1'} = req.query as Record<string, string | undefined>
    const staff = await User.aggregate([
      {
        $match: {
          ...(role === Role.TEACHER
            ? {
                $or: [{role: {$in: [Role.TEACHER, Role.CEO]}}, {['permissions.name']: Permission.ATTENDANCE}],
              }
            : {role: role || {$in: [Role.TEACHER, Role.ADMIN]}}),
          fullName: {$regex: search ? regexEscape(search) : '', $options: 'i'},
          status: status === '0' ? Status.INACTIVE : Status.ACTIVE,
          branches: req.body.branch,
        },
      },
      ...(role === Role.TEACHER
        ? [
            {
              $lookup: {
                from: CollectionNames.GROUP,
                localField: '_id',
                foreignField: 'teacher',
                as: 'groups',
              },
            },
          ]
        : []),
      {
        $project: {
          fullName: 1,
          avatar: 1,
          role: 1,
          phoneNumber: 1,
          telegram: 1,
          ...(role === Role.TEACHER ? {groups: {$size: '$groups'}, percent: 1} : {}),
        },
      },
    ])
    res.status(StatusCodes.OK).json({staff})
  } catch (error: any) {
    next(error)
  }
}

export const getStaffById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const staff = await User.findOne({
      _id: id,
      branches: {$in: user.branches},
      ...(user.role !== Role.CEO ? {status: Status.ACTIVE} : {}),
    })
      .populate('branches', 'title')
      .lean()
    if (!staff) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'user_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(staff)
  } catch (error: any) {
    next(error)
  }
}

export const addStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user, fullName, phoneNumber, password, branches, telegram, avatar, role, percent, permissions} = req.body
    if (user.role === Role.ADMIN && role !== Role.TEACHER) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    const found = await User.exists({phoneNumber})
    if (found) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'user_already_exists'))
      return
    }
    if (role === Role.TEACHER && typeof percent !== 'number') {
      next(
        new HttpException(StatusCodes.UNPROCESSABLE_ENTITY, ReasonPhrases.UNPROCESSABLE_ENTITY, 'please_enter_percent'),
      )
      return
    }
    await User.create({
      fullName,
      phoneNumber,
      password: await HashingHelpers.generatePassword(password),
      role,
      permissions: role !== Role.TEACHER ? permissions : [],
      branches,
      telegram,
      avatar,
      percent,
    })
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

export const editStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, fullName, phoneNumber, password, branches, telegram, avatar, percent, permissions, status} = req.body
    const staff = await User.findOne({_id: id, role: {$ne: Role.CEO}}, '+password')
    if (!staff) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'user_not_found'))
      return
    }
    if (user.role === Role.ADMIN && staff.role !== (Role.TEACHER as string)) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    if (user.role === Role.CEO) {
      if (
        staff.role !== (Role.TEACHER as string) &&
        permissions?.length &&
        branches?.length &&
        permissions.some(({branch}: {branch: string}) => !branches.includes(branch))
      ) {
        next(
          new HttpException(
            StatusCodes.UNPROCESSABLE_ENTITY,
            ReasonPhrases.UNPROCESSABLE_ENTITY,
            'please_enter_permissions',
          ),
        )
        return
      }
      staff.permissions = staff.role === (Role.ADMIN as string) && permissions?.length ? permissions : staff.permissions
      staff.branches = branches?.length ? branches : staff.branches
      // TODO: Unlink all data from deleted branches
      staff.status = status ?? staff.status
    }
    staff.fullName = fullName || staff.fullName
    if (await User.exists({phoneNumber: phoneNumber !== staff.phoneNumber ? phoneNumber : undefined})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'user_already_exists'))
      return
    }
    staff.phoneNumber = phoneNumber || staff.phoneNumber
    staff.password =
      password && user.role === Role.CEO ? await HashingHelpers.generatePassword(password) : staff.password
    staff.telegram = telegram || staff.telegram
    if (avatar && avatar !== staff.avatar) {
      deleteFile(staff.avatar)
      staff.avatar = avatar
    }
    staff.percent = percent || staff.percent
    await staff.save()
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

export const deleteStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const staff = await User.findOne({_id: id, role: {$ne: Role.CEO}})
    if (!staff) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'user_not_found'))
      return
    }
    if (staff.status) {
      next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'staff_is_active'))
      return
    }
    if (await Group.exists({teacher: id})) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'group_already_exists'))
      return
    }
    deleteFile(staff.avatar)
    // TODO: Delete staff linked everything
    await staff.deleteOne()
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
