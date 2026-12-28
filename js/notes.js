import {profile} from './profile.js'
import {paper} from './research.js'
import {textbook} from './book.js'

export const drive = {
  project:{
    id:'notes', label:'工程', title:'Notes', text:'个人网盘', short:'个人网盘',
    meta:'Vue 3 · Spring Boot', action:'体验网盘'
  },
  summary:'支持简单网盘功能的在线阅读器。',
  tech:'Vue 3 · Spring Boot · MySQL · 阿里云 OSS',
  architecture:[
    '浏览器用临时凭证直传阿里云 OSS。Spring Boot 校验目录、发布文件，MySQL 保存目录关系和文件版本。'
  ],
  account:profile.notesAccount,
  brand:'Notes Space',
  devices:'assets/hardware.webp',
  upload:{name:paper.posterPdf.name,size:paper.posterPdf.size,image:paper.poster,view:'poster'},
  steps:[
    ['申请凭证','浏览器选定目标目录，向后端申请临时凭证。'],
    ['直传 OSS'],
    ['登记文件','后端校验目录，将文件记录写入 MySQL。'],
    ['刷新目录','登记完成后，文件出现在当前目录。']
  ],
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
      {id:5,parent:1,name:'文件上传流程.md',text:this.steps.map(step=>step.join(' · '))},
      {id:6,parent:2,name:paper.project.title+' 摘要.md',text:paper.abstract},
      {id:7,parent:2,name:paper.project.title+' 方法.svg',image:paper.method,view:'method'},
      {id:8,parent:2,name:paper.conference+' 现场.jpg',image:paper.conferencePhoto,view:'session'},
      {id:9,parent:3,name:textbook.title+' 封面.jpg',image:textbook.cover,view:'page0'},
      ...textbook.pages.map((image,i)=>({id:10+i,parent:3,name:textbook.title+' 前言 '+(i+1)+'.png',image,view:'page'+(i+1)}))
    ]
  }
}
