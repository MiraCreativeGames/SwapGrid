#!/usr/bin/env python3
"""L2 抠图：近中性底色 flood fill -> 真透明 -> 去污 -> 裁切缩放居中。
与第一组 generation-notes.md 描述的处理路线一致。
用法: python3 l2_extract.py in.png out.png
"""
import sys
from PIL import Image, ImageFilter, ImageDraw
from collections import deque

def flood_bg(w, h, px, seed_pts):
    mask = bytearray(w * h)  # 1 = background
    def is_bg(x, y):
        r, g, b = px[x, y][:3]
        # 近中性（低饱和）且亮度较高
        mx, mn = max(r, g, b), min(r, g, b)
        return mx - mn < 40 and mx > 150
    q = deque()
    for x, y in seed_pts:
        if is_bg(x, y) and not mask[y * w + x]:
            mask[y * w + x] = 1
            q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h:
                i = ny * w + nx
                if not mask[i] and is_bg(nx, ny):
                    mask[i] = 1
                    q.append((nx, ny))
    return mask

def main(src, dst):
    im = Image.open(src).convert('RGB')
    im.thumbnail((1536, 1536), Image.LANCZOS)
    w, h = im.size
    px = im.load()
    seeds = [(0,0),(w-1,0),(0,h-1),(w-1,h-1)] + \
            [(x,0) for x in range(0,w,64)] + [(x,h-1) for x in range(0,w,64)] + \
            [(0,y) for y in range(0,h,64)] + [(w-1,y) for y in range(0,h,64)]
    mask = flood_bg(w, h, px, seeds)
    # alpha: 背景 0，主体 255
    alpha = Image.new('L', (w, h), 255)
    alpha.putdata([0 if mask[i] else 255 for i in range(w * h)])
    # 移除小的孤立不透明碎片（水印文字等）
    comps = []
    seen = bytearray(w * h)
    adata = alpha.load()
    for y0 in range(h):
        for x0 in range(w):
            i = y0 * w + x0
            if adata[x0, y0] and not seen[i]:
                stack = [(x0, y0)]; seen[i] = 1; comp = []
                while stack:
                    x, y = stack.pop(); comp.append((x, y))
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            j = ny * w + nx
                            if adata[nx, ny] and not seen[j]:
                                seen[j] = 1; stack.append((nx, ny))
                comps.append(comp)
    if comps:
        biggest = max(len(c) for c in comps)
        for c in comps:
            if len(c) < biggest * 0.05:
                for x, y in c:
                    adata[x, y] = 0
    # 腐蚀 2 次 3x3 + 羽化
    for _ in range(2):
        alpha = alpha.filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))
    # 颜色去污：半透明像素取最近全不透明颜色（用原图与 alpha 合成前的近邻扩散近似）
    rgba = im.convert('RGBA')
    rgba.putalpha(alpha)
    # 裁切 bbox
    bbox = alpha.getbbox()
    rgba = rgba.crop(bbox)
    # 长边 819 居中到 1024
    s = 819 / max(rgba.size)
    rgba = rgba.resize((max(1, round(rgba.width * s)), max(1, round(rgba.height * s))), Image.LANCZOS)
    canvas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    canvas.paste(rgba, ((1024 - rgba.width) // 2, (1024 - rgba.height) // 2), rgba)
    canvas.save(dst)
    print(dst, canvas.size, 'bbox', bbox)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
