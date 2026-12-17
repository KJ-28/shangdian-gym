<p align="center">
  <img src="docs/screenshots/hero.png" alt="上电GYM：面向上海电力大学学生的校园健身图文教学微信小程序" width="100%">
</p>

<p align="center">
  <a href="https://github.com/KJ-28/shangdian-gym/actions/workflows/tests.yml"><img alt="自动化测试" src="https://github.com/KJ-28/shangdian-gym/actions/workflows/tests.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-111111?style=flat-square"></a>
  <img alt="微信小程序：原生开发" src="https://img.shields.io/badge/%E5%BE%AE%E4%BF%A1%E5%B0%8F%E7%A8%8B%E5%BA%8F-%E5%8E%9F%E7%94%9F%E5%BC%80%E5%8F%91-07C160?style=flat-square&logo=wechat&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black">
  <img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white">
</p>

<p align="center"><strong>认识器械 · 学会动作 · 科学训练</strong></p>

## 这是什么

**上电GYM** 是面向上海电力大学学生的校园健身图文教学微信小程序。它把健身房里的器械实拍、调整方法、分步动作教学和肌群训练图谱，与按部位组织的增肌动作、适合校园食堂场景的减脂建议放在一起——第一次走进健身房，也能知道**这台器械叫什么、练哪里、怎么用、容易错在哪**。

第一版已收录 **24 台器械、8 个训练部位、30 个增肌动作、96 条动作教学步骤**，无需注册登录即可使用。

## 界面预览

> 以下截图来自本仓库当前版本在微信开发者工具（iPhone 17 模拟器）中的真实运行画面，仅裁切屏幕并添加展示卡片，没有用设计稿代替实现。

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/equipment-home.png" width="238" alt="器械首页：搜索、肌肉部位和器械类型筛选、热门器械"><br>
      <strong>器械首页</strong><br>
      <sub>搜索器械名称或别名，按部位、类型快速筛选</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/equipment-detail.png" width="238" alt="坐姿推胸机详情：器械实拍、训练肌群图谱和调整方法"><br>
      <strong>器械详情</strong><br>
      <sub>实拍主图、肌群示意、调整方法与动作教学</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/action-steps.png" width="238" alt="坐姿推胸机的四步动作教学：准备姿势、动作开始、动作执行、动作还原"><br>
      <strong>分步动作教学</strong><br>
      <sub>准备、开始、执行、还原，配实拍步骤图与要点</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/muscle-training.png" width="238" alt="增肌页展开胸部后的相关器械与训练动作"><br>
      <strong>按肌群增肌</strong><br>
      <sub>展开部位，同时查看相关器械和训练动作</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/fat-loss.png" width="238" alt="减脂页：减脂基础知识展开内容与饮食指导目录"><br>
      <strong>减脂指南</strong><br>
      <sub>减脂基础、饮食指导、有氧方式与常见误区</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/favorites.png" width="238" alt="我的页面展开收藏后展示常用器械列表"><br>
      <strong>我的收藏</strong><br>
      <sub>本地即时生效，可选云开发同步</sub>
    </td>
  </tr>
</table>

## 可以做什么

- **找器械**：按肌肉部位、器械类型筛选，按名称或别名搜索，并从热门器械和新手入门指南快速开始。
- **看教学**：器械详情页包含实拍图、主要/辅助肌群与训练图谱、调整方法、分步动作、常见错误和安全注意事项。19 台器械配有 252px WebP 动作步骤图，覆盖 3x 屏显示；另外 5 台保留文字步骤，不展示占位图。原始素材不足而复用的同一照片只在首次展示，后续重复步骤保留文字，不会把同一张图当作不同阶段。
- **按肌群练**：在「增肌」页展开胸、背、肩、手臂、腹、腿、臀等部位，同时查看相关器械、动作图片与训练要点。
- **学减脂**：覆盖减脂基础、饮食三原则、食堂选餐、三餐示例、饮水作息、有氧运动、运动安排、常见误区与训练建议。
- **随手收藏**：点击星标即可收藏常用器械；收藏与待同步操作一次写入本地缓存，离线或云端失败都不影响使用，云同步是可选项。只有本地保存成功才提示“已收藏”。
- **新手友好**：内置使用指南、常见问题、关于上电GYM 与联系邮箱。

## 内容速览

| 模块 | 第一版收录内容 |
| --- | --- |
| 器械 | 24 台：固定力量 13 台、自由力量 7 台、有氧器械 4 台；覆盖 8 个训练部位分类 |
| 器械教学 | 96 条动作教学步骤，含调整方法、肌群示意、常见错误与安全注意事项 |
| 增肌 | 30 个训练动作，每个动作配示意图与练习要点 |
| 减脂 | 基础知识、饮食指导、3 种有氧运动、运动安排、常见误区、训练建议 |
| 新手内容 | 使用指南、常见问题 FAQ、关于与反馈邮箱 |

## 技术实现

| 层次 | 当前方案 |
| --- | --- |
| 视图 | 微信原生小程序 WXML / WXSS，自定义导航栏与自定义 TabBar |
| 逻辑 | 原生 JavaScript；页面逻辑、展示模型与纯函数工具分层 |
| 内容 | `data/` 下的本地数据模块 + `assets/images/` 随包静态图片，无外部内容接口依赖 |
| 收藏 | `wx` 本地存储 + 待同步队列；可选云开发 `favorites` 按 openid 逐项原子写入，确定性文档 ID，迁移旧版 `ids[]` 数据；先拉后推并串行执行，不依赖永久同步标记 |
| 质量 | Node.js 内置测试与行为测试 + Pillow 资源校验 + GitHub Actions；Windows 本地与 Ubuntu CI 均执行 |

项目不依赖第三方 UI 框架或打包工具，内容与图片均可离线读取；只有可选收藏同步会访问云开发。

### 目录结构

```text
上电Gym/
├── app.js / app.json / app.wxss     # 小程序入口、路由、全局设计令牌
├── LICENSE                          # MIT 开源许可证
├── pages/
│   ├── equipment/                   # 器械首页：搜索、筛选、热门与列表
│   ├── equipment-detail/            # 器械详情与分步动作教学
│   ├── muscle/                      # 按肌群查看增肌器械与动作
│   ├── fatloss/                     # 减脂知识、饮食与运动指南
│   └── my/                          # 收藏、使用指南、关于
├── components/nav-bar/              # 统一自定义导航栏
├── custom-tab-bar/                  # 四个底部入口的自定义 TabBar
├── data/                            # 器械、肌肉训练、减脂、指南的结构化内容
├── utils/                           # 搜索、筛选、详情视图、收藏与同步逻辑
├── assets/images/                   # 器械实拍、动作图、肌肉图谱与图标
├── cloudfunctions/
│   └── favorites/                   # 可选：逐项收藏云同步（core.js 可独立测试；ping 为连通性模板）
├── docs/
│   ├── screenshots/                 # README 展示图，由真实模拟器画面裁切生成
│   └── PRODUCT_DESIGN_v1.0.md       # 第一版原始产品设计文档（过程资料）
├── scripts/                         # 素材处理与 README 展示图生成脚本
└── tests/                           # 内容、同步竞态、页面行为、无障碍、性能与文档展示测试
```

## 快速开始

### 环境要求

- 微信开发者工具稳定版
- Node.js 22 或更高版本（仅运行测试与检查脚本时需要）
- Python 3 + Pillow（仅重新生成/校验图片资源时需要，见 `scripts/requirements.txt`）

### 1. 获取代码并准备本地配置

```bash
git clone https://github.com/KJ-28/shangdian-gym.git
cd shangdian-gym
cp config.example.js config.js
```

Windows PowerShell 可使用：

```powershell
Copy-Item config.example.js config.js
```

把 `config.js` 中的 `cloudEnv` 改成自己的微信云开发环境 ID。`config.js` 已加入 `.gitignore`，真实环境 ID 不会进入仓库。云端不可用时，浏览、筛选和本地收藏仍可正常使用。

### 2. 在微信开发者工具中运行

1. 选择「导入项目」，目录指向仓库根目录。
2. 如使用自己的小程序账号调试，把 `project.config.json` 中的 `appid` 换成自己的 AppID 或测试号。
3. 编译运行；模拟器建议使用 iPhone 17 或相近尺寸机型。

### 3. 可选：启用收藏云同步

1. 在云开发控制台创建环境，并把环境 ID 写入 `config.js`。
2. 部署 `cloudfunctions/favorites`（上传时选择「云端安装依赖」）。
3. 在云数据库中新建 `user_favorites` 集合，建议将集合权限设为“不允许客户端直接读写”，所有访问都经云函数。新云函数为每名用户、每台器械保存一条独立文档，并用确定性文档 ID 保证 `set` 幂等。
4. 如需单独验证环境连通性，可部署 `cloudfunctions/ping`。

更新云函数后请重新“上传并部署（云端安装依赖）”。首次同步会自动迁移旧版 `user_favorites` 中按用户保存的 `ids[]` 文档；本地旧版数组收藏也会排入新增队列后上传，避免升级丢失。

不部署云函数时无需额外操作：收藏留在本地及待同步队列中，云同步失败会被静默降级，下次打开或再次收藏时重试。

### 4. 运行测试

```bash
npm test
```

测试覆盖数据与图片规格、搜索筛选、详情视图、收藏写入失败、离线队列、异步乱序与多设备同步、云函数鉴权/异常脱敏/旧数据迁移、页面真实事件处理、触控热区与对比度、ARIA 状态、`setData` 性能，以及本文档引用的截图与内容数量。步骤图另有 Python 质量检查脚本。CI 配置见 `.github/workflows/tests.yml`。

如需重新生成或校验素材：

```bash
python -m pip install -r scripts/requirements.txt
python scripts/validate-action-images.py
# 本机保留了未入库的高清原片时，可重新导出步骤图
python scripts/arrange-action-photos.py
```

[scripts/README.md](scripts/README.md) 说明了当前维护脚本与一次性历史导入脚本的边界；原始素材依赖不在仓库中，全新克隆无需执行素材生成即可运行和测试。

## 设计原则与当前边界

- **黑白极简、图片优先**：视觉令牌集中在 `app.wxss`，强调清晰层级和真实内容，而不是装饰性动效。
- **内容先于功能**：第一版专注「器械怎么用、动作怎么做、增肌/减脂怎么入门」，暂不做训练计划、热量统计、社交与 AI 教练。
- **本地优先、渐进增强**：核心内容不依赖登录或网络；收藏先写本地并排队，云同步是可选项，按单项操作串行同步，不以整表覆盖多设备数据。
- **可验证**：数据数量与 README、截图资产由测试互相约束，避免项目介绍和实现脱节。

> 健身内容为面向普通学生的通用科普，不能替代医生、康复师或持证教练的个体化建议。使用器械前请以现场铭牌、器械实际情况和工作人员指导为准；如有不适请立即停止并咨询专业人士。

## 后续方向

以下来自 [第一版产品设计文档](docs/PRODUCT_DESIGN_v1.0.md) 的规划，是后续可能探索的方向而非当前已有功能：丰富动作与图文内容、个人训练记录与训练计划、AI 健身辅助、校园健身服务拓展。设计与实现如有差异，以当前 README 和代码为准。

## 反馈与参与

- 发现问题或有内容纠错，欢迎提交 [Issue](https://github.com/KJ-28/shangdian-gym/issues/new)，内容类问题请尽量写明器械名称、页面位置和依据。
- 提交代码前请先开 Issue 对齐范围；变更后运行 `npm test`，同步更新数据、截图与 README。具体约定见 [AGENTS.md](AGENTS.md)。
- 也可以在小程序「我的 → 关于上电GYM」中复制联系邮箱。

## 许可证

本项目采用 [MIT License](LICENSE) 开源，版权所有 (c) 2026 KJ-28。

你可以自由使用、复制、修改、合并、发布、分发、再许可和销售本软件的副本，但需在副本或重要部分中保留版权声明和许可声明。软件按「原样」提供，不附带任何明示或暗示的担保。
