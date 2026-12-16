"""
器械肌肉训练图谱导入脚本

映射 JSON 里的每个格子用整图【绝对坐标】给出 box：[x0, y0, x1, y1]，
只框住人体示意区（排除标题文字、黑标题条与底部图例）。
脚本裁出该框，四周留白补成正方形（只补白，不裁切主体），输出 420x420 JPEG。

用法：python scripts/import-muscle-maps.py <源图> <映射.json> [输出目录]
"""
import json
import os
import sys
from PIL import Image

SIZE = 420
PAD = 8


def main():
    if len(sys.argv) < 3:
        raise SystemExit('用法：python scripts/import-muscle-maps.py <源图> <映射.json> [输出目录]')
    src, mapping_path = sys.argv[1], sys.argv[2]
    out = sys.argv[3] if len(sys.argv) > 3 else 'assets/images/equipment-muscles'
    os.makedirs(out, exist_ok=True)

    mapping = json.load(open(mapping_path, encoding='utf-8'))
    im = Image.open(src).convert('RGB')

    for item in mapping['cells']:
        eq_id, box = item['id'], item['box']
        fig = im.crop(tuple(box))
        side = max(fig.size) + PAD * 2
        canvas = Image.new('RGB', (side, side), 'white')
        canvas.paste(fig, ((side - fig.width) // 2, (side - fig.height) // 2))
        canvas = canvas.resize((SIZE, SIZE), Image.LANCZOS)
        canvas.save(os.path.join(out, eq_id + '.jpg'), 'JPEG', quality=88, optimize=True)
        print(eq_id, fig.size, '->', (SIZE, SIZE))


if __name__ == '__main__':
    main()
