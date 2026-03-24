import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    section: {type: String, required: true, ref: CollectionNames.SECTION},
    branch: {type: String, required: true, ref: CollectionNames.BRANCH},
    status: {type: Number, default: Status.ACTIVE, enum: Status},
    source: {type: String, ref: CollectionNames.SOURCE},
    phoneNumber: {type: String, required: true},
    fullName: {type: String, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Lead = model(CollectionNames.LEAD, schema, CollectionNames.LEAD)
