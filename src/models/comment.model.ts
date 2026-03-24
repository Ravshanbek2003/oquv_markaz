import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    student: {type: String, required: true, ref: CollectionNames.STUDENT},
    user: {type: String, required: true, ref: CollectionNames.USER},
    message: {type: String, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Comment = model(CollectionNames.COMMENT, schema, CollectionNames.COMMENT)
