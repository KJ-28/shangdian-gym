# -*- coding: utf-8 -*-
"""
将实拍图按「动作步骤」重排：

每组 4 张实拍里，1 张是「调器械特写/空器械」，不参与动作步骤；
其余 3 张按拍摄顺序 = 准备 / 执行 / 还原。
步骤映射（4 步）：
  步骤1 准备姿势 = 器械全景 / 插销调整图（站到器械前、调好配重的画面）
  步骤2 动作开始 / 步骤3 动作执行 / 步骤4 动作还原 = 其余动作图按顺序
若没有调整图，则 4 张动作图 1:1 对应。

ADJUST_IDX: 每台器械「调整图」在原 4 张中的序号(0-based)，-1 表示没有。
输出覆盖 assets/images/actions/<id>-1..4.jpg
"""
import os
import json

from PIL import Image
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, '健身器材', '器械动作教学示意图')
OUT = os.path.join(ROOT, 'assets', 'images', 'actions')
SIZE = 360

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

# 调整图（器械特写/空器械/面板）在原 4 张中的序号(0-based)列表；[] = 4 张均为动作
ADJUST_IDX = {
    'chest-press': [3],
    'lat-pulldown': [3],
    'leg-extension': [0, 1],
    'ab-crunch': [3],
    'bench-press-rack': [3],
    'smith-machine': [2],
    'treadmill': [1],
    'spin-bike': [0],
    'rower': [],
    'chest-press-pad': [0],
    'press-plate-a': [0],
    'chest-press-plate': [],
    'lat-pulldown-2': [],
    'seated-row': [3],
    'incline-bench': [3],
    'adjustable-bench': [3],
    'seated-biceps-curl': [0],
    'seated-triceps-extension': [2],
    'plate-lat-pulldown': [3],
}


def to_square(path, size=SIZE):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return im.crop((left, top, left + side, top + side)).resize((size, size), Image.LANCZOS)


def step_plan(n_actions):
    """动作图数量 -> 4 步索引（相对动作图列表）"""
    if n_actions >= 4:
        return [0, 1, 2, 3]
    if n_actions == 3:
        return [0, 1, 2, 2]     # 准备/开始/执行/还原(复用执行)
    if n_actions == 2:
        return [0, 1, 1, 1]
    return [0, 0, 0, 0]


def main():
    os.makedirs(OUT, exist_ok=True)
    for folder, eq_id in FOLDER_MAP.items():
        d = os.path.join(SRC_DIR, folder)
        if not os.path.isdir(d):
            print('!! 缺少', folder)
            continue
        files = sorted(f for f in os.listdir(d)
                       if f.lower().endswith(('.jpg', '.jpeg', '.png', '.heic')))[:4]
        adj = ADJUST_IDX.get(eq_id, [])
        action_files = [f for i, f in enumerate(files) if i not in adj]
        # 准备图：优先用「器械全景/插销调整图」；没有则用首张动作图
        if adj:
            prep_src = files[adj[0]]
        else:
            prep_src = action_files[0]
        plan = step_plan(len(action_files))
        # 步骤1 = 准备图（器械/调整），步骤2-4 = 动作图
        outs = [prep_src] + [action_files[r] for r in plan[:3]]
        for step_i, src in enumerate(outs):
            img = to_square(os.path.join(d, src))
            out = os.path.join(OUT, '%s-%d.jpg' % (eq_id, step_i + 1))
            img.save(out, 'JPEG', quality=90, optimize=True)
        print('%-24s 准备=%s 动作%d张 -> 4步' % (folder, '调整图' if adj else '首张动作', len(action_files)))


if __name__ == '__main__':
    main()
