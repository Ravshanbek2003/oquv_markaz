import {ApiConstants} from '../constants'
import {AttendanceRouter} from './attendance.route'
import {AuthRouter} from './auth.route'
import {BranchRouter} from './branch.route'
import {CategoryRouter} from './category.route'
import {CommentRouter} from './comment.route'
import {CourseRouter} from './course.route'
import {ExpenseRouter} from './expense.route'
import {GroupRouter} from './group.route'
import {LeadRouter} from './lead.route'
import {LessonRouter} from './lesson.route'
import {LogRouter} from './log.route'
import {NotificationRouter} from './notification.route'
import {PaymentRouter} from './payment.route'
import {RoomRouter} from './room.route'
import {SectionRouter} from './section.route'
import {SettingsRouter} from './settings.route'
import {SnippetRouter} from './snippet.route'
import {SourceRouter} from './source.route'
import {StaffRouter} from './staff.route'
import {StudentRouter} from './student.route'
import {UploadRouter} from './upload.route'

export = {
  [ApiConstants.ATTENDANCE]: AttendanceRouter,
  [ApiConstants.AUTH]: AuthRouter,
  [ApiConstants.UPLOAD]: UploadRouter,
  [ApiConstants.SETTINGS]: SettingsRouter,
  [ApiConstants.BRANCH]: BranchRouter,
  [ApiConstants.COURSE]: CourseRouter,
  [ApiConstants.ROOM]: RoomRouter,
  [ApiConstants.GROUP]: GroupRouter,
  [ApiConstants.LEAD]: LeadRouter,
  [ApiConstants.LESSON]: LessonRouter,
  [ApiConstants.LOGS]: LogRouter,
  [ApiConstants.SNIPPET]: SnippetRouter,
  [ApiConstants.CATEGORY]: CategoryRouter,
  [ApiConstants.SECTION]: SectionRouter,
  [ApiConstants.SOURCE]: SourceRouter,
  [ApiConstants.STAFF]: StaffRouter,
  [ApiConstants.STUDENT]: StudentRouter,
  [ApiConstants.NOTIFICATION]: NotificationRouter,
  [ApiConstants.COMMENT]: CommentRouter,
  [ApiConstants.EXPENSE]: ExpenseRouter,
  [ApiConstants.PAYMENT]: PaymentRouter,
}
