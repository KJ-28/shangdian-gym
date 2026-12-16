# -*- coding: utf-8 -*-
"""
导入用户实拍的器械动作教学示意图（健身器材/器械动作教学示意图/）

结构：每个子文件夹 = 一台器械，含 4 张实拍图（多数为：准备 / 动作执行 / 还原 / 调器械）。
输出：assets/images/actions/<equipment-id>-1..4.jpg（360x360，白底居中）

说明：实拍图多为 3072x3072 正片，统一缩放到 360x360 供步骤卡片使用。
"""
import os
import glob
import json

from PIL import Image
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, '健身器材', '器械动作教学示意图')
OUT = os.path.join(ROOT, 'assets', 'images', 'actions')
SIZE = 360

# 文件夹名 -> 器械 id
FOLDER_MAP = {
    '坐姿推胸机': 'chest-press',
    '多握位高位下拉机': 'lat-pulldown',
    '髋外展内收机': 'leg-extension',
    '卷腹机': 'ab-crunch',
    '平板卧推架': 'bench-press-rack',
    '史密斯机': 'smith-machine',
    '跑步机': 'treadmill',
    '动感单车': 'spin-bike',
    '划船机': 'rower',
    '坐姿夹胸机': 'chest-press-pad',
    '坐姿推肩机': 'press-plate-a',
    '挂片式坐姿推胸机': 'chest-press-plate',
    '辅助引体': 'lat-pulldown-2',
    '坐姿划船机': 'seated-row',
    '上斜卧推架': 'incline-bench',
    '卷腹训练凳': 'adjustable-bench',
    '坐式二头弯举': 'seated-biceps-curl',
    '坐式臂屈伸机': 'seated-triceps-extension',
    '坐式高位下拉机(挂片式)': 'plate-lat-pulldown',
}


def to_square(path, size=SIZE):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    im = im.crop((left, top, left + side, top + side)).resize((size, size), Image.LANCZOS)
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    report = []
    for folder, eq_id in FOLDER_MAP.items():
        d = os.path.join(SRC_DIR, folder)
        if not os.path.isdir(d):
            print('!! 缺少文件夹', folder)
            continue
        files = sorted(
            f for f in os.listdir(d)
            if f.lower().endswith(('.jpg', '.jpeg', '.png', '.heic'))
        )
        if len(files) < 4:
            print('!! %s 只有 %d 张' % (folder, len(files)))
        saved = 0
        for i, f in enumerate(files[:4]):
            img = to_square(os.path.join(d, f))
            out = os.path.join(OUT, '%s-%d.jpg' % (eq_id, i + 1))
            img.save(out, 'JPEG', quality=90, optimize=True)
            saved += 1
        report.append((eq_id, folder, len(files), saved))
        print('%-24s -> %-22s %d张' % (folder, eq_id, saved))

    print('\n共处理 %d 台器械' % len(report))


if __name__ == '__main__':
    main()
