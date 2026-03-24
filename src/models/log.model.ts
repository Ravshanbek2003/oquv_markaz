import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status, StudyStatus} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    user: {type: String, required: true, ref: CollectionNames.USER},
    group: {type: String, ref: CollectionNames.GROUP},
    student: {type: String, ref: CollectionNames.STUDENT},
    status: {type: Number, enum: Status},
    newStatus: {type: String, enum: StudyStatus},
    oldStatus: {type: String, enum: StudyStatus},
  },
  {timestamps: true, versionKey: false},
)

export const Log = model(CollectionNames.LOG, schema, CollectionNames.LOG)
