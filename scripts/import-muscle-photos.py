"""
肌群展示图导入：九宫格健身训练肌群指南.png -> 每个部位一张方形图（跳过「全身」）
用法：python scripts/import-muscle-photos.py
输入：~/Downloads/九宫格健身训练肌群指南.png（1536x1024，3x3）
输出：assets/images/muscles/<group>.jpg（300x300，裁掉左侧文字区，保留人物画面）
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.expanduser('~'), 'Downloads', '九宫格健身训练肌群指南.png')
OUT = os.path.join(ROOT, 'assets', 'images', 'muscles')

CELL_W = 512
CELL_H = 341
MARGIN = 14
LABEL_RATIO = 0.42  # 左侧文字区占比，裁掉以免与页面标题重复
SIZE = 300

MAP = [
    (0, 0, 'chest'),
    (0, 1, 'back'),
    (0, 2, 'shoulder'),
    (1, 0, 'arm'),
    (1, 1, 'abs'),
    (1, 2, 'leg'),
    (2, 0, 'glute'),
    (2, 2, 'cardio'),
]


def main():
    if not os.path.exists(SRC):
        raise SystemExit('缺少图片：' + SRC)
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(SRC).convert('RGB')
    for r, c, name in MAP:
        cell = im.crop((
            c * CELL_W + MARGIN,
            r * CELL_H + MARGIN,
            (c + 1) * CELL_W - MARGIN,
            (r + 1) * CELL_H - MARGIN,
        ))
        body = cell.crop((int(cell.width * LABEL_RATIO), 0, cell.width, cell.height))
        side = min(body.size)
        left = (body.width - side) // 2
        top = (body.height - side) // 2
        square = body.crop((left, top, left + side, top + side)).resize(
            (SIZE, SIZE), Image.LANCZOS
        )
        square.save(os.path.join(OUT, name + '.jpg'), 'JPEG', quality=85, optimize=True)
        print(name, square.size)


if __name__ == '__main__':
    main()
