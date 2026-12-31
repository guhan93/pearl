"""Create the lightweight images/videos the website loads.

Originals are left untouched. Run again after replacing any original
(for brochures: run extract_images.py first, then this).
Needs Pillow and ffmpeg.
"""
import glob
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageOps

A = "webapp/assets"


def fresh(src, dst):
    """True when dst is already up to date, so re-runs are quick."""
    return os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)


def webp(src, dst, max_side, quality=80):
    if fresh(src, dst):
        return
    img = ImageOps.exif_transpose(Image.open(src))
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    img.save(dst, "WEBP", quality=quality, method=6)
    print(f"{os.path.getsize(src) // 1024:>6} KB -> {os.path.getsize(dst) // 1024:>4} KB  {dst} {img.size}")


def video(src, dst, width, crf):
    if fresh(src, dst):
        return
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", src, "-an", "-vf", f"scale={width}:-2",
         "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", dst], check=True)
    print(f"{os.path.getsize(src) // 1024:>6} KB -> {os.path.getsize(dst) // 1024:>4} KB  {dst}")


# Order matches the gallery grid on the page
SPACE = ["49", "50", "48 (1)", "49 (1)", "48 (2)", "50 (1)", "49 (2)", "51"]
# Order matches the portfolio slider (the video sits between 2 and 3)
WORK = ["ow_1", "42", "43", "43 (1)", "43 (2)", "46 (1)", "46", "45", "47"]

if __name__ == "__main__":
    jobs = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        for f in glob.glob(f"{A}/img/*/*_page_*.png"):
            jobs.append(pool.submit(webp, f, f[:-4] + ".webp", 1350, 82))

        for i, n in enumerate(SPACE, 1):
            src = f"{A}/our_space/WhatsApp Image 2026-05-23 at 15.05.{n}.jpeg"
            jobs.append(pool.submit(webp, src, f"{A}/our_space/space_{i}.webp", 1600))
            jobs.append(pool.submit(webp, src, f"{A}/our_space/space_{i}_small.webp", 800, 78))

        for i, n in enumerate(WORK, 1):
            src = f"{A}/our_work/{n}.jpeg" if n == "ow_1" else f"{A}/our_work/WhatsApp Image 2026-12-09 at 18.06.{n}.jpeg"
            jobs.append(pool.submit(webp, src, f"{A}/our_work/work_{i}.webp", 1280))

        jobs.append(pool.submit(webp, f"{A}/Founder/WhatsApp Image 2026-05-29 at 18.46.00.jpeg", f"{A}/Founder/founders.webp", 1000, 82))

        jobs.append(pool.submit(video, f"{A}/video/hero.mp4", f"{A}/video/hero_desktop.mp4", 1080, 27))
        jobs.append(pool.submit(video, f"{A}/video/hero.mp4", f"{A}/video/hero_mobile.mp4", 720, 28))
        jobs.append(pool.submit(video, f"{A}/our_work/WhatsApp Video 2026-12-09 at 18.06.44.mp4", f"{A}/our_work/work_video.mp4", 576, 27))
    for job in jobs:
        job.result()  # surface any error

    for src, name in ((f"{A}/video/hero.mp4", f"{A}/video/hero_poster"),
                      (f"{A}/our_work/WhatsApp Video 2026-12-09 at 18.06.44.mp4", f"{A}/our_work/work_video_poster")):
        if fresh(src, name + ".webp"):
            continue
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-frames:v", "1", name + ".png"], check=True)
        webp(name + ".png", name + ".webp", 1280, 70)
        os.remove(name + ".png")
