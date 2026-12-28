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
  `本站公开${profile.name}的学业与作品信息。学术交流、项目咨询或信息更正，请使用首页邮箱联系。`,
  '请勿自动采集本站的个人信息。未经当事人同意，请勿汇编、转发或出售其联系方式、成绩、简历和照片，也请勿将这些信息用于营销、个人画像或模型训练。',
  '本站未接入访客统计或广告服务。托管平台可能记录访问日志。外部链接适用目标网站的隐私政策。'
]
export const record = studies
export const assets = {
  glass:'assets/prism.webp', devices:'assets/hardware.webp',
  bookCover:book.cover, pages:book.pages
}
export const work = [research.project,notes.project,book.project]
