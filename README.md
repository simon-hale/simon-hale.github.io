# 个人学术主页

收录 FreeCOD 论文、Notes 个人网盘、《操作系统教程》校订工作、本科成绩与荣誉。

## 个人信息使用约定

请勿使用爬虫或其他自动化工具采集本仓库及网站中的个人信息。未经当事人同意，请勿汇编、转发或出售其联系方式、成绩、简历和照片，也请勿将这些信息用于营销、个人画像或模型训练。

网站的抓取规则见 [robots.txt](robots.txt)。

## 发布与预览

站点从根目录的 `index.html` 加载，无需构建。在 GitHub 仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，将发布源设为 `main` 分支的 `/(root)`。

本地预览时，在项目根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，然后访问 [本地主页](http://127.0.0.1:8000/)。

## 内容维护

| 文件 | 内容 |
| --- | --- |
| [profile.js](js/profile.js) | 中英文姓名、账号、联系方式与简历路径 |
| [academic.js](js/academic.js) | 教育背景、成绩与荣誉 |
| [research.js](js/research.js) | FreeCOD 论文、实验结果、图像样本与海报 |
| [notes.js](js/notes.js) | Notes 项目、设备素材与网盘演示 |
| [book.js](js/book.js) | 教材信息、前言与校订署名 |
| [data.js](js/data.js) | 隐私声明与首页项目顺序 |

首页三层图与论文对比区共用 `research.js` 中的 `samples`，每组包含原图、预测掩码和真值掩码。网盘体验中的文件由论文、教材和项目资料生成。

更新简历后，在 `#resume` 页面选择「打印简历」，按 A4 纵向保存为 `assets/resume.pdf`，关闭页眉和页脚。
