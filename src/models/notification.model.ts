import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    branch: {type: String, ref: CollectionNames.BRANCH, required: true},
    users: [
      {
        _id: {type: String, ref: CollectionNames.USER},
        seen: {type: Number, default: 0},
      },
    ],
    title: {type: String, required: true},
    message: {type: String, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Notification = model(CollectionNames.NOTIFICATION, schema, CollectionNames.NOTIFICATION)
