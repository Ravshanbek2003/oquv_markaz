import {Schema, model} from 'mongoose'

import {CollectionNames} from '../constants'

const schema = new Schema(
  {
    _id: {type: String, required: true},
    name: {type: String, default: ''},
    logo: String,
    media: [String],
    about: String,
    socials: [{_id: {type: String, required: true}, url: {type: String, required: true}}],
    color: String,
  },
  {timestamps: true, versionKey: false},
)

export const Settings = model(CollectionNames.SETTINGS, schema, CollectionNames.SETTINGS)
