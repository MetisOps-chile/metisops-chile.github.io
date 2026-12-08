/* MetisOps Pulse · Globo terrestre en escala de grises.
   WebGL: una textura equirectangular (Natural Earth, dominio público) se proyecta en una esfera
   ortográfica dentro del fragment shader. Rotación física de oeste a este, una vuelta cada 60 s.
   Respeta prefers-reduced-motion, se pausa fuera de pantalla o con la pestaña oculta,
   y sin WebGL dibuja una imagen fija con Canvas 2D. */
(function (global) {
  'use strict';

  var PERIOD_S = 60;            // segundos por revolución
  var LON0 = -78;               // longitud inicial al centro: el continente americano
  var LAT0 = 8;                 // inclinación: ambas Américas visibles al inicio
  var MARK = { lon: -70.65, lat: -33.45 }; // Santiago de Chile
  var TERRA = [160 / 255, 72 / 255, 50 / 255]; // terracota aprobada (#A04832)
  var INK = [52 / 255, 51 / 255, 48 / 255];      // tinta de grabado, levemente más clara que el negro de texto

  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  // Estilo grabado (referencia aprobada del banner): océano en papel, continentes en punteado de imprenta
  // con ruido estocástico, retícula geográfica fina y borde tenue. El sombreado solo cambia el tamaño del punto.
  var FS = [
    '#ifdef GL_OES_standard_derivatives',
    '#extension GL_OES_standard_derivatives : enable',
    '#endif',
    'precision highp float;',
    'varying vec2 v;uniform sampler2D t;uniform float lon;uniform float lat;uniform float px;uniform float dens;',
    'uniform vec3 mk;uniform vec3 terra;uniform vec3 bg;uniform vec3 ink;',
    'const float PI=3.14159265358979;',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float aa(float x){',
    '#ifdef GL_OES_standard_derivatives',
    '  return max(fwidth(x),1e-4);',
    '#else',
    '  return px*dens*.5;',
    '#endif',
    '}',
    'void main(){',
    '  float r=length(v);',
    '  if(r>1.+px*2.){gl_FragColor=vec4(0.);return;}',
    '  float edge=1.-smoothstep(1.-px*1.2,1.+px*.2,r);',
    '  float rim=(1.-smoothstep(px*.6,px*1.6,abs(r-1.+px*.5)))*.45;',
    '  float z=sqrt(max(0.,1.-r*r));',
    '  float cl=cos(lat),sl=sin(lat);',
    '  float y2=v.y*cl+z*sl; float z2=-v.y*sl+z*cl;',
    '  float la=asin(clamp(y2,-1.,1.)); float lo=lon+atan(v.x,z2);',
    '  vec2 uv=vec2(fract((lo+PI)/(2.*PI)),(PI*.5-la)/PI);',
    '  vec3 tx=texture2D(t,uv).rgb;',
    '  vec3 n=normalize(vec3(v.x,v.y,z));',
    '  float lit=clamp(dot(n,normalize(vec3(-.45,.5,.74))),0.,1.);',
    '  float tone=clamp(1.-lit,0.,1.);',
    '  float limb=1.-smoothstep(0.,.45,z);',
    // Punteado estocástico fijo a la superficie: celda con desplazamiento y tamaño aleatorios.
    '  vec2 q=vec2(lo*cos(la),la)*dens*.5;',
    '  vec2 id=floor(q); vec2 f=fract(q)-.5;',
    '  vec2 jit=vec2(h21(id),h21(id+17.3))-.5;',
    '  float dq=length(f-jit*.45);',
    '  float rr=h21(id+3.1);',
    '  float aq=aa(q.x)*1.2;',
    '  float landT=clamp(.42+tone*.55+limb*.25+(rr-.5)*.35,0.,1.);',
    '  float rd=mix(.10,.50,landT);',
    '  float land=(1.-smoothstep(rd-aq,rd+aq,dq))*.92;',
    '  float seaT=clamp(limb*.55+tone*.12,0.,1.);',
    '  float rs=mix(0.,.30,seaT)*step(.55,rr);',
    '  float sea=(1.-smoothstep(rs-aq,rs+aq,dq))*.45*step(.001,rs);',
    '  float a=mix(sea,land,smoothstep(.35,.65,tx.r));',
    '  a=max(a,tx.g*.30);',
    '  a=max(a,tx.b*.30);',
    '  a=max(a,rim);',
    '  vec3 c=mix(bg,ink,a);',
    '  float al=max(edge,rim);',
    '  gl_FragColor=vec4(c*al,al);',
    '}'
  ].join('\n');

  function rad(d) { return d * Math.PI / 180; }
  function vec(lon, lat) { lon = rad(lon); lat = rad(lat); return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; }
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }

  function Globe(canvas, opts) {
    opts = opts || {};
    this.c = canvas;
    this.src = opts.src;
    this.bg = hex(opts.bg || '#F5EFE4');
    this.onstate = opts.onstate || function () {};
    this.reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.paused = this.reduce;
    this.visible = true;
    this.elapsed = 0;          // segundos de rotación acumulados (se conservan al pausar)
    this.last = null;
    var self = this;
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () { self.img = img; self.init(); };
    img.src = this.src;
  }

  Globe.prototype.init = function () {
    var gl = null;
    try { gl = this.c.getContext('webgl', { antialias: true, premultipliedAlpha: true, alpha: true }) || this.c.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (gl) gl.getExtension('OES_standard_derivatives');
    if (!gl) { this.fallback(); return; }
    var self = this;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    try {
      var pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(pr);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(pr, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      var tx = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.u = {
        lon: gl.getUniformLocation(pr, 'lon'), lat: gl.getUniformLocation(pr, 'lat'), px: gl.getUniformLocation(pr, 'px'),
        mk: gl.getUniformLocation(pr, 'mk'), terra: gl.getUniformLocation(pr, 'terra'), bg: gl.getUniformLocation(pr, 'bg'),
        ink: gl.getUniformLocation(pr, 'ink'), dens: gl.getUniformLocation(pr, 'dens')
      };
      gl.uniform3fv(this.u.mk, vec(MARK.lon, MARK.lat));
      gl.uniform3fv(this.u.terra, TERRA);
      gl.uniform3fv(this.u.bg, this.bg);
      gl.uniform3fv(this.u.ink, INK);
      gl.uniform1f(this.u.lat, rad(LAT0));
    } catch (e) { this.fallback(); return; }
    this.gl = gl;
    this.mode = 'webgl';
    this.c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.gl = null; self.fallback(); });
    if (global.IntersectionObserver) {
      new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; self.kick(); }, { threshold: 0 }).observe(this.c);
    }
    document.addEventListener('visibilitychange', function () { self.last = null; self.kick(); });
    global.addEventListener('resize', function () { self.draw(); });
    this.draw();
    this.onstate(this.paused);
    this.kick();
  };

  Globe.prototype.size = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var w = Math.round(this.c.clientWidth * dpr), h = Math.round(this.c.clientHeight * dpr);
    if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
    return [w, h];
  };

  Globe.prototype.draw = function () {
    var gl = this.gl; if (!gl) return;
    var s = this.size(), d = Math.min(s[0], s[1]);
    gl.viewport((s[0] - d) / 2, (s[1] - d) / 2, d, d);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // De oeste a este: la longitud al centro de la vista disminuye con el tiempo.
    var lon = LON0 - 360 * (this.elapsed / PERIOD_S);
    gl.uniform1f(this.u.lon, rad(lon));
    gl.uniform1f(this.u.px, 2 / d);
    // Densidad del punteado: un punto cada ~3,6 px CSS, sin importar el tamaño del globo ni la densidad de pantalla.
    gl.uniform1f(this.u.dens, Math.max(50, d / (3.6 * Math.min(global.devicePixelRatio || 1, 2))));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  Globe.prototype.kick = function () {
    var self = this;
    if (this.raf || this.paused || !this.visible || document.hidden || this.mode !== 'webgl') return;
    function f(ts) {
      self.raf = null;
      if (self.paused || !self.visible || document.hidden) { self.last = null; return; }
      if (self.last != null) self.elapsed = (self.elapsed + Math.min((ts - self.last) / 1000, 0.1)) % PERIOD_S;
      self.last = ts;
      self.draw();
      self.raf = requestAnimationFrame(f);
    }
    this.raf = requestAnimationFrame(f);
  };

  Globe.prototype.toggle = function () {
    this.paused = !this.paused;
    this.last = null;
    this.onstate(this.paused);
    this.kick();
    return this.paused;
  };

  // Sin WebGL: imagen fija proyectada píxel a píxel en Canvas 2D (una sola vez).
  Globe.prototype.fallback = function () {
    this.mode = 'static';
    var c = this.c, img = this.img;
    var ctx = c.getContext && c.getContext('2d');
    if (!ctx || !img) { c.setAttribute('data-fallback', 'none'); this.onstate(true, true); return; }
    var s = this.size(), d = Math.min(s[0], s[1]);
    var tw = 1024, th = 512, tc = document.createElement('canvas'); tc.width = tw; tc.height = th;
    var t2 = tc.getContext('2d'); t2.drawImage(img, 0, 0, tw, th);
    var td = t2.getImageData(0, 0, tw, th).data;
    var out = ctx.createImageData(d, d), o = out.data;
    var cl = Math.cos(rad(LAT0)), sl = Math.sin(rad(LAT0)), lon0 = rad(LON0);
    var bg = this.bg.map(function (x) { return x * 255; });
    var mk = vec(MARK.lon, MARK.lat);
    for (var j = 0; j < d; j++) {
      for (var i = 0; i < d; i++) {
        var x = (i + 0.5) / d * 2 - 1, y = 1 - (j + 0.5) / d * 2, r = Math.sqrt(x * x + y * y), k = (j * d + i) * 4;
        if (r > 1) { o[k + 3] = 0; continue; }
        var z = Math.sqrt(1 - r * r), y2 = y * cl + z * sl, z2 = -y * sl + z * cl;
        var la = Math.asin(Math.max(-1, Math.min(1, y2))), lo = lon0 + Math.atan2(x, z2);
        var u = ((lo + Math.PI) / (2 * Math.PI)) % 1; if (u < 0) u += 1;
        var vv = (Math.PI / 2 - la) / Math.PI;
        var ti = (Math.min(th - 1, Math.floor(vv * th)) * tw + Math.min(tw - 1, Math.floor(u * tw))) * 4;
        var sh = (0.80 + 0.20 * Math.max(0, -0.45 * x + 0.55 * y + 0.70 * z) / 1.0) * (0.86 + 0.14 * Math.min(1, z / 0.55));
        var w = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
        var dd = Math.acos(Math.max(-1, Math.min(1, w[0] * mk[0] + w[1] * mk[1] + w[2] * mk[2])));
        var m = dd < 0.017 ? 1 : 0;
        var a = Math.max(td[ti] / 255 * (0.30 + (1 - sh) * 0.9), td[ti + 1] / 255 * 0.9, td[ti + 2] / 255 * 0.15, (1 - sh) * 0.25);
        for (var q = 0; q < 3; q++) o[k + q] = m ? TERRA[q] * 255 : bg[q] + (INK[q] * 255 - bg[q]) * Math.min(1, a);
        o[k + 3] = 255;
      }
    }
    ctx.putImageData(out, (s[0] - d) / 2, (s[1] - d) / 2);
    this.onstate(true, true);
  };

  global.PulseGlobe = Globe;
})(window);
