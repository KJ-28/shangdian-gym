"""
追加导入：龙门架（多功能训练器）+ 椭圆机（单图左右两格）
用法：python scripts/import-extra-photos.py
输入：~/Downloads/龙门架和椭圆机.png
输出：assets/images/equipments/cable-crossover.jpg、elliptical.jpg（400x400 白底方形）
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.expanduser('~'), 'Downloads', '龙门架和椭圆机.png')
OUT = os.path.join(ROOT, 'assets', 'images', 'equipments')

# 图片 1312x1199：左半为龙门架，右半为椭圆机；底部文字标签裁掉
SPLIT = [
    ('cable-crossover', (0, 0, 656, 900)),
    ('elliptical', (656, 0, 1312, 900)),
]


def save_square(im, path, size=400):
    im = im.convert('RGB')
    im.thumbnail((size - 16, size - 16))
    canvas = Image.new('RGB', (size, size), 'white')
    canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
    canvas.save(path, 'JPEG', quality=85, optimize=True)


def main():
    if not os.path.exists(SRC):
        raise SystemExit('缺少图片：' + SRC)
    src = Image.open(SRC)
    for name, box in SPLIT:
        save_square(src.crop(box), os.path.join(OUT, name + '.jpg'))
        print('saved', name)


if __name__ == '__main__':
    main()
