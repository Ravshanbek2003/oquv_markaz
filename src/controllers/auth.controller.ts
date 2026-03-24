import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Role, Status} from '../constants'
import {User} from '../models'
import {deleteFile} from '../utils/delete-file'
import {HashingHelpers} from '../utils/hashing-helpers'
import {HttpException} from '../utils/http-exception'
import {JwtHelpers} from '../utils/jwt-helpers'

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {phoneNumber, password} = req.body
    const user = await User.findOne({phoneNumber}, '+password')
    if (!user) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'user_not_found_or_password_incorrect'))
      return
    }

    const matched = await HashingHelpers.comparePassword(password, user.password)

    if (!matched) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'user_not_found_or_password_incorrect'))
      return
    }

    const token = JwtHelpers.sign({id: user._id})

    res.status(StatusCodes.OK).json({token})
  } catch (error: any) {
    next(error)
  }
}

export const signupCeo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {fullName, phoneNumber, password, regKey} = req.body
    if (regKey !== process.env.REG_KEY) {
      next(new HttpException(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN, 'you_are_not_allowed'))
      return
    }
    if (await User.findOne({phoneNumber})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'user_already_exists'))
      return
    }
    await User.create({
      fullName,
      phoneNumber,
      password: await HashingHelpers.generatePassword(password),
      status: Status.ACTIVE,
      role: Role.CEO,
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

export const getMe = (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user} = req.body
    res.status(StatusCodes.OK).json({...user.toObject(), password: undefined})
  } catch (error: any) {
    next(error)
  }
}

export const editMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {user, fullName, avatar, oldPassword, newPassword, telegram} = req.body
    if (fullName && fullName !== user.fullName) {
      user.fullName = fullName
    }
    if (newPassword) {
      const match = await HashingHelpers.comparePassword(oldPassword, user.password)
      if (match) {
        user.password = await HashingHelpers.generatePassword(newPassword)
      } else {
        next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'old_password_incorrect'))
        return
      }
    }
    if (avatar && avatar !== user.avatar) {
      deleteFile(user.avatar)
      user.avatar = avatar
    }
    user.telegram = telegram || user.telegram
    await user.save()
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
