import {profile} from './profile.js'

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
  upload:{name:'FreeCOD 海报.pdf',size:1616845,poster:true},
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
  entries:[
    {id:1,parent:0,name:'项目文档',folder:true},
    {id:2,parent:0,name:'论文资料',folder:true},
    {id:8,parent:0,name:'课程笔记',folder:true},
    {id:9,parent:8,name:'计算机基础',folder:true},
    {id:10,parent:9,name:'操作系统',folder:true},
    {id:11,parent:10,name:'虚拟内存笔记.md',date:'2026-12-11 15:40',text:'虚拟地址由页号和页内偏移组成。地址转换时，页表提供页号到物理页框的映射，页内偏移保持不变。'},
    {id:12,parent:10,name:'文件管理笔记.md',date:'2026-12-10 09:20',text:'目录组织文件名与文件信息的对应关系。按路径查找文件时，从起始目录出发，依次查找每一级目录项。'},
    {id:13,parent:0,name:'周计划草稿.md',date:'2026-12-09 11:05',trash:true,original:'/',deleted:'2026-12-10 14:30:00',text:'整理课程笔记，归档本周阅读的论文，更新项目文档。'},
    {id:3,parent:1,name:'网盘使用指南.md',date:'2026-12-18 14:08',text:'目录支持按文件名、创建时间或修改时间排序。搜索范围包括当前网盘和回收站。'},
    {id:4,parent:1,name:'文件上传流程.md',date:'2026-12-15 10:30',text:'上传开始时会固定目标目录。浏览器取得临时凭证后直传 OSS，后端完成文件登记后再刷新目录。'},
    {id:5,parent:1,name:'阅读格式.md',date:'2026-12-12 09:42',text:'Notes 支持 PDF、Markdown、Word、Excel 和 PowerPoint 文档预览。'},
    {id:6,parent:2,name:'FreeCOD 摘要.md',date:'2026-12-14 09:35',abstract:true},
    {id:7,parent:2,name:'ACCV 2026.md',date:'2026-12-14 10:20',text:'ACCV 2026 于 12 月 14 日至 18 日在日本大阪举行。'}
  ]
}
