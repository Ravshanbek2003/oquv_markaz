import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Permission, Role, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    fullName: {type: String, required: true},
    phoneNumber: {type: String, required: true},
    password: {type: String, required: true, select: false},
    status: {type: Number, default: Status.ACTIVE, enum: Status},
    role: {type: String, enum: Role, required: true},
    permissions: [
      {
        _id: {type: String, default: randomUUID},
        name: {type: String, enum: Permission},
        branch: {type: String, ref: CollectionNames.BRANCH},
      },
    ],
    branches: [{type: String, ref: CollectionNames.BRANCH}],
    balance: {type: Number, default: 0},
    avatar: String,
    telegram: String,
    percent: Number,
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

export const User = model(CollectionNames.USER, schema, CollectionNames.USER)
