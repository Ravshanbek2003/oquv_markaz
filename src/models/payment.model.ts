import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    receiver: {type: String, required: true, ref: CollectionNames.USER},
    group: {type: String, required: true, ref: CollectionNames.GROUP},
    student: {type: String, required: true, ref: CollectionNames.STUDENT},
    amount: {type: Number, required: true},
    date: {type: String, required: true},
    method: String,
    comment: String,
  },
  {timestamps: true, versionKey: false},
)

export const Payment = model(CollectionNames.PAYMENT, schema, CollectionNames.PAYMENT)
