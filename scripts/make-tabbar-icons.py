# -*- coding: utf-8 -*-
"""
从用户提供的「健身应用四项导航栏.png」切出四个 TabBar 图标（器械/增肌/减脂/我的）。

源图 2079x756（@2x），横排四项，每项：上方图标 + 下方文字。
- 图标带 y = 205~402
- 四个图标列段：器械 170~440 / 增肌 688~900 / 减脂 1157~1426 / 我的 1693~1892
- 源图里前三个是灰色（未选中）、「我的」是黑色（选中）；统一产出灰(未选中)/黑(选中)两态。

输出：assets/images/tabbar/<name>.png 与 <name>-active.png（108x108，白底）。
用法：python scripts/make-tabbar-icons.py [源图路径]
"""
import os
import sys

from PIL import Image

DL = os.path.join(os.path.expanduser('~'), 'Downloads')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'tabbar')
SIZE = 108

# (图标名, 图标列框)
ICONS = [
    ('equipment', (170, 205, 440, 402)),  # 哑铃
    ('muscle',    (688, 205, 900, 402)),  # 胸肌
    ('fatloss',   (1157, 205, 1426, 402)),  # 腰围（减脂）
    ('my',        (1693, 205, 1892, 402)),  # 人形（我的）
]


def crop_icon(im, box):
    fig = im.crop(box)
    bg = Image.new('RGBA', fig.size, (255, 255, 255, 255))
    bg.alpha_composite(fig)
    fig = bg.convert('RGB')
    fig.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS)
    canvas = Image.new('RGB', (SIZE, SIZE), 'white')
    canvas.paste(fig, ((SIZE - fig.width) // 2, (SIZE - fig.height) // 2))
    return canvas


def darken(im):
    """灰 -> 黑（#111），保留灰度层次"""
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b = px[x, y]
            if min(r, g, b) < 235:
                v = min(r, g, b)
                k = int(v / 200 * 17)
                px[x, y] = (k, k, k)
    return im


def grayify(im):
    """黑 -> 灰（#8C8C8C），保留层次"""
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b = px[x, y]
            v = min(r, g, b)
            if v < 235:
                k = 140 + v // 8
                px[x, y] = (k, k, k)
    return im


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(DL, '健身应用四项导航栏.png')
    if not os.path.exists(src):
        raise SystemExit('缺少源图：' + src)
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(src).convert('RGBA')

    for name, box in ICONS:
        base = crop_icon(im, box)
        if name == 'my':
            # 源图人形是黑色：active 直接用，idle 染灰
            active = base
            idle = grayify(base.copy())
        else:
            # 源图图标是灰色：idle 直接用，active 染黑
            idle = base
            active = darken(base.copy())
        idle.save(os.path.join(OUT, name + '.png'), 'PNG', optimize=True)
        active.save(os.path.join(OUT, name + '-active.png'), 'PNG', optimize=True)
        print(name, box, '-> idle + active')


if __name__ == '__main__':
    main()
