import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    title: {type: String, required: true},
    branch: {type: String, ref: CollectionNames.BRANCH, required: true},
    status: {type: Number, enum: Status, default: Status.ACTIVE},
  },
  {timestamps: true, versionKey: false},
)

export const Section = model(CollectionNames.SECTION, schema, CollectionNames.SECTION)
