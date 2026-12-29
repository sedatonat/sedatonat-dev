/* Ana sayfanın dalgalı zemini. Video veya büyük bir görsel yoktur: ipek kumaşı tarayıcı kendisi çizer.
   Bu dosya çalışmazsa, ekran kartı desteği yoksa veya ziyaretçi hareketi kapattıysa sabit görsel kalır.
   Kumaş, dalgaların toplamından oluşan bir yükseklik haritasıdır ve 24 saniyede bir başa döner. */
(function () {
  /* Zemin hem açılışta hem irtibatta vardır. İkisi aynı anda görünmez; tek tuval, görünenin içine taşınır. */
  const filmler = document.querySelectorAll('.film')
  let film = filmler[0]
  if (!film || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  /* Her dalga: yönü ve sıklığı (x, z), başlangıç açısı, sallanma açısı. 4 + 4 bükülme, sonra 6 + 6 + 6 kıvrım. */
  const DALGA = [
    [-1.119, 4.066, 5.299, 3.284], [3.006, 3.173, 4.757, 5.017], [1.639, -2.151, .783, 5.125], [3.591, .641, 1.266, 5.289],
    [-2.905, .109, 2.304, 2.84], [-1.037, 2.062, 2.362, 1.062], [-3.061, 2.362, 2.551, .881], [-3.476, .844, .535, 2.445],
    [4.296, 1.789, .298, 4.39], [1.235, 3.176, 1.803, .786], [-.733, 4.707, .644, 4.22], [3.694, 1.941, 1.651, .137], [3.534, 2.874, 5.179, 3.102], [.875, 2.943, 4.725, 5.551],
    [8.544, -.905, 4.065, 1.72], [5.58, 2.317, 1.795, 5.965], [4.949, 2.967, 3.264, .301], [4.315, 6.963, .054, 4.115], [7.596, -.711, 5.998, 3.87], [4.836, 2.149, 1.182, 1.981],
    [14.392, -.684, .089, 3.201], [11.315, 1.346, 2.851, 5.915], [1.202, 11.698, 6.018, 4.637], [2.953, 9.797, 2.665, 2.925], [1.854, 13.816, 4.439, 3.033], [10.019, -.263, 1.732, 4.572],
  ]
  const salla = (i) => (i < 8 ? .5 : i < 20 ? .6 : .7)
  const topla = (ad, ilk, n) => `float ${ad}(vec2 q){float s=0.;for(int i=${ilk};i<${ilk + n};i++)s+=sin(dot(w[i].xy,q)+w[i].z);return s;}\n`

  /* Kumaşın yüksekliği ve eğimi. Uzak sıralar önce çizilir, yakındaki kıvrım arkadakini örter. */
  const KOSE = `attribute vec2 p;uniform vec3 w[26];uniform vec2 sirt,kirp;varying vec3 yer;varying vec2 egim;
${topla('bukX', 0, 4)}${topla('bukZ', 4, 4)}${topla('genis', 8, 6)}${topla('orta', 14, 6)}${topla('ince', 20, 6)}
float yuk(vec2 k){
  vec2 q=k*1.45,u=q+.085*vec2(bukX(q),bukZ(q));
  float uzak=smoothstep(1.3,1.75,k.y),a=genis(u)*.026,b=orta(u),c;
  b=sqrt(b*b+.5)-1.4;
  c=ince(u+vec2(.05*b,.03*a));c=sqrt(c*c+.9)-1.6;
  float t=k.y-1.36-.1*sin(2.3*k.x+sirt.x)-.022*sin(6.*k.x+sirt.y);t/=t>0.?.15:.26;
  return a*1.05-(.0205-.002*uzak)*b-(.0045+.002*uzak)*c+.13*exp(-t*t);
}
const float ON=1.04,ARKA=2.12,F=1./(1./ON-1./ARKA),E=.002;
void main(){
  float z=1./mix(.8/ARKA,1./(ON*.72),p.y);
  vec2 k=vec2(p.x*8./9./F*z,z);
  float h=yuk(k);
  egim=(vec2(yuk(k+vec2(E,0.)),yuk(k+vec2(0.,E)))-h)/E;
  yer=vec3(k.x,h,z);
  gl_Position=vec4(p.x*kirp.x,(1.-2.*F*((1.-h)/z-1./ARKA))*kirp.y,0.,1.);
}`

  /* Saten kumaşta yansıyan geniş stüdyo ışıkları ve hafif sedef. Sonda mavi-mor taban rengi
     karışır (Wix'teki gibi 85'e 15), kumlama da renk basamaklarını gizler. */
  const RENK = `precision highp float;varying vec3 yer;varying vec2 egim;vec3 n;
float isik(float a,float b,float c,float d){vec2 t=vec2((n.x-a)/c,(n.z-b)/d)/1.12;return exp(-dot(t,t));}
void main(){
  n=normalize(vec3(-egim.x,1.,-egim.y));
  float a=isik(-.34,-.05,.17,.34),b=isik(.42,.1,.13,.4),c=isik(.02,-.62,.4,.2),d=isik(0.,.42,.5,.13),
    golge=isik(.18,.12,.13,.2)+.8*isik(-.62,.2,.16,.4),
    kenar=smoothstep(0.,1.,1.-clamp(dot(n,normalize(vec3(-yer.x,1.-yer.y,-yer.z))),0.,1.)),
    l=.8-.027*n.x-.018*n.z+.155*a+.135*b+.11*c+.1*d-.11*golge+.05*kenar*kenar,
    s=clamp(a+b+c+d,0.,1.),t=7.*n.x+5.*n.z+1.2;
  s=.0028+.035*s*(1.-s);
  vec3 r=l+vec3(s*sin(t)+.005,.45*s*sin(t+1.9)+.001,s*sin(t+3.6)-.006);
  r=(r-.852)*1.22+vec3(.87,.866,.858);
  r=mix(r,.57+.4*r,step(.95,r));
  r=.85*r+.15*vec3(.584,.62,.898);
  gl_FragColor=vec4(r+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);
}`

  function basla() {
    const tuval = document.createElement('canvas')
    const g = tuval.getContext('webgl', { alpha: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
    if (!g || !g.getExtension('OES_element_index_uint')) return
    const prog = g.createProgram()
    for (const [tur, kod] of [[g.VERTEX_SHADER, KOSE], [g.FRAGMENT_SHADER, RENK]]) {
      const s = g.createShader(tur)
      g.shaderSource(s, kod); g.compileShader(s); g.attachShader(prog, s)
    }
    g.linkProgram(prog)
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) return
    g.useProgram(prog)
    const [wYer, sirtYer, kirpYer] = ['w', 'sirt', 'kirp'].map((ad) => g.getUniformLocation(prog, ad))

    /* Kumaşın ağı; tek bir üçgen şeridi olarak çizilir. */
    const dar = innerWidth < 750, SUTUN = dar ? 240 : 480, SIRA = dar ? 420 : 600, nokta = new Float32Array(SUTUN * SIRA * 2), serit = new Uint32Array((SIRA - 1) * (SUTUN * 2 + 2))
    for (let j = 0, i = 0; j < SIRA; j++) for (let k = 0; k < SUTUN; k++) { nokta[i++] = (k / (SUTUN - 1) * 2 - 1) * 1.01; nokta[i++] = j / (SIRA - 1) }
    for (let j = 0, i = 0; j < SIRA - 1; j++) {
      serit[i++] = j * SUTUN
      for (let k = 0; k < SUTUN; k++) { serit[i++] = j * SUTUN + k; serit[i++] = (j + 1) * SUTUN + k }
      serit[i++] = (j + 2) * SUTUN - 1
    }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, nokta, g.STATIC_DRAW)
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, serit, g.STATIC_DRAW)
    const p = g.getAttribLocation(prog, 'p')
    g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0)

    let kalite = 1, sure = 0, son = 0, istek = 0, yavas = 0
    const w = new Float32Array(78)
    function ciz() {
      const f = sure / 24000 * 2 * Math.PI
      DALGA.forEach(([x, z, o, q], i) => w.set([x, z, o + salla(i) * Math.sin(f + q)], i * 3))
      g.uniform3fv(wYer, w)
      g.uniform2f(sirtYer, 1.8 + .25 * Math.sin(f), .6 * Math.sin(f + 1))
      g.drawElements(g.TRIANGLE_STRIP, serit.length, g.UNSIGNED_INT, 0)
    }
    /* Çizim 16:9'dur ve alanı kırparak doldurur (object-fit: cover gibi). */
    function boyutla() {
      const en = film.clientWidth, boy = film.clientHeight, oran = en / boy * 9 / 16
      if (!en || !boy) return
      const k = kalite * Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (en * boy)))
      tuval.width = Math.round(en * k); tuval.height = Math.round(boy * k)
      g.viewport(0, 0, tuval.width, tuval.height)
      g.uniform2f(kirpYer, Math.max(1, 1 / oran), Math.max(1, oran))
      ciz()
    }
    function dur() { cancelAnimationFrame(istek); istek = 0 }
    function kare(t) {
      istek = requestAnimationFrame(kare)
      const gecen = t - son
      if (gecen < 30) return                      // saniyede en çok 30 kare
      son = t; sure += Math.min(gecen, 100); ciz()
      yavas = gecen > 60 ? yavas + 1 : Math.max(0, yavas - 1)
      if (yavas > 20) {                           // zayıf bilgisayarda önce çözünürlük iner, yetmezse son kare kalır
        yavas = 0
        if (kalite > .5) { kalite *= .6; boyutla() } else { bak.disconnect(); dur() }
      }
    }
    const gorunen = new Set()
    const bak = new IntersectionObserver((e) => {  // ekranda değilken çalışmaz
      for (const x of e) gorunen[x.isIntersecting ? 'add' : 'delete'](x.target)
      if (!gorunen.size) return dur()
      if (!gorunen.has(film)) { film = [...gorunen][0]; film.append(tuval); boyutla() }
      if (!istek) { son = performance.now(); istek = requestAnimationFrame(kare) }
    }, { rootMargin: '-1px' })                     // yalnız kenarı değen zemin görünür sayılmasın
    const olc = new ResizeObserver(boyutla)
    tuval.addEventListener('webglcontextlost', () => { bak.disconnect(); dur(); tuval.remove() })
    film.append(tuval)
    boyutla()
    for (const x of filmler) { olc.observe(x); bak.observe(x) }
    requestAnimationFrame(() => tuval.classList.add('acik'))
  }
  /* Önce sayfa açılır, dalga ondan sonra başlar. */
  if (document.readyState === 'complete') basla(); else addEventListener('load', basla)
})()
