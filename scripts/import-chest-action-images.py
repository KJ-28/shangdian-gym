"""
胸部训练动作示意图导入脚本

图片来源：用户提供的 9 张单张实拍示意图（~/Downloads/微信图片_20261208*_2.jpg），
按用户消息里的附件顺序对应 9 个胸部动作。图片本身白底、主体居中，
脚本只补白成正方形 320x320（不裁切主体），输出到 assets/images/actions/<actionId>.jpg。

用法：python scripts/import-chest-action-images.py
"""
import os
from PIL import Image

DL = os.path.join(os.path.expanduser('~'), 'Downloads')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   'assets', 'images', 'actions')
SIZE = 320

# 严格按用户消息的附件顺序 -> 动作 id
MAP = [
    ('微信图片_20261208155421_160_2.jpg', 'chest-press-machine'),        # 坐姿推胸
    ('微信图片_20261208155422_161_2.jpg', 'bb-bench-press-flat'),        # 杠铃平板卧推
    ('微信图片_20261208155423_163_2.jpg', 'smith-bench-press-flat'),     # 史密斯平板卧推（平躺）
    ('微信图片_20261208155423_162_2.jpg', 'smith-bench-press-incline'),  # 史密斯上斜卧推（斜躺）
    ('微信图片_20261208155424_164_2.jpg', 'pec-deck'),                   # 坐姿夹胸
    ('微信图片_20261208155424_165_2.jpg', 'plate-chest-press'),          # 挂片式坐姿推胸
    ('微信图片_20261208155425_166_2.jpg', 'bb-bench-press-incline'),     # 杠铃上斜卧推
    ('微信图片_20261208155425_167_2.jpg', 'db-bench-press-flat'),        # 平板哑铃卧推
    ('微信图片_20261208155426_168_2.jpg', 'db-bench-press-incline'),     # 上斜哑铃卧推
]


def main():
    os.makedirs(OUT, exist_ok=True)
    missing = [fn for fn, _ in MAP if not os.path.exists(os.path.join(DL, fn))]
    if missing:
        raise SystemExit('缺少源文件：' + ', '.join(missing))

    for fn, action_id in MAP:
        im = Image.open(os.path.join(DL, fn)).convert('RGB')
        im.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS)
        canvas = Image.new('RGB', (SIZE, SIZE), 'white')
        canvas.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
        out = os.path.join(OUT, action_id + '.jpg')
        canvas.save(out, 'JPEG', quality=90, optimize=True)
        print(action_id, '<-', fn, '->', canvas.size)


if __name__ == '__main__':
    main()
