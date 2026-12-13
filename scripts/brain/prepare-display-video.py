"""Prepare the owner's esp32-displaymodule-video.mp4 for the circular LCD.

The supplied clip is a full-frame recording of a child dancing (854x480,
19s), not a recording of the physical display. Pipeline mirrors
prepare-cat.py: extract frames, track the dancer (blue-shirt centroid,
temporally smoothed), crop a square window on the tracked centre, resize
to 256x256, apply a circular mask on black, find the best-matching loop
segment, blend the seam, and encode WebM/MP4 + poster over the existing
cat-loop assets so the story integration is unchanged.

Watermark note: the source carries a VLIPSY bug in the bottom-left corner;
it falls outside the inscribed circular mask for every crop position used
and is therefore not visible in the output. Rights for the source clip
remain unresolved (same caveat as the previous cat clip) - do not publish
publicly until reuse permission is established.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageStat
import subprocess, json, tempfile

source = Path('gallary/esp32-displaymodule-video.mp4')
out = Path('public/prototype/brain/esp'); out.mkdir(parents=True, exist_ok=True)
meta_dir = Path('assets/brain/display-video'); meta_dir.mkdir(parents=True, exist_ok=True)
FPS = 24
CROP = 480  # square window in source pixels (frame height is 480)

with tempfile.TemporaryDirectory(prefix='display-lcd-') as work:
    d = Path(work)
    subprocess.run(['ffmpeg', '-y', '-i', str(source), '-vf', f'fps={FPS}', '-an',
                    str(d / 'source-%03d.png'), '-loglevel', 'error'], check=True)
    files = sorted(d.glob('source-*.png'))
    # --- Track the dancer at quarter resolution (blue-shirt centroid) ---
    centres = []
    for file in files:
        im = Image.open(file).convert('RGB').resize((214, 120))
        px = im.load()
        sx = sy = n = 0
        for y in range(120):
            for x in range(214):
                r, g, b = px[x, y]
                if b > 60 and b > r * 1.12 and b >= g and r < 150:
                    sx += x; sy += y; n += 1
        if n >= 40:
            centres.append((sx / n * (854 / 214), sy / n * (480 / 120)))
        else:
            centres.append(centres[-1] if centres else (427, 240))
    # --- Smooth the track (1s moving average) and clamp the crop window ---
    smoothed = []
    for i in range(len(centres)):
        lo, hi = max(0, i - 12), min(len(centres), i + 13)
        xs = sorted(c[0] for c in centres[lo:hi]); ys = sorted(c[1] for c in centres[lo:hi])
        smoothed.append((xs[len(xs) // 2], ys[len(ys) // 2]))
    frames = []
    for file, (cx, cy) in zip(files, smoothed):
        im = Image.open(file).convert('RGB')
        x0 = int(max(0, min(854 - CROP, cx - CROP / 2)))
        y0 = int(max(0, min(480 - CROP, cy - CROP / 2)))
        crop = im.crop((x0, y0, x0 + CROP, y0 + CROP)).resize((256, 256), Image.Resampling.LANCZOS)
        mask = Image.new('L', (256, 256), 0); ImageDraw.Draw(mask).ellipse((0, 0, 255, 255), fill=255)
        canvas = Image.new('RGB', (256, 256), (0, 0, 0)); canvas.paste(crop, (0, 0), mask)
        frames.append(canvas)
    # --- Find the best loop segment (frame-difference matching, centre region) ---
    best = None
    for i in range(0, len(frames) - 40):
        for j in range(i + 36, min(i + 97, len(frames))):
            diff = ImageChops.difference(frames[i].crop((65, 40, 205, 211)), frames[j].crop((65, 40, 205, 211)))
            score = sum(ImageStat.Stat(diff).mean)
            if best is None or score < best[0]:
                best = (score, i, j)
    score, start, end = best
    loop = frames[start:end]
    for i in range(3):
        loop[-3 + i] = Image.blend(loop[-3 + i], loop[0], (i + 1) / 3)
    for i, im in enumerate(loop):
        im.save(d / f'loop-{i:03d}.png')
    loop[0].save(out / 'cat-poster.webp', quality=94)
    subprocess.run(['ffmpeg', '-y', '-framerate', '24', '-i', str(d / 'loop-%03d.png'), '-an',
                    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-pix_fmt', 'yuv420p',
                    '-map_metadata', '-1', str(out / 'cat-loop.webm'), '-loglevel', 'error'], check=True)
    subprocess.run(['ffmpeg', '-y', '-framerate', '24', '-i', str(d / 'loop-%03d.png'), '-an',
                    '-c:v', 'libopenh264', '-b:v', '300k', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', '-map_metadata', '-1', str(out / 'cat-loop.mp4'), '-loglevel', 'error'], check=True)
    meta = {'source': str(source), 'fps': FPS, 'size': [256, 256],
            'frames_extracted': len(frames), 'loop_frames': len(loop),
            'selected_frames': [start, end], 'duration_seconds': len(loop) / FPS,
            'matching_score': score, 'crop_size': CROP,
            'method': 'Blue-shirt centroid tracking (quarter-res, median smoothed), square crop, circular mask on black, best-match loop segment, three-frame seam blend. Audio removed. Previous cat extraction kept separately in assets/brain/cat/.',
            'rights': 'Source clip rights unresolved (VLIPSY watermark excluded by circular mask). Do not publish publicly until reuse permission is established.'}
    (meta_dir / 'extraction.json').write_text(json.dumps(meta, indent=2))
    for n in [0, len(loop) // 3, 2 * len(loop) // 3]:
        loop[n].save(meta_dir / f'frame-{n}.png')
    print(json.dumps({k: meta[k] for k in ['fps', 'loop_frames', 'selected_frames', 'duration_seconds', 'matching_score']}))
