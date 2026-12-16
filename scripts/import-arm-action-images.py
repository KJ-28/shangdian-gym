"""
手臂训练动作示意图导入脚本

源图：用户提供的长图（剪贴板 clipboard-2026-12-08T08-30-21-856Z-5a472d78.png，205x979），
3 格竖排：弯举（哑铃弯举）/ 站姿下压（绳索下压）/ 直臂前伸下压（直臂下压）。
按实测坐标裁出每格人像区（去掉底部「起始」文字），补白成正方形 320x320，
输出到 assets/images/actions/<actionId>.jpg。

用法：python scripts/import-arm-action-images.py [源图路径]
"""
import os
import sys
from PIL import Image

DEFAULT_SRC = os.path.join(
    os.path.expanduser('~'), '.workbuddy', 'clipboard-images',
    'clipboard-2026-12-08T08-30-21-856Z-5a472d78.png'
)
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 320

# (动作 id, 人像框) —— 整图绝对坐标，排除底部「起始」文字
MAP = [
    ('dumbbell-curl',        (10, 18, 195, 272)),   # 弯举（起始）
    ('triceps-pushdown',     (25, 340, 195, 590)),  # 绳索下压（起始）
    ('straight-arm-pushdown',(5, 665, 200, 915)),   # 直臂下压（起始）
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
