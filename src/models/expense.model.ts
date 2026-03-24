import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    description: {type: String, required: true},
    date: {type: String, required: true},
    category: {type: String, required: true, ref: CollectionNames.CATEGORY},
    employee: {type: String, required: true, ref: CollectionNames.USER},
    payer: {type: String, required: true, ref: CollectionNames.USER},
    branch: {type: String, required: true, ref: CollectionNames.BRANCH},
    amount: {type: Number, required: true},
    paymentMethod: {type: String, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Expense = model(CollectionNames.EXPENSE, schema, CollectionNames.EXPENSE)
