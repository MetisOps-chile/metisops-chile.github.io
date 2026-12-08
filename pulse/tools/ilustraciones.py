#!/usr/bin/env python3
"""Genera las ilustraciones editoriales de MetisOps Pulse (estilo grabado, SVG) para las noticias.
Dibujos originales de MetisOps: tinta #2A2926 sobre papel, tramas de líneas y puntos, un acento terracota.
Uso: python3 pulse/tools/ilustraciones.py  -> pulse/img/temas/<tema>.svg"""
import os, math, random
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'img', 'temas')
INK, PAPER, TERRA, MID = '#2A2926', '#EDE5D6', '#A04832', '#8E8A82'
W, H = 480, 300

DEFS = f'''<defs>
<pattern id="h45" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="{INK}" stroke-width="1.1"/></pattern>
<pattern id="h45d" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3.2" stroke="{INK}" stroke-width="1.2"/></pattern>
<pattern id="h135" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="{INK}" stroke-width=".9"/></pattern>
<pattern id="cross" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5M0 0H5" stroke="{INK}" stroke-width=".9"/></pattern>
<pattern id="hh" width="6" height="4" patternUnits="userSpaceOnUse"><line x1="0" y1="2" x2="6" y2="2" stroke="{INK}" stroke-width=".7"/></pattern>
<pattern id="hhl" width="6" height="6" patternUnits="userSpaceOnUse"><line x1="0" y1="3" x2="6" y2="3" stroke="{INK}" stroke-width=".45" opacity=".7"/></pattern>
<pattern id="vv" width="4" height="6" patternUnits="userSpaceOnUse"><line x1="2" y1="0" x2="2" y2="6" stroke="{INK}" stroke-width=".9"/></pattern>
<pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="{INK}"/></pattern>
<pattern id="dotsl" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".7" fill="{INK}" opacity=".8"/></pattern>
<pattern id="th45" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="{TERRA}" stroke-width="1.3"/></pattern>
<pattern id="tdots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.05" fill="{TERRA}"/></pattern>
</defs>'''
S = f'stroke="{INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"'

def frame(body, sky=True):
    bg = f'<rect width="{W}" height="{H}" fill="{PAPER}"/>'
    sk = f'<rect width="{W}" height="{H*0.62:.0f}" fill="url(#hhl)" opacity=".55"/>' if sky else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img">{DEFS}{bg}{sk}{body}</svg>'

def ground(y=238):
    return f'<rect x="0" y="{y}" width="{W}" height="{H-y}" fill="url(#h45)" opacity=".55"/><line x1="0" y1="{y}" x2="{W}" y2="{y}" {S}/>'

def petroleo():
    b = ground()
    b += f'<path d="M300 238 L330 120 L360 238" fill="none" {S}/><path d="M310 200 H350 M318 170 H342" {S}/>'
    b += f'<g transform="rotate(-9 330 118)"><rect x="210" y="110" width="210" height="14" fill="url(#h45d)" {S}/>'
    b += f'<path d="M420 104 q22 4 24 22 l-4 60 l-10 0 l2-56 q-2-10 -14-12 z" fill="url(#cross)" {S}/>'
    b += f'<rect x="196" y="98" width="30" height="38" fill="{INK}"/></g>'
    b += f'<line x1="436" y1="190" x2="436" y2="238" {S}/><circle cx="330" cy="118" r="6" fill="{PAPER}" {S}/>'
    b += f'<rect x="180" y="208" width="70" height="30" fill="url(#h135)" {S}/><line x1="196" y1="208" x2="208" y2="150" {S}/>'
    b += f'<g><rect x="60" y="160" width="62" height="78" rx="4" fill="url(#h45)" {S}/><rect x="60" y="178" width="62" height="9" fill="{TERRA}"/><rect x="60" y="212" width="62" height="9" fill="{TERRA}"/><ellipse cx="91" cy="160" rx="31" ry="6" fill="{PAPER}" {S}/></g>'
    b += f'<rect x="128" y="186" width="44" height="52" rx="3" fill="url(#dots)" {S}/><ellipse cx="150" cy="186" rx="22" ry="4.5" fill="{PAPER}" {S}/>'
    return frame(b)

def cobre():
    b = ground(246)
    for i, (x, y) in enumerate([(70, 190), (150, 190), (230, 190), (310, 190), (110, 140), (190, 140), (270, 140), (150, 90), (230, 90)]):
        fill = 'url(#th45)' if i % 2 == 0 else 'url(#tdots)'
        b += f'<path d="M{x} {y+50} L{x+16} {y} H{x+84} L{x+100} {y+50} Z" fill="{fill}" stroke="{TERRA}" stroke-width="1.6" stroke-linejoin="round"/>'
        b += f'<path d="M{x+16} {y} L{x+24} {y-8} H{x+92} L{x+84} {y}" fill="{PAPER}" stroke="{TERRA}" stroke-width="1.4"/>'
    b += f'<line x1="40" y1="240" x2="440" y2="240" {S}/>'
    b += f'<g transform="translate(372 70)"><rect x="0" y="0" width="70" height="140" fill="url(#h45)" {S}/><path d="M0 0 L12 -10 H82 L70 0 M70 0 L82 -10 V130 L70 140" fill="{PAPER}" {S}/><line x1="12" y1="20" x2="58" y2="20" {S}/></g>'
    return frame(b)

def oro():
    b = ground(250)
    rows = [(4, 214), (3, 178), (2, 142), (1, 106)]
    for n, y in rows:
        x0 = 240 - n * 50
        for i in range(n):
            x = x0 + i * 100
            fill = 'url(#dots)' if (i + n) % 2 else 'url(#h45)'
            b += f'<path d="M{x+8} {y} H{x+92} L{x+100} {y+34} H{x} Z" fill="{fill}" {S}/><path d="M{x+8} {y} L{x+16} {y-8} H{x+84} L{x+92} {y}" fill="{PAPER}" {S}/>'
    b += f'<path d="M190 106 L198 98 H282 L290 106 Z" fill="{TERRA}"/>'
    b += f'<circle cx="400" cy="70" r="26" fill="none" stroke="{TERRA}" stroke-width="1.6"/>' + ''.join(f'<line x1="{400+34*math.cos(a):.1f}" y1="{70+34*math.sin(a):.1f}" x2="{400+44*math.cos(a):.1f}" y2="{70+44*math.sin(a):.1f}" stroke="{TERRA}" stroke-width="1.4"/>' for a in [k*math.pi/6 for k in range(12)])
    return frame(b)

def puertos():
    b = f'<rect x="0" y="210" width="{W}" height="90" fill="url(#hh)"/><line x1="0" y1="210" x2="{W}" y2="210" {S}/>'
    b += f'<path d="M40 182 H400 L380 226 H70 Z" fill="url(#h45d)" {S}/><path d="M330 182 V140 H372 V182" fill="url(#cross)" {S}/><rect x="348" y="122" width="10" height="18" fill="{INK}"/>'
    colors = ['url(#vv)', 'url(#h45)', 'url(#dots)']
    for r in range(3):
        for c in range(7):
            x, y = 70 + c * 36, 160 - r * 22
            f = TERRA if (r, c) in [(0, 2), (1, 5), (2, 1)] else colors[(r + c) % 3]
            b += f'<rect x="{x}" y="{y}" width="34" height="20" fill="{f}" {S}/>'
    b += f'<path d="M420 210 V40 M460 210 V40 M410 52 H470 M420 40 H330 M440 52 V80" {S} fill="none"/><path d="M420 40 L340 40 L420 70" fill="none" {S}/><rect x="428" y="80" width="24" height="12" fill="{TERRA}"/>'
    for i in range(8):
        b += f'<line x1="420" y1="{60+i*18}" x2="460" y2="{72+i*18}" stroke="{INK}" stroke-width="1"/>'
    return frame(b)

def mineria():
    b = f'<path d="M0 238 L90 120 L150 170 L230 70 L320 180 L380 130 L480 220 V238 Z" fill="url(#h45)" {S}/>'
    b += f'<path d="M230 70 L260 110 L245 108 L230 125 L212 104 L200 110 Z" fill="{PAPER}" {S}/>'
    b += ground()
    b += f'<path d="M330 238 L352 96 H392 L414 238" fill="none" {S}/>'
    for i in range(7):
        y = 110 + i * 18
        b += f'<path d="M{352-i*3.1:.1f} {y} L{414-(7-i)*3.1+3:.1f} {y+18}" stroke="{INK}" stroke-width="1"/>'
    b += f'<circle cx="372" cy="96" r="18" fill="{PAPER}" stroke="{TERRA}" stroke-width="2"/><circle cx="372" cy="96" r="4" fill="{TERRA}"/>'
    b += f'<rect x="30" y="200" width="70" height="38" fill="url(#cross)" {S}/><path d="M30 200 L65 182 L100 200" fill="{PAPER}" {S}/>'
    return frame(b)

def economia():
    b = ground(244)
    b += f'<path d="M110 92 L240 40 L370 92 Z" fill="url(#h45)" {S}/><rect x="110" y="92" width="260" height="14" fill="{PAPER}" {S}/>'
    for i in range(6):
        x = 126 + i * 44
        b += f'<rect x="{x}" y="112" width="18" height="104" fill="url(#vv)" {S}/>'
    b += f'<rect x="100" y="216" width="280" height="12" fill="{PAPER}" {S}/><rect x="88" y="228" width="304" height="16" fill="url(#h135)" {S}/>'
    b += f'<circle cx="240" cy="74" r="9" fill="{TERRA}"/>'
    b += f'<path d="M400 230 V170 H420 V230 M428 230 V140 H448 V230 M456 230 V110 H472 V230" fill="url(#dots)" {S}/>'
    b += f'<path d="M20 230 V190 H40 V230 M48 230 V176 H68 V230" fill="url(#dots)" {S}/>'
    return frame(b)

def dolar():
    b = ground(250)
    for k, (cx, n) in enumerate([(130, 7), (220, 10), (310, 5)]):
        for i in range(n):
            y = 240 - i * 11
            b += f'<path d="M{cx-38} {y} v-8 a38 9 0 0 0 76 0 v8 a38 9 0 0 1 -76 0 z" fill="url(#h45)" {S}/>'
        b += f'<ellipse cx="{cx}" cy="{240-n*11+3}" rx="38" ry="9" fill="{PAPER}" {S}/>'
    b += f'<circle cx="390" cy="110" r="52" fill="{PAPER}" stroke="{TERRA}" stroke-width="2.2"/><circle cx="390" cy="110" r="42" fill="url(#tdots)" opacity=".35"/>'
    b += f'<text x="390" y="132" text-anchor="middle" font-family="Georgia,serif" font-size="64" font-style="italic" font-weight="700" fill="{TERRA}">$</text>'
    return frame(b)

def mercados():
    b = f'<rect x="40" y="36" width="400" height="214" fill="{PAPER}" {S}/>'
    for i in range(1, 5):
        b += f'<line x1="40" y1="{36+i*42.8:.1f}" x2="440" y2="{36+i*42.8:.1f}" stroke="{MID}" stroke-width=".8" stroke-dasharray="2 4"/>'
    random.seed(7); v = 150
    pts = []
    for i in range(18):
        o = v; v = v + random.uniform(-16, 12) - 2.5; c = v
        hi, lo = min(o, c) - random.uniform(4, 14), max(o, c) + random.uniform(4, 14)
        x = 60 + i * 21
        b += f'<line x1="{x}" y1="{hi:.0f}" x2="{x}" y2="{lo:.0f}" stroke="{INK}" stroke-width="1.2"/>'
        b += f'<rect x="{x-6}" y="{min(o,c):.0f}" width="12" height="{max(3,abs(c-o)):.0f}" fill="{"url(#h45d)" if c > o else PAPER}" stroke="{INK}" stroke-width="1.2"/>'
        pts.append(f'{x},{(o+c)/2+8:.0f}')
    b += f'<polyline points="{" ".join(pts)}" fill="none" stroke="{TERRA}" stroke-width="2.4"/>'
    for i in range(18):
        h = 8 + (i * 37 % 23)
        b += f'<rect x="{54+i*21}" y="{250-h}" width="12" height="{h}" fill="url(#dots)" opacity=".7"/>'
    return frame(b, sky=False)

def empleo():
    b = ground()
    b += f'<path d="M60 238 V150 L110 120 V150 L160 120 V150 L210 120 V150 L260 120 V238 Z" fill="url(#h45)" {S}/>'
    for i in range(4):
        b += f'<rect x="{78+i*46}" y="170" width="24" height="18" fill="{PAPER}" {S}/>'
    b += f'<rect x="150" y="200" width="30" height="38" fill="{TERRA}"/>'
    b += f'<rect x="290" y="70" width="22" height="168" fill="url(#cross)" {S}/><rect x="286" y="62" width="30" height="10" fill="{PAPER}" {S}/>'
    for i in range(14):
        b += f'<circle cx="{300+i*9+ (i%3)*4}" cy="{56-i*3}" r="{4+i*.7:.1f}" fill="url(#dotsl)" stroke="{INK}" stroke-width=".6" opacity=".8"/>'
    b += f'<rect x="330" y="160" width="110" height="78" fill="url(#vv)" {S}/><path d="M330 160 L385 130 L440 160" fill="{PAPER}" {S}/>'
    return frame(b)

def energia():
    b = ground()
    def pylon(x, s):
        return (f'<path d="M{x-20*s} 238 L{x} {238-170*s} L{x+20*s} 238 M{x-30*s} {238-130*s} H{x+30*s} M{x-24*s} {238-100*s} H{x+24*s}" fill="none" {S}/>'
                + ''.join(f'<line x1="{x-18*s+ i*4*s:.1f}" y1="{238-i*26*s:.1f}" x2="{x+18*s- (i+1)*4*s:.1f}" y2="{238-(i+1)*26*s:.1f}" stroke="{INK}" stroke-width="1"/>' for i in range(6)))
    b += pylon(110, 1) + pylon(300, .78) + pylon(430, .55)
    for dy in (130, 100):
        b += f'<path d="M80 {238-dy} Q205 {238-dy*0.78+30} 277 {238-dy*0.78}" fill="none" stroke="{INK}" stroke-width="1"/><path d="M323 {238-dy*0.78} Q380 {238-dy*0.55+20} 414 {238-dy*0.55}" fill="none" stroke="{INK}" stroke-width="1"/>'
    b += f'<circle cx="400" cy="64" r="24" fill="url(#tdots)" stroke="{TERRA}" stroke-width="1.6"/>'
    return frame(b)

def combustibles():
    b = ground()
    b += f'<rect x="150" y="70" width="110" height="168" rx="6" fill="url(#h45)" {S}/><rect x="166" y="88" width="78" height="46" fill="{PAPER}" {S}/>'
    b += f'<text x="205" y="120" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" letter-spacing="1" fill="{TERRA}">DIÉSEL</text>'
    b += f'<rect x="140" y="226" width="130" height="12" fill="{INK}"/><path d="M260 110 H292 Q306 110 306 124 V200 Q306 214 320 214" fill="none" stroke="{INK}" stroke-width="5"/>'
    b += f'<path d="M318 206 L346 196 L352 214 L326 222 Z" fill="{TERRA}" {S}/>'
    b += f'<path d="M380 238 V150 H440 V238" fill="url(#dots)" {S}/><path d="M374 150 H446 L440 136 H380 Z" fill="{PAPER}" {S}/>'
    b += f'<path d="M40 238 V180 H110 V238" fill="url(#cross)" {S}/>'
    return frame(b)

def tecnologia():
    b = f'<rect x="140" y="60" width="200" height="180" rx="10" fill="url(#h45)" {S}/><rect x="190" y="110" width="100" height="80" fill="{TERRA}"/><rect x="204" y="124" width="72" height="52" fill="none" stroke="{PAPER}" stroke-width="1.4"/>'
    for i in range(9):
        x = 156 + i * 21; y = 76 + i * 19
        b += f'<line x1="{x}" y1="60" x2="{x}" y2="36" {S}/><line x1="{x}" y1="240" x2="{x}" y2="264" {S}/>'
        if i < 9:
            b += f'<line x1="140" y1="{y}" x2="116" y2="{y}" {S}/><line x1="340" y1="{y}" x2="364" y2="{y}" {S}/>'
    for (x1, y1, x2, y2) in [(116, 76, 60, 76), (60, 76, 60, 140), (364, 152, 420, 152), (420, 152, 420, 220), (156, 264, 156, 284), (156, 284, 90, 284)]:
        b += f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="1.2"/>'
    for (x, y) in [(60, 140), (420, 220), (90, 284)]:
        b += f'<circle cx="{x}" cy="{y}" r="5" fill="{PAPER}" {S}/>'
    return frame(b, sky=False)

def cripto():
    b = f'<circle cx="240" cy="150" r="104" fill="url(#dots)" {S}/><circle cx="240" cy="150" r="84" fill="{PAPER}" stroke="{TERRA}" stroke-width="2.4"/>'
    b += f'<text x="240" y="186" text-anchor="middle" font-family="Georgia,serif" font-size="104" font-weight="700" fill="{TERRA}">₿</text>'
    for i in range(10):
        a = i * math.pi / 5
        x1, y1 = 240 + 120 * math.cos(a), 150 + 120 * math.sin(a)
        x2, y2 = 240 + 150 * math.cos(a), 150 + 150 * math.sin(a)
        b += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{INK}" stroke-width="1"/><circle cx="{x2:.0f}" cy="{y2:.0f}" r="5" fill="{PAPER}" {S}/>'
    return frame(b, sky=False)

def litio():
    b = f'<rect x="0" y="196" width="{W}" height="104" fill="{PAPER}"/>'
    for r in range(5):
        for c in range(14):
            cx = c * 38 + (r % 2) * 19; cy = 214 + r * 20
            b += f'<path d="M{cx-17} {cy} L{cx-8} {cy-9} H{cx+8} L{cx+17} {cy} L{cx+8} {cy+9} H{cx-8} Z" fill="none" stroke="{INK}" stroke-width=".8" opacity=".8"/>'
    b += f'<path d="M0 196 L80 150 L130 172 L210 118 L290 168 L360 140 L480 190 V196 Z" fill="url(#h45)" {S}/>'
    b += f'<rect x="330" y="60" width="70" height="120" rx="8" fill="url(#cross)" {S}/><rect x="352" y="48" width="26" height="12" fill="{INK}"/><rect x="330" y="130" width="70" height="50" rx="0" fill="{TERRA}"/>'
    return frame(b)

def global_():
    b = f'<circle cx="240" cy="150" r="110" fill="{PAPER}" {S}/>'
    for k in range(-2, 3):
        rx = abs(110 * math.cos(k * math.pi / 6))
        b += f'<ellipse cx="240" cy="150" rx="{rx:.0f}" ry="110" fill="none" stroke="{INK}" stroke-width=".9"/>'
    for k in range(-2, 3):
        y = 150 + 110 * math.sin(k * math.pi / 6); hw = 110 * math.cos(k * math.pi / 6)
        b += f'<line x1="{240-hw:.0f}" y1="{y:.0f}" x2="{240+hw:.0f}" y2="{y:.0f}" stroke="{INK}" stroke-width=".9"/>'
    b += f'<path d="M180 90 q30 -14 50 4 q10 20 -6 34 q-20 12 -14 40 q-8 22 -30 10 q-14 -30 -20 -50 q4 -26 20 -38z" fill="url(#dots)" {S}/>'
    b += f'<path d="M260 110 q30 -10 46 10 q6 24 -10 40 q-30 6 -40 -16 q-8 -20 4 -34z" fill="url(#dots)" {S}/>'
    b += f'<path d="M100 220 Q240 10 400 130" fill="none" stroke="{TERRA}" stroke-width="2.2" stroke-dasharray="7 5"/><circle cx="100" cy="220" r="6" fill="{TERRA}"/><circle cx="400" cy="130" r="6" fill="{TERRA}"/>'
    return frame(b, sky=False)

ALL = {'petroleo': petroleo, 'cobre': cobre, 'oro': oro, 'puertos': puertos, 'mineria': mineria, 'economia': economia,
       'dolar': dolar, 'mercados': mercados, 'empleo': empleo, 'energia': energia, 'combustibles': combustibles,
       'tecnologia': tecnologia, 'cripto': cripto, 'litio': litio, 'global': global_}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, f in ALL.items():
        open(os.path.join(OUT, k + '.svg'), 'w').write(f())
    print(len(ALL), 'ilustraciones en', OUT)
