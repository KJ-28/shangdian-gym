"""
Build the README showcase assets from real WeChat DevTools captures.

Usage:
    python scripts/build-readme-assets.py <capture-dir>

<capture-dir> holds the full-window simulator captures used for the first
public release (home.jpg, detail-top.jpg, ...). Raw captures live outside
the repository; this script crops the simulator area, masks the rounded
corners, and writes the committed assets under docs/screenshots/.
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "screenshots"

# Simulator screen bounds in the 1610 x 1006 DevTools window capture.
CAPTURE_SIZE = (1610, 1006)
SCREEN_BOX = (1229, 105, 1567, 842)
TARGET_WIDTH = 362
BACKGROUND = (243, 241, 235)

SCREENS = {
    "equipment-home": "home.jpg",
    "equipment-detail": "detail-top.jpg",
    "action-steps": "detail-steps-2.jpg",
    "muscle-training": "muscle-actions.jpg",
    "fat-loss": "fatloss-expanded.jpg",
    "favorites": "favorites.jpg",
}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(Path("C:/Windows/Fonts") / name), size)


def rounded_mask(width: int, height: int, radius: int) -> Image.Image:
    scale = 4
    mask = Image.new("L", (width * scale, height * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, width * scale - 1, height * scale - 1),
        radius=radius * scale,
        fill=255,
    )
    return mask.resize((width, height), Image.Resampling.LANCZOS)


def load_screen(raw_dir: Path, filename: str) -> Image.Image:
    image = Image.open(raw_dir / filename).convert("RGB")
    if image.size != CAPTURE_SIZE:
        raise ValueError(f"{filename}: expected {CAPTURE_SIZE[0]}x{CAPTURE_SIZE[1]} capture, got {image.size}")
    cropped = image.crop(SCREEN_BOX)
    target_height = round(cropped.height * TARGET_WIDTH / cropped.width)
    cropped = cropped.resize((TARGET_WIDTH, target_height), Image.Resampling.LANCZOS).convert("RGBA")
    cropped.putalpha(rounded_mask(TARGET_WIDTH, target_height, 26))
    return cropped


def drop_shadow(size: tuple[int, int], box: tuple[int, int, int, int], radius: int) -> Image.Image:
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle(box, radius=radius, fill=(17, 17, 17, 46))
    return layer.filter(ImageFilter.GaussianBlur(15))


def build_card(screen: Image.Image) -> Image.Image:
    width = screen.width + 44
    height = screen.height + 40
    card = Image.new("RGBA", (width, height), BACKGROUND + (255,))
    shadow = drop_shadow((width, height), (23, 25, 23 + screen.width - 1, 25 + screen.height - 1), 26)
    card.alpha_composite(shadow, (0, 8))
    card.alpha_composite(screen, (22, 20))
    return card.convert("RGB")


def tracked_text(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, face, fill, tracking: int) -> None:
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=face, fill=fill)
        x += int(draw.textlength(char, font=face) + tracking)


def build_hero(screens: dict[str, Image.Image]) -> Image.Image:
    width, height = 1440, 720
    canvas = Image.new("RGBA", (width, height), BACKGROUND + (255,))
    draw = ImageDraw.Draw(canvas)

    # Quiet dot grid behind the phone stack.
    for gy in range(42, 700, 28):
        for gx in range(704, 1430, 28):
            draw.ellipse((gx - 1, gy - 1, gx + 1, gy + 1), fill=(221, 218, 208, 255))

    ink = (17, 17, 17)
    muted = (102, 100, 93)
    tracked_text(draw, (72, 60), "SHANGDIAN GYM  /  CAMPUS FITNESS", font("segoeuib.ttf", 18), (68, 67, 62), 3)

    title_font = font("msyhbd.ttc", 118)
    draw.text((66, 104), "上电GYM", font=title_font, fill=ink)

    draw.rectangle((72, 268, 132, 274), fill=ink)
    draw.text((72, 296), "TRAIN SMART. TRAIN RIGHT.", font=font("segoeuib.ttf", 32), fill=ink)

    body = font("msyh.ttc", 27)
    draw.text((72, 358), "面向上海电力大学学生的校园健身图文教学小程序。", font=body, fill=(62, 61, 57))
    draw.text((72, 402), "从认识器械，到学会动作，让每一次训练更有底气。", font=body, fill=(62, 61, 57))

    # Verified at the time of the release; tests keep README counts in sync.
    stats = [("24", "台校园器械"), ("30", "个增肌动作"), ("96", "条动作教学步骤")]
    x = 72
    for value, label in stats:
        draw.text((x, 536), value, font=font("segoeuib.ttf", 52), fill=ink)
        draw.text((x, 609), label, font=font("msyh.ttc", 20), fill=muted)
        x += 180
    draw.line((72, 671, 588, 671), fill=(206, 203, 193), width=2)
    draw.text((72, 682), "微信原生小程序  ·  开发者工具模拟器真实截图", font=font("msyh.ttc", 17), fill=(124, 121, 113))

    # Phone stack: actual simulator screens, same ratio, gently staggered.
    placements = [
        ("equipment-home", 708, 114, 246),
        ("equipment-detail", 939, 72, 246),
        ("muscle-training", 1170, 126, 246),
    ]
    for name, px, py, target_width in placements:
        source = screens[name]
        target_height = round(source.height * target_width / source.width)
        phone = source.resize((target_width, target_height), Image.Resampling.LANCZOS)
        shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        shadow_pad = Image.new("L", (target_width + 36, target_height + 36), 0)
        ImageDraw.Draw(shadow_pad).rounded_rectangle(
            (18, 18, 18 + target_width, 18 + target_height), radius=17, fill=92
        )
        shadow.paste((17, 17, 17, 92), (px - 18, py - 8), shadow_pad)
        shadow = shadow.filter(ImageFilter.GaussianBlur(12))
        canvas.alpha_composite(shadow)
        canvas.alpha_composite(phone, (px, py))

    return canvas.convert("RGB")


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__.strip())
        return 2
    raw_dir = Path(sys.argv[1]).resolve()
    OUT.mkdir(parents=True, exist_ok=True)

    screens = {name: load_screen(raw_dir, filename) for name, filename in SCREENS.items()}
    for name, screen in screens.items():
        build_card(screen).save(OUT / f"{name}.png", optimize=True)
    build_hero(screens).save(OUT / "hero.png", optimize=True)
    print(f"wrote {len(SCREENS)} screenshots + hero to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
