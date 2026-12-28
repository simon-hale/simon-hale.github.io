import {profile} from './profile.js'
import {paper} from './research.js'
import {textbook} from './book.js'

export const drive = {
  project:{
    id:'notes', label:'工程', title:'Notes', text:'个人网盘', short:'个人网盘',
    meta:'Vue 3 · Spring Boot', action:'查看演示'
  },
  summary:'支持简单网盘功能的在线阅读器。',
  resumeHighlights:[
    '基于 Vue 3 实现多格式文档在线阅读与文件检索，支持将已删除文件恢复到原目录。',
    '通过 Spring Boot 下发单文件 STS 临时凭证，浏览器将文件分片直传 OSS，无需后端中转。',
    '在 MySQL 事务中按上传标识去重，同步更新文件元数据和上传状态，避免重试时重复登记。'
  ],
  tech:'Vue 3 · Spring Boot · MySQL · 阿里云 OSS',
  architecture:[
    '浏览器用临时凭证直传阿里云 OSS。Spring Boot 校验目录、发布文件，MySQL 保存目录关系和文件版本。'
  ],
  account:profile.notesAccount,
  brand:'Notes Space',
  devices:'assets/hardware.webp',
  upload:{name:paper.posterPdf.name,size:paper.posterPdf.size,image:paper.poster,view:'poster'},
  demoNotice:'仅作本地流程演示，不涉及实际文件传输',
  steps:['申请凭证','直传 OSS','登记文件','刷新目录'],
  sources:[
    ['网站前端','Vue 3 · Vuex · Element Plus',profile.github+'/NotesFrontend'],
    ['后端服务','Java 21 · Spring Boot · MySQL',profile.github+'/NotesBackend']
  ],
  entries(){
    return [
      {id:1,parent:0,name:this.project.title,folder:true},
      {id:2,parent:0,name:paper.project.title,folder:true},
      {id:3,parent:0,name:textbook.title,folder:true},
      {id:4,parent:1,name:this.project.title+' 系统架构.md',text:this.architecture},
      {id:5,parent:1,name:'文件上传流程.md',text:[this.steps.join(' → ')]},
      {id:6,parent:2,name:paper.project.title+' 摘要.md',text:paper.abstract},
      {id:7,parent:2,name:paper.project.title+' 方法.svg',image:paper.method,view:'method'},
      {id:8,parent:2,name:paper.conference+' 现场.jpg',image:paper.conferencePhoto,view:'session'},
      {id:9,parent:3,name:textbook.title+' 封面.jpg',image:textbook.cover,view:'page0'},
      ...textbook.pages.map((image,i)=>({id:10+i,parent:3,name:textbook.title+' 前言 '+(i+1)+'.png',image,view:'page'+(i+1)}))
    ]
  }
}
