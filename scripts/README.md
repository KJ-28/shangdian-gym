# scripts 说明

## 当前维护的脚本

| 脚本 | 用途 | 前置条件 |
| --- | --- | --- |
| `arrange-action-photos.py` | 从本机未入库的高清原片重新导出 19 台器械的 252px WebP 步骤图，并裁掉原片异常黑带 | 本地存在 `健身器材/器械动作教学示意图/`；`pip install -r scripts/requirements.txt` |
| `validate-action-images.py` | 校验 WebP 步骤图的尺寸、黑带与内容重复；CI 会执行 | Pillow |
| `build-readme-assets.py` | 把 1610×1006 的开发者工具窗口截图裁成 README 主视觉与界面卡片 | Pillow；原始窗口截图不入库，需自行重新采集 |
| `find-orphan-images.py` | 检查 `assets/images/` 是否有未被代码引用的图片 | Python 3 标准库 |
| `build-preview.js` | 旧版静态 HTML 预览生成器，仅用于本地视觉核对 | Node.js |
| `compress-main-package-images.py` | 压缩器械主图、肌群图等 JPEG；不再处理已升级为 WebP 的步骤图 | Pillow |

## 历史一次性导入脚本

`import-*.py`、`make-tabbar-icons.py`、`muscle-map-sheet*.json` 是首版整理素材时的一次性工具，
依赖未入库的本地原片、Downloads 文件或剪贴板截图，不能从全新克隆直接重放。
它们保留用于追溯素材来源；**不要把它们当作可重复的资源构建入口**。
当前步骤图的最终口径以 `arrange-action-photos.py` 与 `validate-action-images.py` 为准。
