import {body} from 'express-validator'

export const addSnippetV = () => [body('title', 'please_enter_title').notEmpty().isString()]
