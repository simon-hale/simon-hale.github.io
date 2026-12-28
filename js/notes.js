import {profile} from './profile.js'
import {paper} from './research.js'
import {textbook} from './book.js'

export const drive = {
  project:{
    id:'notes', label:'工程', title:'Notes', text:'个人网盘', short:'个人网盘',
    meta:'Vue 3 · Spring Boot', action:'体验网盘'
  },
  question:'在电脑上整理文件，用手机接着阅读。',
  summary:'支持文件搜索、回收站恢复和 PDF、Markdown、Office 文档在线阅读。',
  tech:'Vue 3 · Spring Boot · MySQL · 阿里云 OSS',
  architecture:[
    '浏览器用临时凭证直传阿里云 OSS。Spring Boot 校验目录、发布文件，MySQL 保存目录关系和文件版本。',
    '传输中断后，本次上传只重传未完成的分片。进度在文件登记完成后从 99% 更新到 100%。'
  ],
  account:profile.notesAccount,
  brand:'Notes Space',
  devices:'assets/hardware.webp',
  upload:{name:paper.posterPdf.name,size:paper.posterPdf.size,image:paper.poster,view:'poster'},
  transfer:'文件按 5 MiB 分片直传阿里云 OSS，最多并发传输 3 个分片。',
  steps:[
    ['申请凭证','浏览器选定目标目录，向后端申请临时凭证。'],
    ['直传 OSS','每片 5 MiB，最多同时上传 3 片。'],
    ['登记文件','后端校验目录，将文件记录写入 MySQL。'],
    ['刷新目录','登记完成后，文件出现在当前目录。']
  ],
  sources:[
    ['网站前端','Vue 3 · Vuex · Element Plus','桌面端分列显示文件名和时间，移动端改为上下排列。阅读页按文件类型加载预览组件。',profile.github+'/NotesFrontend'],
    ['后端服务','Java 21 · Spring Boot · MySQL','管理用户会话、目录和文件记录。同名文件上传后更新版本号，后台任务清理旧文件。',profile.github+'/NotesBackend']
  ],
  entries(){
    return [
      {id:1,parent:0,name:this.project.title,folder:true},
      {id:2,parent:0,name:paper.project.title,folder:true},
      {id:3,parent:0,name:textbook.title,folder:true},
      {id:4,parent:1,name:this.project.title+' 系统架构.md',text:this.architecture},
      {id:5,parent:1,name:'文件上传流程.md',text:this.steps.map(([title,desc])=>title+' · '+desc)},
      {id:6,parent:2,name:paper.project.title+' 摘要.md',text:paper.abstract},
      {id:7,parent:2,name:paper.project.title+' 方法.svg',image:paper.method,view:'method'},
      {id:8,parent:2,name:paper.conference+' 现场.jpg',image:paper.conferencePhoto,view:'session'},
      {id:9,parent:3,name:textbook.title+' 封面.jpg',image:textbook.cover,view:'page0'},
      ...textbook.pages.map((image,i)=>({id:10+i,parent:3,name:textbook.title+' 前言 '+(i+1)+'.png',image,view:'page'+(i+1)}))
    ]
  }
}
