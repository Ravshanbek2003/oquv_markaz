import {Router} from 'express'

import {addCourse, deleteCourse, editCourse, getCourse, getCourses} from '../controllers/course.controller'
import {auth} from '../middlewares/auth.middleware'
import {useBranch} from '../middlewares/branch.middleware'
import {Ceo} from '../middlewares/role.middleware'
import {branchV, byIdV, validate} from '../validators'
import {addCourseV, editCourseV} from '../validators/course.validator'

export const CourseRouter = Router()

/**
 * @openapi
 * /course/add:
 *   post:
 *     tags:
 *       - Course
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branch:
 *                 type: string
 *                 example: 903bff06-ab17-489b-acf4-9021a88fdc17
 *               title:
 *                 type: string
 *                 example: "Demo"
 *               description:
 *                 type: string
 *                 example: "Lorem ipsum dolor sit amet."
 *               image:
 *                 type: string
 *                 example: "https://picsum.photos/400/400"
 *               price:
 *                 type: number
 *                 example: 1200000
 *               duration:
 *                 type: number
 *                 example: 6
 *               lessonDuration:
 *                 type: number
 *                 example: 150
 *     responses: {}
 */
CourseRouter.post('/add', auth(), Ceo(), addCourseV(), validate, addCourse)

/**
 * @openapi
 * /course/all:
 *   get:
 *     tags:
 *       - Course
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: branch
 *         example: 903bff06-ab17-489b-acf4-9021a88fdc17
 *     responses: {}
 */
CourseRouter.get('/all', auth(), branchV(), validate, useBranch(), getCourses)

/**
 * @openapi
 * /course/{id}:
 *   get:
 *     tags:
 *       - Course
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Course ID
 *     responses: {}
 */
CourseRouter.get('/:id', auth(), byIdV(), validate, getCourse)

/**
 * @openapi
 * /course/{id}:
 *   put:
 *     tags:
 *       - Course
 *     security:
 *       - BearerAuth: []
 *     description: "PERMISSION: CEO"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Course ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Demo Branch"
 *               description:
 *                 type: string
 *                 example: "Lorem ipsum."
 *               image:
 *                 type: string
 *                 example: "https://picsum.photos/500/500"
 *               price:
 *                 type: number
 *                 example: 1500000
 *               duration:
 *                 type: number
 *                 example: 3
 *               lessonDuration:
 *                 type: number
 *                 example: 120
 *     responses: {}
 */
CourseRouter.put('/:id', auth(), Ceo(), editCourseV(), validate, editCourse)

/**
 * @openapi
 * /course/{id}:
 *   delete:
 *     tags:
 *       - Course
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Course ID
 *     responses: {}
 */
CourseRouter.delete('/:id', auth(), Ceo(), byIdV(), validate, deleteCourse)
