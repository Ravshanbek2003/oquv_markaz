import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Role, Status, StudyStatus} from '../constants'
import {Branch, Group, Lead, Payment, Settings, Study} from '../models'
import {deleteFile} from '../utils/delete-file'
import {HttpException} from '../utils/http-exception'

export const getCompany = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const company = await Settings.findById('0')
    if (!company) {
      res.status(StatusCodes.OK).json(await Settings.create({_id: '0'}))
      return
    }
    res.status(StatusCodes.OK).json(company)
  } catch (error) {
    next(error)
  }
}

export const updateSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {name, logo, media, about, socials, color} = req.body as {
      name: string
      logo: string
      media: string[]
      about: string
      color: string
      socials: {_id: string; url: string}[]
    }
    const existing = await Settings.findById('0')
    if (!existing) {
      if (name) {
        await Settings.create({_id: '0', name, logo, media: media || [], about, socials: socials || [], color})
      } else {
        next(
          new HttpException(StatusCodes.UNPROCESSABLE_ENTITY, ReasonPhrases.UNPROCESSABLE_ENTITY, 'please_enter_name'),
        )
        return
      }
      res.status(StatusCodes.OK).json({
        status: {
          code: StatusCodes.OK,
          msg: ReasonPhrases.OK,
        },
        msg: ReasonPhrases.OK,
      })
      return
    }
    if (logo && logo !== existing.logo) {
      deleteFile(existing.logo)
      existing.logo = logo
    }
    if (media?.length) {
      for (const deleting of existing.media.filter(i => !media.includes(i))) {
        deleteFile(deleting)
      }
      await existing.updateOne({$set: {media}})
    }
    if (socials?.length) {
      await existing.updateOne({$set: {socials}})
    }
    existing.color = color || existing.color
    existing.name = name || existing.name
    existing.about = about || existing.about

    await existing.save()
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

export const dashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch: id} = req.query
    const branch = await Branch.findById(id)
    if (!branch) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'branch_not_found'))
      return
    }
    const activeLeads = await Lead.countDocuments({branch: id, status: Status.ACTIVE})
    const groups = await Group.distinct('_id', {
      branch: id,
      status: Status.ACTIVE,
      ...(req.body.user.role === Role.TEACHER ? {teacher: req.body.user._id} : {}),
    })
    const activeStudents = await Study.distinct('student', {group: {$in: groups}, status: StudyStatus.ACTIVE})
    const leftStudents = await Study.distinct('student', {group: {$in: groups}, status: StudyStatus.LEFT})
    const paidThisMonth = await Payment.countDocuments({
      group: {$in: groups},
      students: {$in: activeStudents},
      date: {$gte: new Date(new Date().setDate(1)).toISOString().slice(0, 10)},
    })
    res.status(StatusCodes.OK).json({
      activeLeads,
      activeStudents: new Set(activeStudents).size,
      paidThisMonth,
      leftStudents: new Set(leftStudents).size,
    })
  } catch (error: any) {
    next(error)
  }
}
