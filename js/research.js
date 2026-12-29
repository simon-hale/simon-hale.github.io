export const paper = {
  project: {
    id:'research', label:'科研', title:'FreeCOD', text:'免训练伪装目标检测',
    short:'伪装目标检测', meta:'ACCV 2026 · Poster', action:'阅读论文'
  },
  title:'FreeCOD: Finding Camouflaged Objects without Task-Specific Learning',
  authors:[
    {name:'Minghao Sun'},
    {name:'Qing Zhang',corresponding:true},
    {name:'Zeming Liu'},
    {name:'Xiaowei Chen',corresponding:true}
  ],
  affiliation:'上海应用技术大学智能技术学部',
  url:'https://openaccess.thecvf.com/content/ACCV2026/html/Sun_FreeCOD_Finding_Camouflaged_Objects_without_Task-Specific_Learning_ACCV_2026_paper.html',
  question:'无需专门训练，能分割出伪装目标吗？',
  summary:'FreeCOD 使用冻结的 DINOv2 编码器，融合前景响应、自注意力线索和高分辨率图像块特征，无需人工标注、伪标签或外部知识，即可生成具有竞争力的伪装物体分割预测掩码。',
  resumeHighlights:[
    '提出免训练伪装目标分割方法 FreeCOD，使用冻结的 DINOv2-Base 直接推理，无需人工标注或伪标签。',
    '融合前景响应与自注意力生成软掩码，再利用高分辨率图像块的 Top-K 近邻投票补全目标区域。',
    '采用相同骨干网络时，四个基准上的加权 F 值比 EASE（CVPR 2025）高 0.012 至 0.043，推理速度约为其 8.85 倍。'
  ],
  abstract:[
    '伪装目标检测（COD）旨在从与目标高度相似的场景中分割出视觉上隐蔽的目标。借助深度神经网络，现有方法已取得显著进展，但大多依赖密集的像素级标注或针对特定任务的训练，限制了方法的可扩展性和实际应用。',
    '本文提出免训练伪装目标检测方法 FreeCOD。该方法直接使用 DINOv2 的预训练权重，无需人工标注、伪标签或外部知识。特征提取、特征融合和掩码生成均在推理阶段完成，全程不更新模型权重。',
    '为了使预训练表征适应伪装场景，我们提出了特征响应图生成器（FRMG）。它利用目标性和结构线索突出前景区域，再根据特征间的亲和度平滑响应。我们还设计了特征图融合模块（FMFM），将前景响应图、自注意力线索和高分辨率图像块特征结合起来，使分割结果更完整。',
    '在四个伪装目标检测基准上的大量实验表明，FreeCOD 的表现优于其他免训练方法，与多种依赖标注的方法相比也具有竞争力。'
  ],
  steps:[
    ['DINOv2','提取图像特征','将输入图像的宽和高分别放大至原来的 2 倍。使用同一个 DINOv2 编码器分别提取原图和放大图的图像块特征，两次推理共用同一组冻结的预训练权重。'],
    ['FRMG','生成前景响应图','比较局部特征与全局表征的差异，并结合主成分分析和中心、边界两种空间先验提取结构线索。融合两种响应后，按图像块之间的亲和度进行平滑。'],
    ['FMFM','融合特征图','根据前景与背景的响应差异及面积平衡，对前景响应图和自注意力图加权，生成软掩码。利用高分辨率特征，让最相似的 K 个种子图像块投票，估计前景概率。'],
    ['POST','细化分割掩码','将前景概率图与软掩码按 0.75 和 0.25 的权重融合。二值化后，填补前景内部的孔洞并移除孤立的小区域，得到最终掩码。']
  ],
  condition:'输入尺寸均为 476 × 476。FreeCOD 采用预训练的 DINOv2 编码器，全程不更新权重，没有训练步骤，直接对输入图片进行推理。',
  backboneNote:'表中 EASE、RISE 和 FreeCOD 均采用 DINOv2-Base。',
  rows:[
    ['RISE','ICCV 2025','无监督'],
    ['EASE','CVPR 2025','无监督 免训练'],
    ['FreeCOD','ACCV 2026','无监督 免训练']
  ],
  metrics:[
    ['S','m','','结构度量','↑'],
    ['E','ξ','','增强对齐度量','↑'],
    ['F','β','ω','加权 F 度量','↑'],
    ['M','','','平均绝对误差','↓']
  ],
  datasets:[
    ['CAMO',250,[
      [.714,.808,.575,.113],
      [.735,.819,.671,.111],
      [.756,.836,.688,.095]
    ]],
    ['COD10K',2026,[
      [.757,.817,.585,.051],
      [.751,.841,.627,.060],
      [.765,.823,.639,.048]
    ]],
    ['NC4K',4121,[
      [.802,.864,.694,.063],
      [.780,.867,.707,.069],
      [.798,.864,.731,.064]
    ]],
    ['CHAMELEON',76,[
      [.813,.881,.692,.050],
      [.797,.887,.716,.059],
      [.829,.896,.759,.045]
    ]]
  ],
  efficiency:{
    backboneNote:'表中 EASE 和 FreeCOD 均采用 DINOv2-Base。',
    condition:'所有实验均在单张 NVIDIA A4000（16 GB）显卡上进行。',
    rows:[
      ['UCOS-DA','ICCVW 2023','无监督',85.809,1610.495,3.825],
      ['SdalsNet','AAAI 2025','无监督',21.670,1065.964,8.857],
      ['EASE','CVPR 2025','无监督 免训练',86.580,489.196,1.437],
      ['FreeCOD','ACCV 2026','无监督 免训练',86.582,477.958,12.715]
    ]
  },
  samples:[
    {id:'3711', name:'草丛中的小动物', width:640, height:508,
      original:'assets/freecod/rabbit.jpg', prediction:'assets/freecod/rabbit-prediction.jpg', truth:'assets/freecod/rabbit-truth.png'},
    {id:'405', name:'海底的比目鱼', width:900, height:706, rotateLeft:true,
      original:'assets/freecod/flatfish.jpg', prediction:'assets/freecod/flatfish-prediction.jpg', truth:'assets/freecod/flatfish-truth.png'},
    {id:'535', name:'珊瑚礁中的海龙鱼', width:749, height:520,
      original:'assets/freecod/pipefish.jpg', prediction:'assets/freecod/pipefish-prediction.jpg', truth:'assets/freecod/pipefish-truth.png'}
  ],
  method:'assets/freecod/method.svg',
  poster:'assets/freecod/poster.png',
  posterPdf:{src:'assets/freecod/poster.pdf',name:'FreeCOD-ACCV-2026.pdf',size:1616845},
  conferencePhoto:'assets/freecod/session.jpg',
  conference:'ACCV 2026 · 日本大阪',
  dates:'2026 年 12 月 14 日至 18 日'
}
