# Removes the baked-in PodAvatars from the Pods backgrounds (they're live, animated components in the app).
# Fills each avatar disk from a horizontally shifted copy of the halftone (grid period ≈33pt) that best matches
# the surrounding ring, then colour-corrects and feathers it in.
import json, sys
import numpy as np
from PIL import Image

R_IN, R_OUT, R_RING = 25, 31, 38
src_files = {1: '9.png', 2: '8.png', 3: '7.png', 4: '6.png'}
avatars = json.loads(sys.argv[1])

for pod, fname in src_files.items():
    img = np.asarray(Image.open(f'exhale-assets/received/{fname}').convert('RGB'), dtype=float)
    H, W, _ = img.shape
    out = img.copy()
    yy, xx = np.mgrid[0:H, 0:W]
    centers = avatars[str(pod)]
    remaining = list(map(tuple, centers))
    def clear(cx, cy, me):
        # source disk must avoid avatars not yet removed (already-cleaned areas are fine to sample)
        return all((cx - ax) ** 2 + (cy - ay) ** 2 > (2 * R_OUT + 4) ** 2 for ax, ay in remaining if (ax, ay) != me) \
            and (cx - me[0]) ** 2 > (2 * R_OUT) ** 2 and R_OUT <= cx <= W - R_OUT
    def clear2(cx, cy, me):
        return all((cx - ax) ** 2 + (cy - ay) ** 2 > (2 * R_OUT + 4) ** 2 for ax, ay in remaining if (ax, ay) != me) \
            and (cx - me[0]) ** 2 + (cy - me[1]) ** 2 > (2 * R_OUT) ** 2
    for (ax, ay) in map(tuple, centers):
        d = np.sqrt((xx - ax) ** 2 + (yy - ay) ** 2)
        ring = (d >= R_OUT) & (d <= R_RING)
        best = None
        for base in (0, 33, -33, 66, -66, 99, -99, 132, -132, 165, -165):
          for dyb in (0, -33, 33, -66, 66):
            for fine in range(-4, 5):
              for fy in (range(-3, 4) if dyb else (0,)):
                dx, dy = base + fine, dyb + fy
                if dx == 0 and dy == 0:
                    continue
                sx, sy = ax + dx, ay + dy
                if not clear2(sx, sy, (ax, ay)) or not (0 <= sx < W and 0 <= sy < H):
                    continue
                ok = ring & (xx + dx >= 0) & (xx + dx < W) & (yy + dy >= 0) & (yy + dy < H)
                diff = out[yy[ok] + dy, xx[ok] + dx] - out[ok]
                # vertical shifts cross the gradient: penalise them slightly
                err = float(((diff - diff.mean(0)) ** 2).mean()) * (1 + 0.15 * (abs(dyb) // 33))
                if best is None or err < best[0]:
                    best = (err, dx, dy, diff.mean(0))
        err, dx, dy, offs = best
        region = d <= R_OUT + 1
        ys, xs = yy[region], xx[region]
        patch = out[np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, W - 1)] - offs
        alpha = np.clip((R_OUT + 1 - d[region]) / (R_OUT + 1 - R_IN), 0, 1)[:, None]
        out[ys, xs] = alpha * patch + (1 - alpha) * out[ys, xs]
        remaining.remove((ax, ay))
        print(f'pod{pod} avatar ({ax},{ay}) ← dx {dx} dy {dy} err {err:.1f}')
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'exhale-assets/received/pods{pod}-clean.png')

# Second pass: small leftover mouth fragments (found by median-filter anomaly scan).
FRAGMENTS = {2: [(101, 478)], 3: [(92, 430), (220, 430), (349, 463)]}
for pod, spots in FRAGMENTS.items():
    p = f'exhale-assets/received/pods{pod}-clean.png'
    img = np.asarray(Image.open(p).convert('RGB'), dtype=float); H, W, _ = img.shape
    out = img.copy(); yy, xx = np.mgrid[0:H, 0:W]
    for (fx, fy) in spots:
        dx = 33 if fx < W / 2 else -33
        d = np.sqrt((xx - fx) ** 2 + (yy - fy) ** 2)
        ring = (d > 9) & (d < 13)
        offs = (img[yy[ring], xx[ring] + dx] - img[ring]).mean(0)
        reg = d <= 10
        a = np.clip((10 - d[reg]) / 4, 0, 1)[:, None]
        out[yy[reg], xx[reg]] = a * (img[yy[reg], xx[reg] + dx] - offs) + (1 - a) * out[yy[reg], xx[reg]]
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(p)
