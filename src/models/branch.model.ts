import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    title: {type: String, required: true},
    status: {type: Number, default: Status.ACTIVE, enum: Status},
    balance: {type: Number, default: 0},
  },
  {timestamps: true, versionKey: false},
)

export const Branch = model(CollectionNames.BRANCH, schema, CollectionNames.BRANCH)
