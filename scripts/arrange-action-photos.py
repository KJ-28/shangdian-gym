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
输出覆盖 assets/images/actions/<id>-1..4.webp

成品规格：252x252 WebP q75。详情页步骤图显示 168rpx（84 CSS px），
252px 对应 3x 屏需要的最小物理像素；不要把步骤图混入主包 JPEG 全量压缩，
否则会回到 170px 模糊版本。若原始素材不足，本脚本仍会按步骤语义复用同一张图，
utils/detail.js 会自动隐藏后续重复帧，只保留文字步骤。
"""
import os

from PIL import Image, ImageOps, ImageStat
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, '健身器材', '器械动作教学示意图')
OUT = os.path.join(ROOT, 'assets', 'images', 'actions')
SIZE = 252
WEBP_QUALITY = 75

# 原始素材不足时 arrange 会复用同一步照片；数据层只引用首个真实文件，
# 后续重复帧由 utils/detail.js 折叠为文字步骤，不再生成第二份重复文件。
STEP_ALIASES = {
    'rower': {2: 1},
    'chest-press-plate': {2: 1},
    'lat-pulldown-2': {2: 1},
    'leg-extension': {4: 3},
}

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
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    orig_w, orig_h = im.size
    # 个别实拍原片底部带有相机/传输造成的全黑损坏带：先裁掉异常暗带，
    # 再等比装入白底方形；不要用中心裁切把左右的人物/器械截掉。
    cut = orig_h
    while cut > 0:
        row = im.crop((0, cut - 1, orig_w, cut))
        if ImageStat.Stat(row).mean[0] >= 25:
            break
        cut -= 1
    trimmed = orig_h - cut > orig_h * 0.12
    if trimmed:
        im = im.crop((0, 0, orig_w, cut))
        scale = size / max(im.width, im.height)
        resized = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.Resampling.LANCZOS)
        canvas = Image.new('RGB', (size, size), 'white')
        canvas.paste(resized, ((size - resized.width) // 2, (size - resized.height) // 2))
        return canvas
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
            step_no = step_i + 1
            canonical = STEP_ALIASES.get(eq_id, {}).get(step_no)
            if canonical is not None:
                # 重复帧不落盘，只保留文字步骤；数据中会指向 canonical 那张图。
                continue
            img = to_square(os.path.join(d, src))
            out = os.path.join(OUT, '%s-%d.webp' % (eq_id, step_no))
            img.save(out, 'WEBP', quality=WEBP_QUALITY, method=6)
        # 移除被 WebP 替代的旧版 JPEG 以及重复帧旧文件，避免冗余进主包。
        for step_i in range(1, 5):
            legacy = os.path.join(OUT, '%s-%d.jpg' % (eq_id, step_i))
            if os.path.exists(legacy):
                os.remove(legacy)
            if step_i in STEP_ALIASES.get(eq_id, {}):
                alias_file = os.path.join(OUT, '%s-%d.webp' % (eq_id, step_i))
                if os.path.exists(alias_file):
                    os.remove(alias_file)
        print('%-24s 准备=%s 动作%d张 -> 4步' % (folder, '调整图' if adj else '首张动作', len(action_files)))


if __name__ == '__main__':
    main()
