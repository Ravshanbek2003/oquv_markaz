import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    branch: {type: String, required: true, ref: CollectionNames.BRANCH},
    title: {type: String, required: true},
    image: {type: String, required: true},
    lessonDuration: {type: Number, required: true},
    duration: {type: Number, required: true},
    price: {type: Number, required: true},
    description: String,
  },
  {timestamps: true, versionKey: false},
)

export const Course = model(CollectionNames.COURSE, schema, CollectionNames.COURSE)
