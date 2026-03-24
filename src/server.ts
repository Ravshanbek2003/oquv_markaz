import cors from 'cors'
import fs from 'fs'
import helmet, {contentSecurityPolicy} from 'helmet'
import {ReasonPhrases, StatusCodes} from 'http-status-codes'
import path from 'path'
import swaggerJSDoc, {Options} from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'

import express, {Application, NextFunction, Request, Response, Router} from 'express'

import {CONNECT_DB} from './config/database.config'
import {ApiConstants} from './constants'
import {errorMiddleware} from './middlewares/error.middleware'
import {HttpException} from './utils/http-exception'

export class App {
  public app: Application

  public constructor(routes: Record<string, Router>) {
    this.app = express()

    void CONNECT_DB()

    this.initializeConfig()
    this.initializeRoutes(routes)
    this.initializeErrorHandling()
  }

  private initializeConfig() {
    this.app.use(express.json())
    this.app.use(express.urlencoded({extended: true}))
    this.app.use(
      cors({
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
        allowedHeaders: [
          'Content-Type',
          'Authorization',
          'Access-Control-Allow-Origin',
          'Access-Control-Allow-Headers',
          'Access-Control-Allow-Methods',
        ],
      }),
    )
    this.app.use(
      contentSecurityPolicy({
        useDefaults: true,
        directives: {
          objectSrc: ["'none'"],
          upgradeInsecureRequests: [],
          contentSecurityPolicy: "font-src 'self' data:",
          frameAncestors: 'same-origin',
        },
        reportOnly: false,
      }),
    )
    this.app.use(
      helmet({
        crossOriginResourcePolicy: false,
      }),
    )
    if (!fs.existsSync('./public')) {
      fs.mkdirSync('./public', {recursive: true})
    }
    this.app.use(express.static(path.join(__dirname, '../public')))
    if (process.env.CURRENT_MODE === 'development') {
      const options: Options = {
        definition: {
          openapi: '3.0.0',
          info: {
            title: 'CRM Backend API',
            version: '1.0.0',
            description: 'API documentation for the CRM backend',
          },
          servers: [
            {
              url: process.env.API_URL || 'http://localhost:' + process.env.PORT || 8080,
            },
          ],
          components: {
            securitySchemes: {
              BearerAuth: {
                type: 'http',
                scheme: 'bearer',
              },
            },
          },
        },

        apis: ['./src/routes/*.ts'],
      }

      const swaggerSpec = swaggerJSDoc(options)
      this.app.use(
        '/api-docs',
        swaggerUi.serve,
        swaggerUi.setup(swaggerSpec, {swaggerOptions: {persistAuthorization: true}}),
      )
    }
  }

  private initializeRoutes(routes: Record<string, Router>) {
    this.app.get(ApiConstants.ROOT, (req: Request, res: Response, next: NextFunction) => {
      try {
        res.status(StatusCodes.OK).json({
          status: {
            code: StatusCodes.OK,
            msg: ReasonPhrases.OK,
          },
          msg: ReasonPhrases.OK,
        })
        return
      } catch (err: any) {
        console.warn(err)
        return next(
          new HttpException(StatusCodes.INTERNAL_SERVER_ERROR, ReasonPhrases.INTERNAL_SERVER_ERROR, err.message),
        )
      }
    })
    for (const [path, router] of Object.entries(routes)) {
      this.app.use(path, router)
    }
    this.app.use('*', (req: Request, res: Response, next: NextFunction) => {
      next(new HttpException(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND, 'not_found'))
    })
  }

  private initializeErrorHandling() {
    this.app.use(errorMiddleware)
  }
}
