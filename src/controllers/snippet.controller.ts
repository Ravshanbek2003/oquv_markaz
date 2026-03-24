import {ReasonPhrases, StatusCodes} from 'http-status-codes'

import {NextFunction, Request, Response} from 'express'

import {Snippet} from '../models'
import {HttpException} from '../utils/http-exception'

export const getSnippets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const snippets = await Snippet.find().lean()
    res.status(StatusCodes.OK).json({snippets})
  } catch (error: any) {
    next(error)
  }
}

export const getSnippet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const snippet = await Snippet.findById(id).lean()
    if (!snippet) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'snippet_not_found'))
      return
    }
    res.status(StatusCodes.OK).json(snippet)
  } catch (error: any) {
    next(error)
  }
}

export const addSnippet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {title} = req.body
    if (await Snippet.exists({title})) {
      next(new HttpException(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT, 'snippet_already_exists'))
      return
    }
    await Snippet.create({title})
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

export const editSnippet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const {title} = req.body
    const snippet = await Snippet.findById(id)
    if (!snippet) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'snippet_not_found'))
      return
    }
    snippet.title = title || snippet.title
    await snippet.save()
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

export const deleteSnippet = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params
    const snippet = await Snippet.findByIdAndDelete(id)
    if (!snippet) {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'snippet_not_found'))
      return
    }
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
