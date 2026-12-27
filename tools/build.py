#!/usr/bin/env python3
"""Ghép các file trong src/ thành index.html (chạy: python3 tools/build.py ở thư mục gốc repo)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = lambda f: open(os.path.join(ROOT, 'src', f), encoding='utf-8').read()
PARTS = ['b35img.js', 'banners.js', 'logo.js', 'fx.js', 'nature.js', 'stone.js', 'cars.js', 'moto.js', 'icd.js', 'office.js', 'port.js','jcb.js', 'damgo.js', 'stoneyard.js', 'sw.js',
         'wharf.js', 'fuel.js', 'ttkt.js', 'maitin.js', 'shops.js', 'gatelot.js', 'dacinco.js', 'vissai.js','trsac.js', 'chiptruck.js', 'traffic.js', 'ranger.js', 'camry.js','walkers.js','crew.js','visitors.js','tet2027.js', 'motoglb.js', 't3d-main.js']
app = S('t3d-head.html') + '\n<script src="js/three.min.js"></script>\n<script src="js/GLTFLoader.js"></script>\n<script>\n' + S('mapimg.js') + '\n' + S('world.js') + '\n' + '\n'.join(S(p) for p in PARTS) + '</script>\n'
app = re.sub(r'<title>.*?</title>\n?', '', app, count=1)
s = app.index('<script')
html = S('site-head.html') + app[:s] + '</head>\n<body>\n' + app[s:] + '</body></html>\n'
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html:', len(html), 'bytes')
