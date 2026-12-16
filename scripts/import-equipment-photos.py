"""
器械图片导入脚本（唯一来源：产品渲染拼图 + 坐姿划船机单图）
用法：python scripts/import-equipment-photos.py

输入：
  健身器材/8e8b571e-0a33-4be8-ba57-9fea36ef509a.png  （4x5 拼图，20 格）
  <下载目录>/黑红色盘片式坐姿划船机.png              （坐姿划船机单图）
输出：
  assets/images/equipments/photo-01.jpg ... photo-20.jpg （方形，白底）
  assets/images/equipments/seated-row.jpg
"""
import os
import shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLLAGE = os.path.join(ROOT, '健身器材', '8e8b571e-0a33-4be8-ba57-9fea36ef509a.png')
ROW_IMG = os.path.join(os.path.expanduser('~'), 'Downloads', '黑红色盘片式坐姿划船机.png')
OUT = os.path.join(ROOT, 'assets', 'images', 'equipments')

# 拼图分隔线（检测所得），切出 4 列 x 5 行
COLS = [(0, 277), (282, 558), (564, 839), (845, 1122)]
ROWS = [(0, 277), (282, 558), (561, 835), (841, 1114), (1120, 1402)]

# 编号 -> 器械 id（便于核对与后续替换）
CELL_MAP = {
    1: 'rower',            # 划船机
    2: 'spin-bike',        # 动感单车
    3: 'chest-press-pad',  # 坐姿推胸机（红垫）
    4: 'press-plate-a',    # 挂片式推胸/推肩
    5: 'leg-extension',    # 坐姿腿屈伸机
    6: 'treadmill',        # 跑步机
    7: 'chest-press',      # 坐姿推胸机
    8: 'ab-crunch',        # 卷腹机
    # 9 号格已被用户指定的多握位高位下拉机产品图替换（见 lat-pulldown.jpg），不再从此拼图导入
    10: 'incline-bench',   # 上斜卧推架
    11: 'bench-press-rack',# 平板卧推架
    12: 'chest-press-plate', # 挂片式坐姿推胸机
    14: 'assisted-pullup', # 辅助引体/直臂下压机
    15: 'power-rack',      # 深蹲架
    16: 'pull-up-dip-tower', # 引体向上/双杠架
    17: 'adjustable-bench',# 卷腹训练凳（仰卧起坐板）
    18: 'chest-press-2',   # 坐姿推胸机（另一型号）
    19: 'seated-row-grid', # 坐姿划船机（拼图视角）
    20: 'smith-machine',   # 史密斯机
}


def save_square(im, path, size=400):
    im = im.convert('RGB')
    im.thumbnail((size - 16, size - 16))
    canvas = Image.new('RGB', (size, size), 'white')
    canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
    canvas.save(path, 'JPEG', quality=85, optimize=True)


def main():
    if not os.path.exists(COLLAGE):
        raise SystemExit('缺少拼图：' + COLLAGE)
    os.makedirs(OUT, exist_ok=True)

    src = Image.open(COLLAGE).convert('RGB')
    n = 0
    for r, (y0, y1) in enumerate(ROWS):
        for c, (x0, x1) in enumerate(COLS):
            n += 1
            cell = src.crop((x0, y0, x1, y1))
            label = CELL_MAP.get(n, 'cell-%02d' % n)
            save_square(cell, os.path.join(OUT, 'photo-%02d.jpg' % n))
            # 同时输出按器械 id 命名的文件，便于直观核对
            save_square(cell, os.path.join(OUT, label + '.jpg'))
    print('collage cells:', n)

    if os.path.exists(ROW_IMG):
        save_square(Image.open(ROW_IMG), os.path.join(OUT, 'seated-row.jpg'))
        print('seated-row imported')
    else:
        print('WARN: 缺少坐姿划船机单图：' + ROW_IMG)


if __name__ == '__main__':
    main()
