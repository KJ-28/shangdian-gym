"""
腿部训练动作示意图导入脚本

源图：用户提供的长图（剪贴板 clipboard-2026-12-08T08-48-13-743Z-4936b9d9.png，288x970），
4 格竖排：腿屈伸（伸展顶点）/ 哑铃深蹲（下蹲底部）/ 杠铃深蹲（下蹲底部）/ 硬拉（站起顶点）。
按实测坐标裁出每格人像区（去掉下方文字），补白成正方形 320x320，
输出到 assets/images/actions/<actionId>.jpg。

用法：python scripts/import-leg-action-images.py [源图路径]
"""
import os
import sys
from PIL import Image

DEFAULT_SRC = os.path.join(
    os.path.expanduser('~'), '.workbuddy', 'clipboard-images',
    'clipboard-2026-12-08T08-48-13-743Z-4936b9d9.png'
)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 320

# (动作 id, 人像框) —— 整图绝对坐标，排除下方文字
MAP = [
    ('leg-extension',  (30, 8, 270, 180)),    # 腿屈伸（伸展顶点）
    ('dumbbell-squat', (70, 318, 230, 446)),  # 哑铃深蹲（下蹲底部）
    ('barbell-squat',  (35, 548, 255, 678)),  # 杠铃深蹲（下蹲底部）
    ('deadlift',       (45, 738, 255, 912)),  # 硬拉（站起顶点）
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
