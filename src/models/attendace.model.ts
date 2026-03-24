import {randomUUID} from 'crypto'
import {Schema, model} from 'mongoose'

import {AttendanceStatus, CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, default: randomUUID},
    student: {type: String, required: true, ref: CollectionNames.STUDENT},
    group: {type: String, required: true, ref: CollectionNames.GROUP},
    status: {type: String, required: true, enum: AttendanceStatus},
    date: {type: String, required: true},
  },
  {timestamps: true, versionKey: false},
)

export const Attendance = model(CollectionNames.ATTENDANCE, schema, CollectionNames.ATTENDANCE)
