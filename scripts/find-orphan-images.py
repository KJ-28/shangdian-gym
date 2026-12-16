# -*- coding: utf-8 -*-
"""找出 assets/images 中未被代码引用的孤儿图片"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

refs = set()
for root, dirs, files in os.walk('.'):
    if any(s in root for s in ['.git', 'docs', '健身器材', 'assets']):
        continue
    for f in files:
        if f.endswith(('.js', '.wxml', '.wxss', '.json')):
            t = open(os.path.join(root, f), encoding='utf-8', errors='ignore').read()
            for m in re.findall(r'/assets/images/[\w\-/\.]+\.(?:png|jpg|jpeg)', t):
                refs.add(m)

allimgs = set()
for r, _, fs in os.walk('assets/images'):
    for f in fs:
        allimgs.add('/' + os.path.join(r, f).replace(os.sep, '/'))

orphans = sorted(allimgs - refs)
print('被引用:', len(refs), '| 实际文件:', len(allimgs), '| 孤儿:', len(orphans))
tot = 0
for o in orphans:
    sz = os.path.getsize('.' + o)
    tot += sz
    print('%6d KB  %s' % (sz // 1024, o))
print('\n孤儿总计 %.2f MB' % (tot / 1024 / 1024))
