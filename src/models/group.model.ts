import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {CollectionNames, Status} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    name: {type: String, required: true},
    status: {type: Number, default: Status.ACTIVE, enum: Status},
    branch: {type: String, required: true, ref: CollectionNames.BRANCH},
    course: {type: String, required: true, ref: CollectionNames.COURSE},
    teacher: {type: String, required: true, ref: CollectionNames.USER},
    room: {type: String, required: true, ref: CollectionNames.ROOM},
    days: [Number], // 0: Sunday, 1: Monday, 2: Tuesday, 3: Wednesday, 4: Thursday, 5: Friday, 6: Saturday
    startTime: Number,
    startDate: String,
    endDate: String,
  },
  {timestamps: true, versionKey: false},
)

export const Group = model(CollectionNames.GROUP, schema, CollectionNames.GROUP)
