# -*- coding: utf-8 -*-
"""
器械详情页「正确动作教学」步骤图导入脚本（纯人像特写 · 显式坐标版）

为什么用显式坐标：信息图里「器械宣传图」与「起始人像」间距极小（33~36px），
自动分段合并会误把两者并成一段，导致起始图又带上器械。
因此每台器械的起始/顶点人像 x 范围在此显式给出（实测），只做行方向自动收紧。

输出：assets/images/actions/<id>-1.png（起始人像）、<id>-2.png（顶点人像）
用法：python scripts/import-machine-step-images.py
"""
import os

from PIL import Image

DL = os.path.join(os.path.expanduser('~'), 'Downloads')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 360
PAD = 2


def nonwhite(px):
    return min(px) < 215


def tight_rows(im, x0, x1, yt, yb):
    """取 y 方向最长的连续内容块，间隙 >2px 即断开——自动排除人像下方的
    「起始/顶点」标签（标签虽是黑底白字、像素更多，但与人像间有 4px 空白）。"""
    rows = []
    for y in range(yt, yb):
        n = sum(1 for x in range(x0, x1, 2) if nonwhite(im.getpixel((x, y))))
        rows.append((y, n >= 2))
    best = (yt, yb)
    best_len = 0
    s = last = None
    for y, has in rows:
        if has:
            if s is None:
                s = y
            elif y - last > 2:
                if last - s > best_len:
                    best_len = last - s
                    best = (s, last)
                s = y
            last = y
    if s is not None and last - s > best_len:
        best = (s, last)
    return best


def save_figure(im, box, equipment_id, suffix):
    fig = im.crop(box)
    # 注意：thumbnail() 只缩小不放大，源人像只有 ~80x130px，必须用 resize 主动放大
    target = SIZE - PAD * 2
    scale = target / max(fig.width, fig.height)
    fig = fig.resize((max(1, int(fig.width * scale)), max(1, int(fig.height * scale))), Image.LANCZOS)
    canvas = Image.new('RGB', (SIZE, SIZE), 'white')
    canvas.paste(fig, ((SIZE - fig.width) // 2, (SIZE - fig.height) // 2))
    out = os.path.join(OUT, '%s-%s.png' % (equipment_id, suffix))
    canvas.save(out, 'PNG', optimize=True)


def emit(im, equipment_id, s_x, p_x, yt, yb):
    for suf, (xa, xb) in (('1', s_x), ('2', p_x)):
        ty0, ty1 = tight_rows(im, xa, xb + 1, yt, yb)
        save_figure(im, (xa, ty0, xb + 1, ty1 + 1), equipment_id, suf)
    print('%-18s S %d-%d  P %d-%d' % (equipment_id, s_x[0], s_x[1], p_x[0], p_x[1]))


# 信息图-2：每行标题条尾 y（tail），人像 y 带 = tail+8 ~ tail+138
TAILS = [57, 312, 553, 780, 1009]
CW = 656
# (equipment_id, 卡列 0/1, 行 0..4, 起始人像 x 段(绝对), 顶点人像 x 段(绝对))
GRID2 = [
    ('leg-extension',    0, 0, (184, 261), (330, 393)),
    ('ab-crunch',        1, 0, (851, 916), (995, 1062)),
    ('bench-press-rack', 0, 1, (178, 262), (340, 405)),
    ('smith-machine',    1, 1, (836, 919), (991, 1051)),
    ('treadmill',        0, 2, (198, 231), (335, 380)),
    ('spin-bike',        1, 2, (840, 894), (978, 1038)),
    ('rower',            0, 3, (175, 240), (328, 394)),
    ('incline-bench',    1, 3, (851, 919), (994, 1063)),
    ('lat-pulldown-2',   0, 4, (187, 236), (351, 394)),
    ('seated-row',       1, 4, (830, 898), (1009, 1068)),
]

# 图鉴-1：三台显式卡区
ATLAS1 = [
    ('power-rack',      (865, 903), (989, 1060), 791, 928),
    ('chest-press-pad', (207, 268), (352, 400), 1028, 1132),
    ('press-plate-a',   (868, 929), (1003, 1057), 1028, 1142),
]


def main():
    os.makedirs(OUT, exist_ok=True)

    im1 = Image.open(os.path.join(DL, '健身器械动作指南信息图-2.png')).convert('RGB')
    for eq_id, col, row, s_x, p_x in GRID2:
        # 校验 x 段落在该卡内（卡宽 656）
        base = col * CW
        assert base <= s_x[0] and p_x[1] <= base + CW, '%s: x 超出卡范围' % eq_id
        emit(im1, eq_id, s_x, p_x, TAILS[row] + 8, TAILS[row] + 150)

    im3 = Image.open(os.path.join(DL, '健身器械动作与要点图鉴-1.png')).convert('RGB')
    for eq_id, s_x, p_x, yt, yb in ATLAS1:
        emit(im3, eq_id, s_x, p_x, yt, yb)


if __name__ == '__main__':
    main()
