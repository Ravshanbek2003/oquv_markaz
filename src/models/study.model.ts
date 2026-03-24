import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, StudyStatus} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    student: {type: String, ref: CollectionNames.STUDENT, required: true},
    group: {type: String, required: true, ref: CollectionNames.GROUP},
    startDate: {type: String, required: true},
    status: {type: String, default: StudyStatus.ACTIVE, enum: StudyStatus},
  },
  {timestamps: true, versionKey: false},
)

export const Study = model(CollectionNames.STUDY, schema, CollectionNames.STUDY)
