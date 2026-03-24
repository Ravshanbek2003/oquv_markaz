import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    title: {type: String, required: true},
    branch: {type: String, ref: CollectionNames.BRANCH, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Room = model(CollectionNames.ROOM, schema, CollectionNames.ROOM)
