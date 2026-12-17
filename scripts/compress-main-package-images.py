# -*- coding: utf-8 -*-
"""
压缩主包图片以满足微信 1.5MB 限制。

原则：按「实际显示尺寸」压缩，不是无脑降质。
- 步骤图已由 arrange-action-photos.py 直接产出 252x252 WebP（覆盖 3x 屏），
  本脚本不再处理 actions/，避免把清晰版误压回 170px。
- 器械主图（360rpx ≈ 180px 显示）：400x400 / q72
- 大竖图（详情页 hero）：500x890 / q70
- 肌群图：300x300 / q75
- 其他（tabbar 等）：保持

先运行 scripts/find-orphan-images.py 找出孤儿，删除后再压缩。
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# 目录 -> (最大边长, JPEG质量)
RULES = {
    'assets/images/equipments': (400, 72),
    'assets/images/equipment-muscles': (300, 75),
    'assets/images/muscles': (300, 75),
}

before = 0
after = 0
for d, (max_side, quality) in RULES.items():
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if not f.lower().endswith(('.jpg', '.jpeg', '.png')):
            continue
        b = os.path.getsize(p)
        before += b
        im = Image.open(p).convert('RGB')
        w, h = im.size
        scale = min(1.0, max_side / max(w, h))
        if scale < 1.0:
            im = im.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
        # 大竖图特殊处理：宽不超过 500、高不超过 900
        if h > 1000:
            s = min(500 / im.width, 900 / im.height)
            im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        im.save(p, 'JPEG', quality=quality, optimize=True)
        a = os.path.getsize(p)
        after += a
    print('压缩', d)

print('图片 %d KB -> %d KB (省 %.2f MB)' % (before // 1024, after // 1024, (before - after) / 1024 / 1024))
