"""
验证器械步骤图的最终交付质量（开发/CI 用，需 Pillow）：
- 仅保留约 3x 屏需要的 252x252 WebP 步骤图
- 不含全宽近全黑损坏带
- 内容哈希不重复（重复帧由数据引用与视图层折叠，不落重复文件）
"""
import hashlib
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parent.parent
ACTIONS = ROOT / "assets" / "images" / "actions"
SIZE = 252


def main() -> int:
    files = sorted(ACTIONS.glob("*.webp"))
    errors = []
    if not files:
        errors.append("没有找到任何 WebP 步骤图")

    hashes = Counter()
    for path in files:
        buf = path.read_bytes()
        hashes[hashlib.sha256(buf).hexdigest()] += 1
        with Image.open(path) as image:
            if image.size != (SIZE, SIZE):
                errors.append(f"{path.name}: 期望 {SIZE}x{SIZE}，实际 {image.size}")
            rgb = image.convert("RGB")
            width, height = rgb.size
            dark_rows = 0
            for y in range(height):
                mean = max(ImageStat.Stat(rgb.crop((0, y, width, y + 1))).mean)
                if mean < 25:
                    dark_rows += 1
            if dark_rows >= 10:
                errors.append(f"{path.name}: 检测到 {dark_rows} 行近全黑损坏带")

    duplicates = [count for count in hashes.values() if count > 1]
    if duplicates:
        errors.append(f"存在 {sum(duplicates)} 个内容重复的 WebP 步骤图")

    if errors:
        print("步骤图质量检查失败：")
        for error in errors:
            print(" -", error)
        return 1
    print(f"步骤图质量检查通过：{len(files)} 个 {SIZE}x{SIZE} WebP，无黑带、无重复内容")
    return 0


if __name__ == "__main__":
    sys.exit(main())
