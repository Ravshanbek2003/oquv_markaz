import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {CollectionNames, Permission, Status} from '../constants'
import {Group, Lead, Section, Source, Student, Study} from '../models'
import {checkPermissions} from '../utils/check-branches'
import {HttpException} from '../utils/http-exception'

export const addLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {branch, fullName, phoneNumber, section, source} = req.body
    const sectionFound = await Section.findOne({branch, _id: section, status: Status.ACTIVE})
    if (!sectionFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
      return
    }
    const found = await Lead.findOne({branch, phoneNumber, fullName})
    if (found) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'lead_already_exists'))
      return
    }
    await Lead.create({branch, section, source, fullName, phoneNumber})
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

export const getLeads = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {section, source, status, search = '', page = '1', perPage = '20'} = req.query as Record<string, string>
    const {branch} = req.body
    const [data = {leads: [], page: Number(page), perPage: Number(perPage), total: 0, count: 1}] = await Lead.aggregate(
      [
        {
          $match: {
            branch,
            section: section ? {$in: section.split(',')} : {$ne: null},
            source: source ? {$in: source.split(',')} : {$ne: null},
            status: status ? {$in: status.split(',').map(Number)} : {$ne: null},
            fullName: {$regex: search, $options: 'i'},
          },
        },
        {
          $lookup: {
            from: CollectionNames.SECTION,
            localField: 'section',
            foreignField: '_id',
            as: 'section',
            pipeline: [{$project: {title: 1}}],
          },
        },
        {
          $lookup: {
            from: CollectionNames.SOURCE,
            localField: 'source',
            foreignField: '_id',
            as: 'source',
            pipeline: [{$project: {title: 1}}],
          },
        },
        {
          $addFields: {
            section: {$first: '$section'},
            source: {$first: '$source'},
          },
        },
        {$sort: {createdAt: -1}},
        {
          $project: {
            section: 1,
            source: 1,
            fullName: 1,
            phoneNumber: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $facet: {
            leads: [{$skip: Number(perPage) * Number(page) - Number(perPage)}, {$limit: Number(perPage)}],
            total: [{$count: 'total'}],
          },
        },
        {$unwind: '$total'},
        {
          $project: {
            leads: 1,
            total: '$total.total',
          },
        },
        {
          $addFields: {
            page: Number(page),
            perPage: Number(perPage),
            count: {$ceil: {$divide: ['$total', Number(perPage)]}},
          },
        },
      ],
    )
    res.status(StatusCodes.OK).json(data)
  } catch (error: any) {
    next(error)
  }
}

export const getLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const lead = await Lead.findById(id).populate([
      {path: 'section', select: 'title'},
      {path: 'source', select: 'title'},
    ])
    if (!lead) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'lead_not_found'))
      return
    }
    checkPermissions(user, lead.branch, Permission.LEADS)
    res.status(StatusCodes.OK).json(lead)
  } catch (error: any) {
    next(error)
  }
}

export const editLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, fullName, phoneNumber, section, source, status} = req.body
    const lead = await Lead.findById(id)
    if (!lead) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'lead_not_found'))
      return
    }
    checkPermissions(user, lead.branch, Permission.LEADS)
    const found = await Lead.findOne({fullName, phoneNumber, branch: lead.branch})
    if (fullName !== lead.fullName && phoneNumber !== lead.phoneNumber && found) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'lead_already_exists'))
      return
    }
    if (section && section !== lead.section) {
      const sectionFound = await Section.findOne({_id: section, branch: lead.branch, status: Status.ACTIVE})
      if (!sectionFound) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'section_not_found'))
        return
      }
      lead.section = section
    }
    if (source && source !== lead.source) {
      const sourceFound = await Source.findById(section)
      if (!sourceFound) {
        next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'source_not_found'))
        return
      }
      lead.source = source
    }
    lead.status = typeof status === 'number' ? status : lead.status
    lead.fullName = fullName || lead.fullName
    lead.phoneNumber = phoneNumber || lead.phoneNumber
    await lead.save()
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

export const leadToGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user, group, startDate} = req.body
    const lead = await Lead.findById(id)
    if (!lead) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'lead_not_found'))
      return
    }
    checkPermissions(user, lead.branch, Permission.LEADS)
    const groupFound = await Group.exists({_id: group})
    if (!groupFound) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'group_not_found'))
      return
    }
    const student = await Student.create({
      fullName: lead.fullName,
      phoneNumber: lead.phoneNumber,
      branch: lead.branch,
    })
    await Study.create({group, student: student._id, startDate})
    await lead.deleteOne()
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

export const deleteLead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {user} = req.body
    const lead = await Lead.findById(id).populate<{section: {_id: string; status: number}}>('section', 'status')
    if (!lead) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'lead_not_found'))
      return
    }
    if (lead.status) {
      next(new HttpException(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST, 'lead_is_active'))
      return
    }
    checkPermissions(user, lead.branch, Permission.LEADS)
    if (!lead.section.status) {
      const leftLeads = await Lead.countDocuments({section: lead.section._id})
      if (!leftLeads) {
        await Section.findByIdAndDelete(lead.section._id)
      }
    }
    await lead.deleteOne()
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
