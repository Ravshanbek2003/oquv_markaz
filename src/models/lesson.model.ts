import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    group: {type: String, required: true, ref: CollectionNames.GROUP},
    date: {type: String, required: true},
    status: {type: String, required: true, enum: ['moved', 'cancelled']},
    newDate: String,
  },
  {timestamps: true, versionKey: false},
)

export const Lesson = model(CollectionNames.LESSON, schema, CollectionNames.LESSON)
