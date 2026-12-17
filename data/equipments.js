module.exports = {
  "types": [
    {
      "id": "fixed",
      "name": "固定力量"
    },
    {
      "id": "free",
      "name": "自由力量"
    },
    {
      "id": "cardio",
      "name": "有氧器械"
    }
  ],
  "bodyParts": [
    {
      "id": "chest",
      "name": "胸部"
    },
    {
      "id": "back",
      "name": "背部"
    },
    {
      "id": "shoulder",
      "name": "肩部"
    },
    {
      "id": "arm",
      "name": "手臂"
    },
    {
      "id": "abs",
      "name": "腹部"
    },
    {
      "id": "leg",
      "name": "腿部"
    },
    {
      "id": "glute",
      "name": "臀部"
    },
    {
      "id": "cardio",
      "name": "有氧训练"
    }
  ],
  "equipments": [
    {
      "id": "chest-press",
      "name": "坐姿推胸机",
      "aliases": [
        "推胸机",
        "坐姿推胸",
        "胸推器"
      ],
      "type": "fixed",
      "bodyParts": [
        "chest"
      ],
      "popular": true,
      "image": "/assets/images/equipments/chest-press.jpg",
      "thumb": "/assets/images/equipments/chest-press.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/chest-press.jpg",
      "description": "坐姿水平推胸，发展胸大肌力量与围度。",
      "mainMuscles": [
        "胸大肌"
      ],
      "secondaryMuscles": [
        "三角肌前束",
        "肱三头肌"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使握把与胸部中上部齐平。",
        "调整靠背位置，使背部与头部能贴紧靠背。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，双脚踏实地面，背部与头部贴紧靠背，双手握把，与肩同宽或略宽。",
          "image": "/assets/images/actions/chest-press-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩挺胸，肩胛骨后缩收紧，吸气准备。",
          "image": "/assets/images/actions/chest-press-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气发力，将握把水平向前推出，肘部微屈不完全锁死。",
          "image": "/assets/images/actions/chest-press-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至起始位置，配重片不完全落下。",
          "image": "/assets/images/actions/chest-press-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "耸肩、肩部过度前探",
          "correct": "沉肩挺胸，肩胛骨保持后缩收紧"
        },
        {
          "wrong": "推起时腰部离开靠背借力",
          "correct": "减轻重量，始终保持背部贴紧靠背"
        }
      ],
      "safetyTips": [
        "新手从轻重量开始，先掌握动作再加重",
        "动作过程中手腕保持中立，不要过度翻腕",
        "关节出现疼痛立即停止训练"
      ]
    },
    {
      "id": "lat-pulldown",
      "name": "多握位高位下拉机",
      "aliases": [
        "高位下拉机",
        "高位下拉",
        "多握位下拉",
        "背阔下拉"
      ],
      "type": "fixed",
      "bodyParts": [
        "back"
      ],
      "popular": true,
      "image": "/assets/images/equipments/lat-pulldown.jpg",
      "thumb": "/assets/images/equipments/lat-pulldown.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/lat-pulldown.jpg",
      "description": "多握位高位下拉训练器械，可用不同握把角度发展背阔肌，改善背部宽度。",
      "mainMuscles": [
        "背阔肌"
      ],
      "secondaryMuscles": [
        "肱二头肌",
        "大圆肌"
      ],
      "adjustmentSteps": [
        "调节大腿挡板高度，使其压住大腿上部，固定下肢。",
        "选择合适宽度的握把。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，大腿被挡板固定，身体略微后倾约 15 度，双手宽握横杆。",
          "image": "/assets/images/actions/lat-pulldown-1.webp"
        },
        {
          "name": "动作开始",
          "description": "挺胸沉肩，吸气准备。",
          "image": "/assets/images/actions/lat-pulldown-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气发力，将横杆下拉至锁骨附近，肘部贴近身体两侧。",
          "image": "/assets/images/actions/lat-pulldown-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，让背阔肌充分伸展，控制速度。",
          "image": "/assets/images/actions/lat-pulldown-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "身体大幅后仰借力甩杆",
          "correct": "躯干保持稳定，只允许小幅后倾"
        },
        {
          "wrong": "只用手臂发力下拉",
          "correct": "想象用肘部向身体方向带动，先启动背阔肌"
        }
      ],
      "safetyTips": [
        "下拉幅度以横杆到锁骨附近为宜，避免拉到颈后",
        "还原时不要让配重片猛烈撞击",
        "肩关节不适时减小重量并检查动作"
      ]
    },
    {
      "id": "leg-extension",
      "name": "髋外展/内收机",
      "aliases": [
        "髋外展机",
        "髋内收机",
        "坐姿夹腿机",
        "臀中肌训练机"
      ],
      "type": "fixed",
      "bodyParts": [
        "glute"
      ],
      "popular": false,
      "image": "/assets/images/equipments/leg-extension.jpg",
      "thumb": "/assets/images/equipments/leg-extension.jpg",
      "needsReview": false,
      "description": "坐姿髋部训练器械，通过双腿外展或内收动作刺激臀部肌群。",
      "mainMuscles": [
        "臀中肌"
      ],
      "secondaryMuscles": [
        "臀大肌"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使大腿贴合两侧腿垫。",
        "选择外展或内收方向挡位，确认起始角度。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，背部贴紧靠背，双腿置于腿垫外侧（外展）或内侧（内收）。",
          "image": "/assets/images/actions/leg-extension-1.webp"
        },
        {
          "name": "动作开始",
          "description": "双手握住座椅两侧把手，核心收紧，吸气准备。",
          "image": "/assets/images/actions/leg-extension-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气发力，双腿向外打开（外展）或向内夹拢（内收），到目标幅度稍停。",
          "image": "/assets/images/actions/leg-extension-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至起始位置，臀部保持张力不完全放松。",
          "image": "/assets/images/actions/leg-extension-3.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "用惯性快速甩腿",
          "correct": "控制速度，用臀部发力带动"
        },
        {
          "wrong": "身体前倾、腰部离开靠背",
          "correct": "背部贴紧靠背，核心保持稳定"
        }
      ],
      "safetyTips": [
        "重量从轻开始，避免髋关节过度牵拉",
        "动作幅度以不引起髋部不适为准",
        "还原时匀速控制，不要猛放"
      ]
    },
    {
      "id": "ab-crunch",
      "name": "卷腹机",
      "aliases": [
        "卷腹",
        "腹部训练机",
        "卷腹器"
      ],
      "type": "fixed",
      "bodyParts": [
        "abs"
      ],
      "popular": false,
      "image": "/assets/images/equipments/ab-crunch.jpg",
      "thumb": "/assets/images/equipments/ab-crunch.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/ab-crunch.jpg",
      "description": "坐姿卷腹训练器械，主要刺激腹部肌群。",
      "mainMuscles": [
        "腹直肌"
      ],
      "secondaryMuscles": [
        "腹斜肌"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使胸垫与胸骨下缘齐平。",
        "调节脚踝挡垫位置，使双脚能勾稳。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，双脚勾住挡垫，胸部贴住胸垫，双手握把或轻抱头。",
          "image": "/assets/images/actions/ab-crunch-1.webp"
        },
        {
          "name": "动作开始",
          "description": "骨盆后倾，下背贴紧靠垫，吸气准备。",
          "image": "/assets/images/actions/ab-crunch-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，用腹肌发力带动上身向下卷曲，至腹部充分收缩。",
          "image": "/assets/images/actions/ab-crunch-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，控制速度，腹部始终保持张力。",
          "image": "/assets/images/actions/ab-crunch-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "用手臂和颈部发力拉动",
          "correct": "双手轻放，用腹部卷曲发力"
        },
        {
          "wrong": "动作过快靠惯性完成",
          "correct": "匀速控制，顶点略停顿"
        }
      ],
      "safetyTips": [
        "重量从轻开始，避免腰部代偿",
        "颈部不要用力前伸",
        "腰部不适时立即停止"
      ]
    },
    {
      "id": "bench-press-rack",
      "name": "平板卧推架",
      "aliases": [
        "卧推",
        "平板卧推",
        "杠铃卧推架"
      ],
      "type": "free",
      "bodyParts": [
        "chest",
        "arm",
        "shoulder"
      ],
      "popular": false,
      "image": "/assets/images/equipments/bench-press-rack.jpg",
      "thumb": "/assets/images/equipments/bench-press-rack.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/bench-press-rack.jpg",
      "description": "配合杠铃进行卧推训练的自由力量器械。",
      "mainMuscles": [
        "胸大肌"
      ],
      "secondaryMuscles": [
        "三角肌前束",
        "肱三头肌"
      ],
      "adjustmentSteps": [
        "确认杠铃架卡位高度合适，卧推凳位置居中。",
        "选择合适重量的杠铃片，左右对称装片并锁紧扣环。",
        "如配有安全销/护架，调至合适高度。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "仰卧于凳，双眼位于杠铃正下方，双手略宽于肩握杠。",
          "image": "/assets/images/actions/bench-press-rack-1.webp"
        },
        {
          "name": "动作开始",
          "description": "肩胛骨后缩下沉，挺胸，将杠铃从架上推出至胸部上方。",
          "image": "/assets/images/actions/bench-press-rack-2.webp"
        },
        {
          "name": "动作执行",
          "description": "吸气，控制杠铃下放至乳头连线附近，轻触胸部后呼气推起。",
          "image": "/assets/images/actions/bench-press-rack-3.webp"
        },
        {
          "name": "动作还原",
          "description": "呼气推起至手臂接近伸直，保持节奏重复。",
          "image": "/assets/images/actions/bench-press-rack-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "腰部过度反弓、臀部离凳",
          "correct": "保持自然腰桥，臀部贴凳"
        },
        {
          "wrong": "杠铃下放位置过高或过低",
          "correct": "下放至乳头连线附近"
        }
      ],
      "safetyTips": [
        "大重量务必有人保护或使用安全护架",
        "左右装片对称并锁紧扣环",
        "手腕保持中立，不要过度后折"
      ]
    },
    {
      "id": "smith-machine",
      "name": "史密斯机",
      "aliases": [
        "史密斯",
        "Smith"
      ],
      "type": "free",
      "bodyParts": [
        "leg",
        "glute",
        "chest",
        "back"
      ],
      "popular": false,
      "image": "/assets/images/equipments/smith-machine.jpg",
      "thumb": "/assets/images/equipments/smith-machine.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/smith-machine.jpg",
      "description": "带固定轨迹导轨的杠铃训练器械，可进行深蹲、卧推等动作。",
      "mainMuscles": [
        "股四头肌",
        "臀大肌"
      ],
      "secondaryMuscles": [
        "胸大肌",
        "背阔肌"
      ],
      "adjustmentSteps": [
        "调节杠铃挂钩高度，匹配深蹲或卧推的起始位置。",
        "调节安全销高度，略低于动作最低点。",
        "杠铃片左右对称装片，确认导轨顺滑、卡扣可靠。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "根据动作（深蹲/卧推）调整站位或凳位，双手握杠。",
          "image": "/assets/images/actions/smith-machine-1.webp"
        },
        {
          "name": "动作开始",
          "description": "旋转挂钩解锁杠铃，核心收紧，吸气准备。",
          "image": "/assets/images/actions/smith-machine-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，沿固定轨迹完成深蹲或推举动作。",
          "image": "/assets/images/actions/smith-machine-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，结束时将杠铃旋转挂回挂钩。",
          "image": "/assets/images/actions/smith-machine-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "忽视固定轨迹导致动作变形",
          "correct": "借助导轨保持标准轨迹"
        },
        {
          "wrong": "不设定安全销",
          "correct": "始终设定安全销高度"
        }
      ],
      "safetyTips": [
        "使用前确认挂钩与安全销锁好",
        "装片左右对称",
        "动作结束挂回挂钩后再松手"
      ]
    },
    {
      "id": "treadmill",
      "name": "跑步机",
      "aliases": [
        "treadmill"
      ],
      "type": "cardio",
      "bodyParts": [
        "cardio"
      ],
      "popular": false,
      "image": "/assets/images/equipments/treadmill.jpg",
      "thumb": "/assets/images/equipments/treadmill.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/treadmill.jpg",
      "description": "室内跑步与快走训练，用于有氧耐力提升。",
      "mainMuscles": [
        "心肺功能",
        "下肢肌群"
      ],
      "secondaryMuscles": [
        "核心肌群"
      ],
      "adjustmentSteps": [
        "开始前将安全夹夹在衣物上。",
        "设置合适的速度与坡度（新手从慢走开始）。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "双脚站于跑带两侧，双手扶住把手。",
          "image": "/assets/images/actions/treadmill-1.webp"
        },
        {
          "name": "动作开始",
          "description": "启动低速，踏上跑带，逐渐适应节奏。",
          "image": "/assets/images/actions/treadmill-2.webp"
        },
        {
          "name": "动作执行",
          "description": "保持自然跑姿，目视前方，按目标时长运动。",
          "image": "/assets/images/actions/treadmill-3.webp"
        },
        {
          "name": "动作还原",
          "description": "逐步降速至停止，待跑带停稳再下机。",
          "image": "/assets/images/actions/treadmill-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "一开始就高速运行",
          "correct": "从低速热身，逐步提速"
        },
        {
          "wrong": "全程扶住把手跑",
          "correct": "自然摆臂，仅在需要时轻扶"
        }
      ],
      "safetyTips": [
        "务必使用安全夹",
        "结束时待跑带停稳再下",
        "身体不适立即降速"
      ]
    },
    {
      "id": "spin-bike",
      "name": "动感单车",
      "aliases": [
        "单车",
        "健身车"
      ],
      "type": "cardio",
      "bodyParts": [
        "cardio"
      ],
      "popular": false,
      "image": "/assets/images/equipments/spin-bike.jpg",
      "thumb": "/assets/images/equipments/spin-bike.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/spin-bike.jpg",
      "description": "室内骑行训练，用于有氧耐力与下肢力量。",
      "mainMuscles": [
        "心肺功能",
        "下肢肌群"
      ],
      "secondaryMuscles": [
        "核心肌群"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使踩到最低点时膝盖微屈。",
        "调节座椅前后，使膝盖与脚踏轴心垂直。",
        "调节把手高度，保持背部自然。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐上座椅，双脚扣入脚踏绑带。",
          "image": "/assets/images/actions/spin-bike-1.webp"
        },
        {
          "name": "动作开始",
          "description": "选择低阻力，开始踩踏热身。",
          "image": "/assets/images/actions/spin-bike-2.webp"
        },
        {
          "name": "动作执行",
          "description": "按目标强度调整阻力，保持均匀踏频。",
          "image": "/assets/images/actions/spin-bike-3.webp"
        },
        {
          "name": "动作还原",
          "description": "逐步降低阻力与速度，放松后下车。",
          "image": "/assets/images/actions/spin-bike-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "座椅过低导致膝盖过度弯曲",
          "correct": "座椅调到踩到底时膝盖微屈"
        },
        {
          "wrong": "全程高阻力猛蹬",
          "correct": "结合阻力与踏频，循序渐进"
        }
      ],
      "safetyTips": [
        "脚踏绑带扣好，防止脱踏",
        "结束前先降速",
        "膝关节不适时调整座椅或减阻"
      ]
    },
    {
      "id": "rower",
      "name": "划船机",
      "aliases": [
        "划船器",
        "rowing"
      ],
      "type": "cardio",
      "bodyParts": [
        "cardio"
      ],
      "popular": false,
      "image": "/assets/images/equipments/rower.jpg",
      "thumb": "/assets/images/equipments/rower.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/rower.jpg",
      "description": "全身参与的有氧训练器械。",
      "mainMuscles": [
        "心肺功能",
        "背阔肌",
        "股四头肌"
      ],
      "secondaryMuscles": [
        "肱二头肌",
        "核心肌群"
      ],
      "adjustmentSteps": [
        "调节脚踏高度，使脚掌中部对准绑带。",
        "设置合适阻力档位。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，双脚蹬脚踏，双手握把手，屈膝前倾。",
          "image": "/assets/images/actions/rower-1.webp"
        },
        {
          "name": "动作开始",
          "description": "腿部先发力蹬直，身体后倾，吸气准备。",
          "image": "/assets/images/actions/rower-1.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，腿—核心—手臂依次发力，将把手拉至腹部。",
          "image": "/assets/images/actions/rower-3.webp"
        },
        {
          "name": "动作还原",
          "description": "手臂—核心—腿依次还原，屈膝滑回起始位。",
          "image": "/assets/images/actions/rower-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "只用手臂拉",
          "correct": "以腿部蹬伸为主，手臂辅助"
        },
        {
          "wrong": "弓背发力",
          "correct": "保持背部挺直，核心收紧"
        }
      ],
      "safetyTips": [
        "发力顺序：腿→核心→手臂",
        "阻力适中，避免腰部代偿",
        "运动量循序渐进"
      ]
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "三角肌前束"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使手臂与肩同高。",
        "调节起始张开角度，使胸部有充分但不过度的拉伸。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，背部贴紧靠背，双手握住两侧把手，手臂微屈。",
          "image": "/assets/images/actions/chest-press-pad-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩挺胸，吸气准备。",
          "image": "/assets/images/actions/chest-press-pad-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，用胸部发力将两侧把手向中间合拢，顶点停顿约 1 秒。",
          "image": "/assets/images/actions/chest-press-pad-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，感受胸大肌拉伸。",
          "image": "/assets/images/actions/chest-press-pad-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "耸肩、肩部前探",
          "correct": "沉肩，肩胛骨保持后缩"
        },
        {
          "wrong": "手臂完全伸直锁死",
          "correct": "保持手臂微屈，用胸部发力"
        }
      ],
      "safetyTips": [
        "起始角度不宜过开，避免肩关节拉伤",
        "重量从轻开始，先掌握发力感",
        "肩部疼痛立即停止"
      ],
      "id": "chest-press-pad",
      "name": "坐姿夹胸机（蝴蝶机）",
      "aliases": [
        "夹胸机",
        "蝴蝶机",
        "坐姿夹胸"
      ],
      "type": "fixed",
      "bodyParts": [
        "chest"
      ],
      "image": "/assets/images/equipments/chest-press-pad.jpg",
      "muscleMap": "/assets/images/equipment-muscles/chest-press-pad.jpg",
      "description": "坐姿夹胸训练器械，主要发展胸大肌。",
      "mainMuscles": [
        "胸大肌"
      ],
      "thumb": "/assets/images/equipments/chest-press-pad.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "肱三头肌"
      ],
      "adjustmentSteps": [
        "挂上合适重量的杠铃片，左右对称。",
        "调节座椅高度，使握把与肩齐平。",
        "确认杠铃片卡扣锁紧、配重稳固。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，背部贴紧靠背，双手握住握把置于肩侧。",
          "image": "/assets/images/actions/press-plate-a-1.webp"
        },
        {
          "name": "动作开始",
          "description": "核心收紧，吸气准备。",
          "image": "/assets/images/actions/press-plate-a-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，将握把向上推起至手臂接近伸直，肘部微屈。",
          "image": "/assets/images/actions/press-plate-a-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢下放至肩侧，控制速度。",
          "image": "/assets/images/actions/press-plate-a-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "推起时塌腰、身体后仰",
          "correct": "核心收紧，背部贴紧靠背"
        },
        {
          "wrong": "肘部完全锁死",
          "correct": "保留微屈，保护肘关节"
        }
      ],
      "safetyTips": [
        "挂片左右对称，重量循序渐进",
        "手肘与手腕保持一条直线",
        "肩部不适时减轻重量"
      ],
      "id": "press-plate-a",
      "name": "坐姿推肩机（挂片式）",
      "aliases": [
        "推肩机",
        "坐姿推肩",
        "挂片推肩"
      ],
      "type": "fixed",
      "bodyParts": [
        "shoulder"
      ],
      "image": "/assets/images/equipments/press-plate-a.jpg",
      "muscleMap": "/assets/images/equipment-muscles/press-plate-a.jpg",
      "description": "挂片式坐姿推肩训练器械，主要发展肩部肌群。",
      "mainMuscles": [
        "三角肌"
      ],
      "thumb": "/assets/images/equipments/press-plate-a.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "三角肌前束",
        "肱三头肌"
      ],
      "adjustmentSteps": [
        "挂上合适重量的杠铃片，左右对称。",
        "调节座椅高度，使握把与胸部中上部齐平。",
        "确认杠铃片卡扣锁紧、配重稳固。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，背部贴紧靠背，双手握住握把，与肩同宽或略宽。",
          "image": "/assets/images/actions/chest-press-plate-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩挺胸，吸气准备。",
          "image": "/assets/images/actions/chest-press-plate-1.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，将握把水平向前推出，肘部微屈不完全锁死。",
          "image": "/assets/images/actions/chest-press-plate-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，感受胸部拉伸。",
          "image": "/assets/images/actions/chest-press-plate-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "腰部离开靠背借力",
          "correct": "减轻重量，背部贴紧靠背"
        },
        {
          "wrong": "耸肩前探",
          "correct": "沉肩挺胸，肩胛骨后缩"
        }
      ],
      "safetyTips": [
        "挂片左右对称",
        "手腕保持中立，不要过度翻腕",
        "关节疼痛立即停止"
      ],
      "id": "chest-press-plate",
      "name": "挂片式坐姿推胸机",
      "aliases": [
        "坐姿推胸",
        "推胸机"
      ],
      "type": "fixed",
      "bodyParts": [
        "chest"
      ],
      "image": "/assets/images/equipments/chest-press-plate.jpg",
      "muscleMap": "/assets/images/equipment-muscles/chest-press-plate.jpg",
      "description": "挂片式坐姿推胸训练器械。",
      "mainMuscles": [
        "胸大肌"
      ],
      "thumb": "/assets/images/equipments/chest-press-plate.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "胸大肌",
        "核心肌群"
      ],
      "adjustmentSteps": [
        "确认器械稳固、把手或双杠高度合适。",
        "力量不足时使用弹力带辅助。",
        "检查抓握处防滑、无松动。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "双手正握单杠略宽于肩（或双手撑于双杠），身体悬垂或支撑。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作开始",
          "description": "肩胛骨下沉，核心收紧，吸气准备。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作执行",
          "description": "呼气，向上拉起至下巴过杠（或下压至手臂伸直），控制发力。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢下放至手臂接近伸直，充分伸展。",
          "image": "/assets/images/placeholder.png"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "靠摆动身体借力",
          "correct": "核心收紧，控制身体不晃动"
        },
        {
          "wrong": "下放不到位",
          "correct": "还原至手臂接近伸直"
        }
      ],
      "safetyTips": [
        "力量不足者先做辅助或半程动作",
        "肩部不适时停止",
        "下放时控制速度，避免肩关节冲击"
      ],
      "id": "pull-up-dip-tower",
      "name": "引体向上/双杠架",
      "aliases": [
        "引体向上架",
        "双杠架",
        "自重训练架"
      ],
      "type": "free",
      "bodyParts": [
        "back",
        "arm",
        "chest"
      ],
      "image": "/assets/images/equipments/pull-up-dip-tower.jpg",
      "muscleMap": "/assets/images/equipment-muscles/pull-up-dip-tower.jpg",
      "description": "自重训练架，可进行引体向上与双杠臂屈伸。",
      "mainMuscles": [
        "背阔肌",
        "肱三头肌"
      ],
      "thumb": "/assets/images/equipments/pull-up-dip-tower.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "肱二头肌"
      ],
      "adjustmentSteps": [
        "调节辅助配重：辅助引体时配重越大越省力。",
        "调节膝垫或托板高度，使跪姿或站姿稳定。",
        "确认配重插销插稳。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "跪或站于托板，双手握住横杆，与肩同宽。",
          "image": "/assets/images/actions/lat-pulldown-2-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩，核心收紧，吸气准备。",
          "image": "/assets/images/actions/lat-pulldown-2-1.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，用背部发力将身体向上拉起（辅助引体）或把横杆下压至大腿前侧（直臂下压）。",
          "image": "/assets/images/actions/lat-pulldown-2-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，充分伸展背阔肌。",
          "image": "/assets/images/actions/lat-pulldown-2-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "全靠手臂发力",
          "correct": "想象用背部带动肘部发力"
        },
        {
          "wrong": "借助配重猛冲",
          "correct": "控制速度，匀速完成"
        }
      ],
      "safetyTips": [
        "辅助重量先大后小，逐步减少辅助",
        "肩部不要耸起",
        "身体不适时停止"
      ],
      "id": "lat-pulldown-2",
      "name": "辅助引体/直臂下压机",
      "aliases": [
        "辅助引体机",
        "直臂下压",
        "assisted pull-up"
      ],
      "type": "fixed",
      "bodyParts": [
        "back",
        "arm"
      ],
      "image": "/assets/images/equipments/assisted-pullup.jpg",
      "muscleMap": "/assets/images/equipment-muscles/lat-pulldown-2.jpg",
      "description": "配重辅助式器械，可用于辅助引体向上与直臂下压。",
      "mainMuscles": [
        "背阔肌",
        "肱三头肌"
      ],
      "thumb": "/assets/images/equipments/assisted-pullup.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "肱二头肌",
        "斜方肌"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使胸垫与胸骨齐平。",
        "调节脚踏位置，使前脚掌蹬稳、膝盖微屈。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，双脚蹬脚踏，胸部贴垫，双手握住把手。",
          "image": "/assets/images/actions/seated-row-1.webp"
        },
        {
          "name": "动作开始",
          "description": "挺胸沉肩，手臂向前伸直，吸气准备。",
          "image": "/assets/images/actions/seated-row-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，肘部贴近身体向后拉，肩胛骨后缩，将把手拉至腹部。",
          "image": "/assets/images/actions/seated-row-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，背部充分伸展。",
          "image": "/assets/images/actions/seated-row-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "身体大幅后仰借力",
          "correct": "躯干保持稳定，只用背部发力"
        },
        {
          "wrong": "耸肩",
          "correct": "沉肩，肩胛骨后缩收紧"
        }
      ],
      "safetyTips": [
        "重量从轻开始，先建立背部发力感",
        "还原时不要猛放配重",
        "腰部不适时立即停止"
      ],
      "id": "seated-row",
      "name": "坐姿划船机",
      "aliases": [
        "坐姿划船机",
        "划船机",
        "坐姿划船"
      ],
      "type": "fixed",
      "bodyParts": [
        "back"
      ],
      "image": "/assets/images/equipments/seated-row.jpg",
      "muscleMap": "/assets/images/equipment-muscles/seated-row.jpg",
      "description": "挂片式坐姿划船训练器械，发展背部肌群。",
      "mainMuscles": [
        "背阔肌"
      ],
      "thumb": "/assets/images/equipments/seated-row.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "三角肌前束",
        "肱三头肌"
      ],
      "adjustmentSteps": [
        "调节凳面角度至约 30 度（重点刺激上胸）。",
        "选择合适重量的杠铃片，左右对称并锁紧。",
        "确认杠铃架卡位高度合适。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "仰卧于斜凳，双手略宽于肩握杠，双脚踏实地面。",
          "image": "/assets/images/actions/incline-bench-1.webp"
        },
        {
          "name": "动作开始",
          "description": "肩胛骨后缩下沉，挺胸，将杠铃推出至胸部上方。",
          "image": "/assets/images/actions/incline-bench-2.webp"
        },
        {
          "name": "动作执行",
          "description": "吸气，控制杠铃下放至上胸（锁骨下方），轻触后呼气推起。",
          "image": "/assets/images/actions/incline-bench-3.webp"
        },
        {
          "name": "动作还原",
          "description": "呼气推起至手臂接近伸直，保持节奏重复。",
          "image": "/assets/images/actions/incline-bench-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "凳面角度过大变成推肩",
          "correct": "约 30 度，重点刺激上胸"
        },
        {
          "wrong": "下放位置过低",
          "correct": "下放至上胸位置"
        }
      ],
      "safetyTips": [
        "大重量需有人保护",
        "装片左右对称并锁紧",
        "肩部不适时减轻重量"
      ],
      "id": "incline-bench",
      "name": "上斜卧推架",
      "aliases": [
        "上斜卧推",
        "卧推架"
      ],
      "type": "free",
      "bodyParts": [
        "chest",
        "arm",
        "shoulder"
      ],
      "image": "/assets/images/equipments/incline-bench.jpg",
      "muscleMap": "/assets/images/equipment-muscles/incline-bench.jpg",
      "description": "配合杠铃进行上斜卧推的自由力量器械。",
      "mainMuscles": [
        "胸大肌"
      ],
      "thumb": "/assets/images/equipments/incline-bench.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "竖脊肌"
      ],
      "adjustmentSteps": [
        "调节杠铃卡位高度，略低于站立时肩部高度。",
        "调节安全销高度，略低于深蹲最低点。",
        "杠铃片左右对称装片并锁紧。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "杠铃置于斜方肌上部，双手握杠，走出卡位，双脚与肩同宽。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作开始",
          "description": "核心收紧，挺胸，吸气准备。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作执行",
          "description": "吸气下蹲，膝盖与脚尖同向，下蹲至大腿约水平。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作还原",
          "description": "呼气蹬起回到站立，膝关节不完全锁死。",
          "image": "/assets/images/placeholder.png"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "膝盖内扣",
          "correct": "膝盖始终与脚尖保持同向"
        },
        {
          "wrong": "弓背前倾",
          "correct": "挺胸，核心收紧"
        }
      ],
      "safetyTips": [
        "务必设置安全销",
        "装片左右对称并锁紧",
        "大重量训练需有人保护"
      ],
      "id": "power-rack",
      "name": "深蹲架",
      "aliases": [
        "力量综合训练架",
        "框架"
      ],
      "type": "free",
      "bodyParts": [
        "leg",
        "glute",
        "back"
      ],
      "image": "/assets/images/equipments/power-rack.jpg",
      "muscleMap": "/assets/images/equipment-muscles/power-rack.jpg",
      "description": "用于深蹲、卧推等杠铃训练的综合训练架。",
      "mainMuscles": [
        "股四头肌",
        "臀大肌"
      ],
      "thumb": "/assets/images/equipments/power-rack.jpg"
    },
    {
      "popular": false,
      "needsReview": false,
      "secondaryMuscles": [
        "腹斜肌"
      ],
      "adjustmentSteps": [
        "调节凳面角度（通常为平躺或下斜）。",
        "调节脚部滚筒位置，使双脚能勾稳。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "仰卧于凳，双脚勾住滚筒，双手轻抱头或放于胸前。",
          "image": "/assets/images/actions/adjustable-bench-1.webp"
        },
        {
          "name": "动作开始",
          "description": "下背贴凳，吸气准备。",
          "image": "/assets/images/actions/adjustable-bench-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，用腹部发力卷起上身，肩胛骨离凳即可。",
          "image": "/assets/images/actions/adjustable-bench-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，控制速度。",
          "image": "/assets/images/actions/adjustable-bench-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "双手抱头用力拉颈",
          "correct": "手轻放头侧，用腹部发力"
        },
        {
          "wrong": "用惯性快速起坐",
          "correct": "匀速控制，做卷腹而非坐起"
        }
      ],
      "safetyTips": [
        "下背贴稳凳面，避免腰部悬空受力",
        "动作幅度适中，不要猛起",
        "颈部不适时停止"
      ],
      "id": "adjustable-bench",
      "name": "卷腹训练凳",
      "aliases": [
        "仰卧起坐板",
        "腹肌训练凳",
        "卷腹板",
        "训练凳"
      ],
      "type": "free",
      "bodyParts": [
        "abs"
      ],
      "image": "/assets/images/equipments/adjustable-bench.jpg",
      "muscleMap": "/assets/images/equipment-muscles/adjustable-bench.jpg",
      "description": "带滚筒固定的仰卧卷腹训练凳，主要用于腹直肌与腹斜肌训练。",
      "mainMuscles": [
        "腹直肌"
      ],
      "thumb": "/assets/images/equipments/adjustable-bench.jpg"
    },
    {
      "id": "cable-crossover",
      "name": "龙门架（多功能训练器）",
      "aliases": [
        "龙门架",
        "多功能训练器",
        "绳索训练器",
        "cable crossover"
      ],
      "type": "fixed",
      "bodyParts": [
        "chest",
        "back",
        "shoulder",
        "arm"
      ],
      "popular": false,
      "image": "/assets/images/equipments/cable-crossover.jpg",
      "thumb": "/assets/images/equipments/cable-crossover.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/cable-crossover.jpg",
      "description": "双侧绳索配重训练器械，可通过不同配件完成夹胸、下拉、划船等多种动作。",
      "mainMuscles": [
        "胸大肌",
        "背阔肌"
      ],
      "secondaryMuscles": [
        "三角肌",
        "肱二头肌"
      ],
      "adjustmentSteps": [
        "调节两侧滑轮高度（夹胸通常调至与肩同高或略高）。",
        "挂上合适配件（横杆、绳索或单手把）。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "站于器械中间，一前一后站立，双手握住把手。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作开始",
          "description": "身体略前倾，核心收紧，吸气准备。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作执行",
          "description": "呼气，用胸部发力将双手向身前中间合拢，顶点稍停。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原，感受胸部拉伸。",
          "image": "/assets/images/placeholder.png"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "身体晃动借力",
          "correct": "重心稳定，核心收紧"
        },
        {
          "wrong": "手臂过度弯曲变成弯举",
          "correct": "手臂微屈固定，用胸部发力"
        }
      ],
      "safetyTips": [
        "使用前确认配件连接牢固",
        "重量循序渐进",
        "站姿稳定，注意防滑"
      ]
    },
    {
      "id": "elliptical",
      "name": "椭圆机",
      "aliases": [
        "椭圆仪",
        "elliptical"
      ],
      "type": "cardio",
      "bodyParts": [
        "cardio"
      ],
      "popular": false,
      "image": "/assets/images/equipments/elliptical.jpg",
      "thumb": "/assets/images/equipments/elliptical.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/elliptical.jpg",
      "description": "低冲击有氧训练器械，运动轨迹平稳，对膝踝关节压力较小。",
      "mainMuscles": [
        "心肺功能",
        "下肢肌群"
      ],
      "secondaryMuscles": [
        "核心肌群"
      ],
      "adjustmentSteps": [
        "设置合适阻力与坡度。",
        "双手握住活动扶手或固定扶手。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "双脚踩上踏板，双手握扶手。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作开始",
          "description": "开始踩踏，保持身体直立。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作执行",
          "description": "按目标强度持续运动，手脚协调。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作还原",
          "description": "逐步降速至停止。",
          "image": "/assets/images/placeholder.png"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "身体过度前倾靠在扶手上",
          "correct": "保持躯干直立，核心收紧"
        },
        {
          "wrong": "只用小腿蹬踏",
          "correct": "全脚掌发力，髋膝协调"
        }
      ],
      "safetyTips": [
        "上下机时扶稳",
        "阻力循序渐进",
        "身体不适立即停止"
      ]
    },
    {
      "id": "dumbbell",
      "name": "哑铃",
      "aliases": [
        "哑铃架",
        "dumbbell",
        "自由哑铃"
      ],
      "type": "free",
      "bodyParts": [
        "chest",
        "back",
        "shoulder",
        "arm",
        "leg",
        "glute"
      ],
      "popular": true,
      "image": "/assets/images/equipments/dumbbell.jpg",
      "thumb": "/assets/images/equipments/dumbbell.jpg",
      "needsReview": false,
      "muscleMap": "/assets/images/equipment-muscles/dumbbell.jpg",
      "description": "自由重量训练器械，可配合训练凳完成卧推、划船、弯举、深蹲等多种动作。",
      "mainMuscles": [
        "全身肌群"
      ],
      "secondaryMuscles": [],
      "adjustmentSteps": [
        "根据动作选择合适重量，双手各持一只。",
        "确认哑铃与手柄连接牢固、无松动。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "双手持哑铃，根据动作摆好站姿或卧姿。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作开始",
          "description": "核心收紧，稳定身体，吸气准备。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作执行",
          "description": "呼气，按目标动作发力（推、拉、弯举或深蹲等）。",
          "image": "/assets/images/placeholder.png"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至起始位置，控制速度。",
          "image": "/assets/images/placeholder.png"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "重量过大导致动作变形",
          "correct": "选择能标准完成的重量"
        },
        {
          "wrong": "身体晃动借力",
          "correct": "核心收紧，稳定躯干"
        }
      ],
      "safetyTips": [
        "大重量时注意抓握牢固",
        "放下哑铃时轻放，避免砸伤",
        "循序渐进增加重量"
      ]
    },
    {
      "id": "seated-biceps-curl",
      "name": "坐式二头弯举",
      "aliases": [
        "二头弯举机",
        "坐姿弯举",
        "弯举机",
        "seated biceps curl"
      ],
      "type": "fixed",
      "bodyParts": [
        "arm"
      ],
      "popular": false,
      "image": "/assets/images/equipments/seated-biceps-curl.jpg",
      "thumb": "/assets/images/equipments/seated-biceps-curl-thumb.jpg",
      "needsReview": false,
      "description": "坐姿肘托式弯举器械，固定上臂、集中刺激肱二头肌。",
      "mainMuscles": [
        "肱二头肌"
      ],
      "secondaryMuscles": [
        "前臂肌群"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使肘部能自然搭在肘托垫上。",
        "调整配重插销至合适重量，新手从轻重量开始。",
        "坐稳后确认手握握把舒适，手腕保持中立。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐在座椅上，背部贴紧靠背，双臂伸直握住握把，肘部搭在托垫上。",
          "image": "/assets/images/actions/seated-biceps-curl-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩收紧核心，吸气准备，上臂保持稳定不离开托垫。",
          "image": "/assets/images/actions/seated-biceps-curl-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，缓慢弯曲肘部将握把向上举起，感受肱二头肌收缩。",
          "image": "/assets/images/actions/seated-biceps-curl-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至手臂接近伸直，全程保持上臂固定。",
          "image": "/assets/images/actions/seated-biceps-curl-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "上臂离开托垫借力摆动",
          "correct": "上臂始终贴紧托垫，只用前臂弯举"
        },
        {
          "wrong": "耸肩、身体前后晃动",
          "correct": "沉肩，背部贴紧靠背，控制动作速度"
        }
      ],
      "safetyTips": [
        "重量从轻开始，先熟悉动作轨迹再加重",
        "手腕保持中立，不要过度弯折",
        "肘部或肩部出现疼痛立即停止"
      ]
    },
    {
      "id": "seated-triceps-extension",
      "name": "坐式臂屈伸机",
      "aliases": [
        "臂屈伸机",
        "坐姿臂屈伸",
        "三头肌训练机",
        "triceps extension"
      ],
      "type": "fixed",
      "bodyParts": [
        "arm"
      ],
      "popular": false,
      "image": "/assets/images/equipments/seated-triceps-extension.jpg",
      "thumb": "/assets/images/equipments/seated-triceps-extension-thumb.jpg",
      "needsReview": false,
      "description": "坐姿臂屈伸器械，通过伸肘动作刺激肱三头肌。",
      "mainMuscles": [
        "肱三头肌"
      ],
      "secondaryMuscles": [
        "肘部肌群"
      ],
      "adjustmentSteps": [
        "调节座椅高度，使握把与肩部大致齐平、肘部能贴紧两侧扶手。",
        "调整靠背角度，使身体稳定、肩胛骨能贴紧靠垫。",
        "确认配重插销插稳，选择合适重量。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，背部贴紧靠背，双手握住两侧握把，肘部弯曲贴近身体。",
          "image": "/assets/images/actions/seated-triceps-extension-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩，核心收紧，吸气准备。",
          "image": "/assets/images/actions/seated-triceps-extension-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，缓慢伸直手臂向下推压握把，感受肱三头肌收缩。",
          "image": "/assets/images/actions/seated-triceps-extension-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至肘部弯曲，全程保持上臂稳定。",
          "image": "/assets/images/actions/seated-triceps-extension-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "肘部外展、上臂前后晃动借力",
          "correct": "上臂夹紧固定，只做伸肘动作"
        },
        {
          "wrong": "耸肩或身体前倾",
          "correct": "沉肩，背部贴紧靠背，控制还原速度"
        }
      ],
      "safetyTips": [
        "重量从轻开始，避免肘关节承受过大压力",
        "动作幅度以不引起肘部不适为准",
        "关节疼痛立即停止训练"
      ]
    },
    {
      "id": "plate-lat-pulldown",
      "name": "挂片式坐式高位下拉机",
      "aliases": [
        "挂片高位下拉",
        "挂片下拉机",
        "高位下拉机",
        "plate loaded lat pulldown"
      ],
      "type": "fixed",
      "bodyParts": [
        "back"
      ],
      "popular": false,
      "image": "/assets/images/equipments/plate-lat-pulldown.jpg",
      "thumb": "/assets/images/equipments/plate-lat-pulldown-thumb.jpg",
      "needsReview": false,
      "description": "挂片配重式高位下拉器械，发展背阔肌、改善背部宽度。",
      "mainMuscles": [
        "背阔肌"
      ],
      "secondaryMuscles": [
        "肱二头肌",
        "大圆肌"
      ],
      "adjustmentSteps": [
        "调节座椅高度与膝部固定垫，使大腿能稳稳卡住。",
        "确认挂片左右对称、卡扣锁紧。",
        "选择合适握把（宽握侧重背阔、窄握侧重下背），握距略宽于肩。"
      ],
      "actionSteps": [
        {
          "name": "准备姿势",
          "description": "坐稳，大腿卡在固定垫下，双手握住横杆，身体略后倾。",
          "image": "/assets/images/actions/plate-lat-pulldown-1.webp"
        },
        {
          "name": "动作开始",
          "description": "沉肩挺胸，肩胛骨下沉后缩，吸气准备。",
          "image": "/assets/images/actions/plate-lat-pulldown-2.webp"
        },
        {
          "name": "动作执行",
          "description": "呼气，用背部发力将横杆下拉至锁骨附近，肘部向后向下。",
          "image": "/assets/images/actions/plate-lat-pulldown-3.webp"
        },
        {
          "name": "动作还原",
          "description": "吸气缓慢还原至手臂接近伸直，感受背阔肌拉伸。",
          "image": "/assets/images/actions/plate-lat-pulldown-4.webp"
        }
      ],
      "commonMistakes": [
        {
          "wrong": "耸肩、用手臂发力拉动",
          "correct": "先沉肩，想象用肘部带动下拉"
        },
        {
          "wrong": "身体大幅后仰借力",
          "correct": "躯干略后倾固定，不要反复摆动"
        }
      ],
      "safetyTips": [
        "挂片左右对称、卡扣锁紧后再训练",
        "重量循序渐进，先掌握背部发力感",
        "还原时控制速度，不要让配重猛落"
      ]
    }
  ]
};
