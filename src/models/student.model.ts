import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    branch: {type: String, required: true, ref: CollectionNames.BRANCH},
    status: {type: Number, default: Status.ACTIVE, enum: Status},
    phoneNumber: {type: String, required: true},
    fullName: {type: String, required: true},
    parentPhone: String,
    birthday: String,
    gender: String,
  },
  {timestamps: true, versionKey: false},
)

export const Student = model(CollectionNames.STUDENT, schema, CollectionNames.STUDENT)
