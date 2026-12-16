"""
多握位高位下拉机 正确动作教学 4 步示意图导入脚本

源图：用户提供的 4 步流程图（剪贴板 clipboard-2026-12-08T09-15-14-584Z-e6dd0eb3.png，1420x527），
横排 4 格：准备姿势 / 动作开始 / 动作执行 / 动作还原。
按实测坐标裁出每格器械+人像区（避开红色箭头与底部说明文字），
补白成正方形 360x360 PNG，输出到 assets/images/actions/lat-pulldown-{1..4}.png。

用法：python scripts/import-lat-pulldown-steps.py [源图路径]
"""
import os
import sys
from PIL import Image

DEFAULT_SRC = os.path.join(
    os.path.expanduser('~'), '.workbuddy', 'clipboard-images',
    'clipboard-2026-12-08T09-15-14-584Z-e6dd0eb3.png'
)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 360

# 4 格的 x 范围（整图绝对坐标，避开格间红色箭头）；y 范围避开顶部标题与底部文字
XS = [(30, 330), (420, 690), (760, 1030), (1120, 1385)]
Y0, Y1 = 108, 372


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SRC
    if not os.path.exists(src):
        raise SystemExit('缺少源图：' + src)
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(src).convert('RGB')

    for i, (x0, x1) in enumerate(XS, 1):
        fig = im.crop((x0, Y0, x1, Y1))
        fig.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS)
        canvas = Image.new('RGB', (SIZE, SIZE), 'white')
        canvas.paste(fig, ((SIZE - fig.width) // 2, (SIZE - fig.height) // 2))
        out = os.path.join(OUT, 'lat-pulldown-%d.png' % i)
        canvas.save(out, 'PNG', optimize=True)
        print(i, fig.size, '->', out)


if __name__ == '__main__':
    main()
