import {paper} from './research.js'
import {drive} from './notes.js'
import {textbook} from './book.js'
import {student,studies} from './academic.js'
import {profile as identity} from './profile.js'

export const book = textbook
export const notes = drive
export const research = paper
export const profile = {...identity,...student}
export const privacy = [
  '请勿自动采集本站的个人信息。未经本人同意，请勿汇编、转发或出售联系方式、成绩、简历和照片，也请勿将其用于营销、个人画像或模型训练。',
  '本站不使用访客统计或广告服务。托管平台可能记录访问日志。外部网站适用各自的隐私政策。'
]
export const record = studies
export const work = [research.project,notes.project,book.project]
