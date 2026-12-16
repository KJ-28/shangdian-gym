"""
背部训练动作示意图导入脚本

源图：用户提供的长图（剪贴板 clipboard-2026-12-08T08-10-09-190Z-c3e74806.png，268x995），
4 格竖排：高位下拉 / 坐姿划船 / 单臂哑铃划船 / 引体向上。
按实测坐标裁出每格人像区（去掉红箭头与底部文字），补白成正方形 320x320，
输出到 assets/images/actions/<actionId>.jpg。

用法：python scripts/import-back-action-images.py [源图路径]
"""
import os
import sys
from PIL import Image

DEFAULT_SRC = os.path.join(
    os.path.expanduser('~'), '.workbuddy', 'clipboard-images',
    'clipboard-2026-12-08T08-10-09-190Z-c3e74806.png'
)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 320

# (动作 id, 人像框) —— 整图绝对坐标，排除左侧红箭头与底部「收缩（…）」文字
MAP = [
    ('lat-pulldown',  (75, 45, 245, 225)),   # 高位下拉
    ('seated-row',    (70, 290, 255, 470)),  # 坐姿划船
    ('dumbbell-row',  (60, 548, 260, 700)),  # 单臂哑铃划船
    ('pull-up',       (60, 798, 260, 950)),  # 引体向上
]


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SRC
    if not os.path.exists(src):
        raise SystemExit('缺少源图：' + src)
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(src).convert('RGB')

    for action_id, box in MAP:
        fig = im.crop(box)
        fig.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS)
        canvas = Image.new('RGB', (SIZE, SIZE), 'white')
        canvas.paste(fig, ((SIZE - fig.width) // 2, (SIZE - fig.height) // 2))
        out = os.path.join(OUT, action_id + '.jpg')
        canvas.save(out, 'JPEG', quality=90, optimize=True)
        print(action_id, box, '->', out)


if __name__ == '__main__':
    main()
