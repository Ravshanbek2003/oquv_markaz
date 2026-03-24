import pkg from 'jsonwebtoken'

import {Bcrypt} from './hashing-helpers'

const {sign: jwtSign, verify: jwtVerify} = pkg as unknown as Bcrypt

export class JwtHelpers {
  public static sign(payload: any): string {
    return jwtSign({id: payload.id}, process.env.JWT_SECRET, {expiresIn: '7d'})
  }
  public static verify(token: string) {
    return jwtVerify(token, process.env.JWT_SECRET) as pkg.JwtPayload
  }
}
