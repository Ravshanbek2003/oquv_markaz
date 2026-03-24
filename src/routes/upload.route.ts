import {Router} from 'express'

import {upload} from '../controllers/upload.controller'
import {auth} from '../middlewares/auth.middleware'
import uploadFile from '../utils/uploads'

export const UploadRouter = Router()

/**
 * @openapi
 * /upload:
 *   post:
 *     tags:
 *       - Upload
 *     description: "PERMISSION: ALL ROLE"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses: {}
 */
UploadRouter.post('/', auth(), uploadFile.single('file'), upload)
