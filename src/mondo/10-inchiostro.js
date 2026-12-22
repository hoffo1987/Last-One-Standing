/* Last One Standing — il mondo 3D, inchiostro (src/mondo/10-inchiostro.js).
 * I materiali. Niente luci sfumate: ogni faccia ha un tono in luce e uno in ombra, scelti dalla tavolozza del luogo
 * (nero, scuro, tinta, chiaro, carta, cielo); nelle luci radenti i due toni si mescolano con il retino, come in stampa.
 * Attorno alle forme un bordo d'inchiostro (il guscio della forma, disegnato al contrario e un po' più grande).
 *
 * Le geometrie di 20-kit.js portano con sé, vertice per vertice: aLiscia (normale media, per il bordo), aTono (tono in
 * luce, tono in ombra, quanto è una finestra accesa di notte, spessore del bordo), aPerno (da dove cresce, con che
 * ritardo), aMoto (vento, zona, numero a caso, 1 se è una lastra di terreno). Così un'intera arena si disegna in due
 * chiamate e può comunque spuntare dal terreno, ondeggiare e crollare un pezzo alla volta. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, U = M.U, TONI = M.TONI;

  /* ================= pezzi di shader riusabili ================= */
  const COMUNE = `
    uniform vec3 uPal[6]; uniform float uTempo, uNotte, uPunti, uDpr; uniform vec2 uPuntiO, uRis; uniform vec3 uSole; uniform vec4 uNebbia;
    vec3 tono(float i){ int k = int(i+.5); return k==0?uPal[0]:k==1?uPal[1]:k==2?uPal[2]:k==3?uPal[3]:k==4?uPal[4]:uPal[5]; }
    // retino a punti: 1 dentro il punto; v è la copertura, da 0 a 1. L'origine segue il soggetto (vedi nucleo)
    float punti(float v){ if(v<=0.) return 0.; if(v>=.99) return 1.; vec2 p = mat2(.819,-.574,.574,.819)*(gl_FragCoord.xy-uPuntiO)/uPunti; float d = length(fract(p)-.5); float r = sqrt(v)*.72; float aa = .9/uPunti; return 1.-smoothstep(r-aa, r+aa, d); }
    float puntiG(float v, float g){ if(v<=0.) return 0.; if(v>=.99) return 1.; vec2 p = mat2(.819,-.574,.574,.819)*(gl_FragCoord.xy-uPuntiO)/(uPunti*g); float d = length(fract(p)-.5); float r = sqrt(v)*.72; float aa = .9/(uPunti*g); return 1.-smoothstep(r-aa, r+aa, d); }
    float a1(float n){ return fract(sin(n*127.1)*43758.5453); }
    float a2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float rumore(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(a2(i),a2(i+vec2(1,0)),f.x),mix(a2(i+vec2(0,1)),a2(i+vec2(1,1)),f.x),f.y); }
    float nuvole(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*rumore(p); p=p*2.03+7.1; a*=.5; } return s; }
    vec3 nebbia(vec3 c, float dist){ if(uNebbia.z<=0.) return c; float f = clamp((dist-uNebbia.x)/(uNebbia.y-uNebbia.x),0.,1.)*uNebbia.z; return mix(c, tono(uNebbia.w), f*.55+.45*punti(f)); }`;
  // chi si guarda da vicino resta sempre in vista: le cose tra lui e la camera si aprono un punto alla volta
  const APRE = `
    uniform vec4 uMira;
    void apre(vec3 m){ if(uMira.w<=.01) return; vec3 d = uMira.xyz-cameraPosition; float l = length(d); d /= l; vec3 q = m-cameraPosition; float t = dot(q,d); if(t>l-1.6) return; float r = length(q-d*t); float k = smoothstep(uMira.w*1.25, uMira.w*.7, r)*smoothstep(l-1.6, l-5.5, t); if(k>.02&&punti(k*.94)>.5) discard; }`;
  const VARI = 'varying vec3 vN; varying vec3 vM; varying vec4 vTono; varying vec4 vMoto; varying float vDist;';
  // la forma: cresce dal perno, si piega al vento, segue la sorte della sua zona
  const FORMA = `
    attribute vec4 aLiscia; attribute vec4 aTono; attribute vec4 aPerno; attribute vec4 aMoto;
    uniform float uPop, uVento, uTempo; uniform vec4 uZone[8]; uniform vec3 uPerni[8];
    ${VARI}
    float molla(float t){ return t<=0.?0.:t>=1.?1.:pow(2.,-10.*t)*sin((t*10.-.75)*2.0944)+1.; }
    mat3 gira(vec3 a, float g){ float c=cos(g), s=sin(g), k=1.-c; return mat3(a.x*a.x*k+c,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s, a.x*a.y*k-a.z*s,a.y*a.y*k+c,a.y*a.z*k+a.x*s, a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,a.z*a.z*k+c); }
    void forma(inout vec3 p, inout vec3 n, inout vec3 l){
      float k = clamp(uPop*1.7-aPerno.w*.7, 0., 1.);
      if(k<1.){ float e = molla(k);
        if(aMoto.w>.5) p.y -= (1.-e)*(26.+aMoto.z*20.);                                    // le lastre salgono dal vuoto
        else { vec3 d = p-aPerno.xyz; d.xz *= mix(.35,1.,clamp(k*2.5,0.,1.)); d.y *= e; p = aPerno.xyz+d; } }  // le cose spuntano dal terreno
      if(aMoto.x>0.){ float h = max(0.,p.y-aPerno.y), f = uTempo*1.7+aPerno.x*.45+aPerno.z*.3; p.x += (sin(f)+.4*sin(f*2.7))*h*h*aMoto.x*.012*uVento; p.z += cos(f*.8)*h*h*aMoto.x*.007*uVento; }
      int z = int(aMoto.y+.5);
      if(z<8){ float c = uZone[z].x; if(c>0.){ vec3 q = uPerni[z]; vec3 asse = normalize(vec3(sin(float(z)*2.3+.6),0.,cos(float(z)*1.7))); mat3 m = gira(asse, c*c*.62); p = q+m*(p-q); n = m*n; l = m*l; // la zona chiusa si stacca e cade
          p.y -= c*c*(30.+aMoto.z*9.); p.xz += (aMoto.z-.5)*c*5.; } p.y += uZone[z].z*sin(uTempo*31.+aMoto.z*9.)*.05; }
    }`;
  const PIENO_V = `${FORMA}
    void main(){ vec3 p = position, n = normal, l = aLiscia.xyz; forma(p,n,l); vec4 m = modelMatrix*vec4(p,1.); vM = m.xyz; vN = mat3(modelMatrix)*n; vTono = aTono; vMoto = aMoto; vec4 v = viewMatrix*m; vDist = -v.z; gl_Position = projectionMatrix*v; }`;
  const BORDO_V = `${FORMA} uniform float uBordo; uniform vec2 uRis;
    void main(){ vec3 p = position, n = normal, l = aLiscia.xyz; forma(p,n,l); vec4 m = modelMatrix*vec4(p,1.); vM = m.xyz; vN = n; vTono = aTono; vMoto = aMoto; vec4 v = viewMatrix*m; vDist = -v.z; vec4 c = projectionMatrix*v;
      vec3 lv = mat3(viewMatrix)*(mat3(modelMatrix)*l); vec2 d = vec2(projectionMatrix[0][0]*lv.x, projectionMatrix[1][1]*lv.y)*uRis; float g = length(d); d = g>1e-5 ? d/g : vec2(0.);
      c.xy += d*uBordo*aTono.w*clamp(52./max(1.,vDist),.55,1.7)*2./uRis*c.w; c.z += .00006*c.w; gl_Position = c; }`;
  const OMBRA_V = `${FORMA} void main(){ vec3 p = position, n = normal, l = aLiscia.xyz; forma(p,n,l); gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); }`;
  const OMBRE = `
    uniform sampler2D uOmbra; uniform mat4 uOmbraM; uniform float uOmbraF;
    float inOmbra(vec3 m, vec3 n){ if(uOmbraF<=0.) return 0.; vec4 s = uOmbraM*vec4(m+n*.14,1.); vec3 q = s.xyz/s.w; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 0.;
      float t = uOmbraF, b = .0009, o = 0.; o += step(texture2D(uOmbra,q.xy+vec2(-.5,-.5)*t).r,q.z-b); o += step(texture2D(uOmbra,q.xy+vec2(.5,-.5)*t).r,q.z-b); o += step(texture2D(uOmbra,q.xy+vec2(-.5,.5)*t).r,q.z-b); o += step(texture2D(uOmbra,q.xy+vec2(.5,.5)*t).r,q.z-b); return o*.25; }`;
  const PIENO_F = `precision highp float; ${COMUNE} ${OMBRE} ${VARI} ${APRE} uniform vec4 uZone[8];
    void main(){
      apre(vM); vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
      float d = dot(N,uSole), o = inOmbra(vM,N);
      vec3 luce = tono(vTono.x), buio = tono(vTono.y), c;
      if(d<=0.02||o>.5) c = buio; else c = mix(buio, luce, 1.-punti(clamp((.42-d)*1.5,0.,.72)));
      if(o<=.5&&d>.02) c = mix(c, buio, step(.12,o)*step(o,.5)*.5);
      // le finestre: di giorno sono un vetro scuro, di notte si accendono
      if(vTono.z>0.) c = mix(c, mix(uPal[3],vec3(1.,.98,.93),.74), clamp(vTono.z*uNotte,0.,1.));
      int z = int(vMoto.y+.5);
      if(z<8){ vec4 q = uZone[z];
        if(q.y>0.&&N.y>.6){ float r = fract((vM.x-vM.z)*.32-uTempo*.55); c = mix(c, r<.5?uPal[4]:uPal[2], q.y*(vMoto.w>.5?.85:.25)); }   // zona scelta: fasce in cammino sul terreno
        if(q.z>0.&&vMoto.w>.5&&N.y>.6){ float r = fract((vM.x+vM.z)*.42+uTempo*.25); c = mix(c, r<.5?uPal[0]:uPal[2], q.z*.9); }            // zona in pericolo: fasce da cantiere
        if(q.w>0.) c = mix(c, uPal[0], punti(q.w*.8)); }
      // le rocce sotto alle lastre sfumano nel nero, un punto alla volta
      c = mix(c, uPal[0], punti(smoothstep(-1.2,-10.5,vM.y)*.98)*step(.5,vMoto.w));
      gl_FragColor = vec4(nebbia(c,vDist),1.);
    }`;
  const BORDO_F = `precision highp float; ${COMUNE} ${VARI} ${APRE} uniform float uTonoB; void main(){ if(vTono.w<.01) discard; apre(vM); gl_FragColor = vec4(nebbia(tono(uTonoB),vDist),1.); }`;
  const OMBRA_F = 'precision highp float; void main(){ gl_FragColor = vec4(1.); }';
  M.GLSL = { comune: COMUNE, vari: VARI, forma: FORMA, ombre: OMBRE };

  const comuni = () => ({ uPal: U.uPal, uTempo: U.uTempo, uNotte: U.uNotte, uPunti: U.uPunti, uDpr: U.uDpr, uPuntiO: U.uPuntiO, uRis: U.uRis, uSole: U.uSole, uNebbia: U.uNebbia, uOmbra: U.uOmbra, uOmbraM: U.uOmbraM, uOmbraF: U.uOmbraF, uMira: U.uMira });
  M.uniformi = comuni;
  // lo stato di un gruppo di forme (di solito un'arena): crescita, vento, sorte di ogni zona
  M.stato = () => ({ uPop: { value: 1 }, uVento: { value: 1 }, uZone: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0)) }, uPerni: { value: Array.from({ length: 8 }, () => new T.Vector3()) } });

  /* M.monta(L, geometria, { stato, bordo, tonoBordo, ombra, dove }) → maglia già pronta nel luogo L, con bordo e ombra */
  M.monta = (L, geo, o) => {
    o = o || {}; const st = o.stato || M.stato();
    const mesh = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: Object.assign(comuni(), st), vertexShader: PIENO_V, fragmentShader: PIENO_F, side: o.lato || T.FrontSide }));
    mesh.frustumCulled = false; mesh.userData.stato = st;
    if (o.bordo !== 0) {
      const b = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: Object.assign(comuni(), st, { uBordo: { value: (o.bordo || 2) }, uTonoB: { value: o.tonoBordo != null ? (TONI[o.tonoBordo] != null ? TONI[o.tonoBordo] : o.tonoBordo) : 0 } }), vertexShader: BORDO_V, fragmentShader: BORDO_F, side: T.BackSide }));
      b.frustumCulled = false; b.onBeforeRender = () => { b.material.uniforms.uBordo.value = (o.bordo || 2) * U.uDpr.value; }; mesh.add(b); mesh.userData.bordo = b;
    }
    if (o.ombra !== false) M.getta(L, mesh, new T.ShaderMaterial({ uniforms: st, vertexShader: OMBRA_V, fragmentShader: OMBRA_F, side: T.DoubleSide }));
    (o.dove || L.scena).add(mesh); return mesh;
  };

  /* ================= ombre portate =================
   * Un sole solo, una mappa di profondità per luogo. Si ridisegna quando qualcosa si muove (L.ombraViva) o quando
   * qualcuno lo chiede (L.ombraSporca = numero di fotogrammi). */
  const depositi = [null, null]; const camO = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200), BIAS = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  // chiede di ridisegnare le ombre per n fotogrammi, senza mai accorciare una richiesta già fatta
  M.ombreNuove = (L, n) => { L.ombraSporca = Math.max(L.ombraSporca || 0, n || 1); };
  M.getta = (L, mesh, mat) => {
    if (!L.scenaOmbra) { L.scenaOmbra = new T.Scene(); L.scenaOmbra.matrixWorldAutoUpdate = false; L.gettano = []; }
    const g = mesh.isInstancedMesh ? new T.InstancedMesh(mesh.geometry, mat, mesh.count) : new T.Mesh(mesh.geometry, mat);
    if (mesh.isInstancedMesh) g.instanceMatrix = mesh.instanceMatrix;
    g.matrixAutoUpdate = false; g.matrixWorldAutoUpdate = false; g.frustumCulled = false; L.scenaOmbra.add(g); L.gettano.push([mesh, g]); M.ombreNuove(L, 4); return g;
  };
  function deposito(L, lato) {
    let i = depositi.findIndex((d) => d && d.L === L.nome); if (i < 0) { i = depositi.findIndex((d) => !d); if (i < 0) i = depositi.findIndex((d) => d.L !== (M.qui && M.qui.nome)); }
    let d = depositi[i]; if (d && d.lato !== lato) { d.rt.depthTexture.dispose(); d.rt.dispose(); d = null; }
    if (!d) { const dt = new T.DepthTexture(lato, lato, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter; d = { lato, rt: new T.WebGLRenderTarget(lato, lato, { depthTexture: dt, depthBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter }) }; }
    if (d.L !== L.nome) { d.L = L.nome; M.ombreNuove(L, 2); }
    depositi[i] = d; return d;
  }
  M.ombre = (L) => {
    const R = M.renderer, q = M.qualita;
    if (!L.scenaOmbra || !L.ombra || !q.ombra) { U.uOmbraF.value = 0; return; }
    const d = deposito(L, q.ombra), viva = L.ombraViva && M.livello >= 2 && !M.ridotto;
    if (L.ombraSporca > 0 || viva || !L.ombraMat) {
      L.ombraSporca = Math.max(0, (L.ombraSporca || 0) - 1);
      const r = L.ombra.raggio || 34, c = L.ombra.centro || [0, 0, 0];
      camO.left = -r; camO.right = r; camO.top = r; camO.bottom = -r; camO.near = 1; camO.far = r * 5;
      camO.position.set(c[0], c[1], c[2]).addScaledVector(L.sole, r * 2.4); camO.up.set(0, 1, 0); camO.lookAt(c[0], c[1], c[2]); camO.updateMatrixWorld(true); camO.updateProjectionMatrix();
      L.gettano.forEach(([m, g]) => { m.updateWorldMatrix(true, false); g.matrixWorld.copy(m.matrixWorld); g.visible = visibile(m); if (m.isInstancedMesh) g.count = m.count; });
      R.setRenderTarget(d.rt); R.clear(); R.render(L.scenaOmbra, camO);
      L.ombraMat = (L.ombraMat || new T.Matrix4()).copy(BIAS).multiply(camO.projectionMatrix).multiply(camO.matrixWorldInverse);
    }
    U.uOmbra.value = d.rt.depthTexture; U.uOmbraM.value.copy(L.ombraMat); U.uOmbraF.value = 1 / d.lato;
  };
  const visibile = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  document.addEventListener('los:qualita', () => { Object.values(M.luoghi).forEach((L) => M.ombreNuove(L, 3)); });
  document.addEventListener('los:mondo', (e) => { if (!e.detail.attivo) depositi.fill(null); });

  /* ================= cielo =================
   * M.cielo(L, { dipinto, disegno, piega, disco:[x,y,r], anello }): un fondale piatto, da manifesto, disegnato in codice.
   * disegno: raggi, fasce, righe, vuoto · lama (piega: angolo, posizione, quanto è sfrangiata) · cerchi (passo, quanto è pieno) ·
   * sbarre (angolo, quante) · macchie (grana, quanto inchiostro) · scacchi (grana, orizzonte). Con un dipinto usa quello. */
  const carico = new Map();
  M.immagine = (url) => {
    if (!url) return Promise.resolve(null); if (carico.has(url)) return carico.get(url);
    const p = new Promise((res) => { const im = new Image(); im.decoding = 'async'; if (!/^(data|blob):/.test(url) && /^https?:/.test(G.location.protocol)) im.crossOrigin = 'anonymous'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im)); im.onerror = () => res(null); im.src = url; });
    carico.set(url, p); return p;
  };
  // dal file aperto a doppio clic le immagini esterne non possono entrare nella scheda video: resta il disegno in codice
  const caricabile = (url) => !!url && (/^(data|blob):/.test(url) || /^https?:$/.test(G.location.protocol));
  M.trama = (url, o) => { o = o || {}; const t = new T.Texture(); t.colorSpace = T.NoColorSpace; t.minFilter = o.mip === false ? T.LinearFilter : T.LinearMipmapLinearFilter; t.generateMipmaps = o.mip !== false; t.magFilter = T.LinearFilter; t.anisotropy = 4; if (o.ripeti) t.wrapS = t.wrapT = T.RepeatWrapping; t.userData = { pronta: false };
    t.quando = caricabile(url) ? M.immagine(url).then((im) => { if (im) { t.image = im; t.needsUpdate = true; t.userData.pronta = true; M.sporca(); } return t; }) : Promise.resolve(t); return t; };
  const CIELO_F = `precision highp float; ${COMUNE} varying vec2 vUv; uniform sampler2D uDip; uniform float uHaDip, uAsp, uDisegno, uGiro, uSali; uniform vec4 uDisco; uniform vec4 uAnello; uniform vec3 uPiega;
    void main(){
      vec2 p = (vUv-.5)*vec2(uAsp,1.); vec2 q = p-uDisco.xy; float r = length(q), a = atan(q.y,q.x);
      vec3 base = uPal[5], alto = mix(uPal[2],uPal[1],.55*uNotte+.12); vec3 c = mix(base, alto, step(.5, punti(smoothstep(-.35,.62,p.y))));
      if(uDisegno<.5){ float g = fract((a+uGiro*.35)/6.28318*18.); c = mix(c, mix(uPal[1],uPal[0],uNotte), step(.5,g)*.42*smoothstep(uDisco.z*1.1,uDisco.z*1.7,r)); }      // raggi
      else if(uDisegno<1.5){ float s = dot(p, normalize(vec2(-.5,1.)))+rumore(vec2(p.x*2.2+uGiro,3.))*.16; float f = fract(s*3.1); c = mix(c, uPal[0], step(.72,f)*.8); c = mix(c, uPal[4], step(.68,f)*step(f,.7)*.7); } // fasce a pennello
      else if(uDisegno<2.5){ float s = fract(p.y*9.+uSali*.6); c = mix(c, uPal[1], step(.6,s)*.55*smoothstep(-.1,-.55,p.y)); }                                              // righe basse
      else if(uDisegno>3.5&&uDisegno<4.5){ vec2 n = vec2(sin(uPiega.x),cos(uPiega.x)); float s = dot(p,n)-uPiega.y, l = dot(p,vec2(n.y,-n.x)); float o = (rumore(vec2(l*1.7,2.))-.5)*.05, setole = rumore(vec2(s*90.,l*3.2))*.7+rumore(vec2(s*31.,l*1.3+5.))*.3; float d = s+o;      // lama: il cielo tagliato in due da un colpo di pennello
        vec3 su = mix(uPal[2],uPal[1],uNotte*.8), giu = uPal[0]; float secco = smoothstep(-.2*uPiega.z,0.,d);
        c = d>0.||setole>1.02-secco*.62 ? mix(su, uPal[3], punti(smoothstep(.7,.0,d)*.5*(1.-uNotte))) : mix(giu, uPal[1], punti(smoothstep(-.7,-.1,d)*.34));
        float filo = d-.035, grosso = .011*uPiega.z*(.35+smoothstep(-.9,.9,l)); c = mix(c, uPal[4], step(abs(filo),grosso)*step(.2,setole+smoothstep(grosso,0.,abs(filo))*.4)); }
      else if(uDisegno>4.5&&uDisegno<5.5){ float k = floor(r/uPiega.x), g = a1(k+3.)*6.28+uTempo*(a1(k)-.5)*.06, w = fract((a+g)/6.28318*(2.+floor(a1(k+9.)*3.))); c = mix(mix(uPal[2],uPal[1],uNotte*.7), mod(k,2.)<.5 ? uPal[0] : mix(uPal[3],uPal[2],uNotte), step(w,uPiega.y)*step(.12,fract(r/uPiega.x))); }      // cerchi: archi spezzati attorno al disco
      else if(uDisegno>5.5&&uDisegno<6.5){ float x = p.x*cos(uPiega.x)-p.y*sin(uPiega.x)+uGiro*.12, k = floor(x*uPiega.y), h = a1(k*1.7+2.); float b = step(abs(fract(x*uPiega.y)-.5),.12+.36*h); vec3 q = h<.45 ? uPal[0] : h<.8 ? uPal[1] : mix(uPal[2],uPal[1],uNotte); c = mix(mix(uPal[2],uPal[0],uNotte*.75), q, b); c = mix(c, uPal[4], b*step(.93,h)); }                     // sbarre: colonne di luce e di buio
      else if(uDisegno>6.5&&uDisegno<7.5){ float n = nuvole(p*uPiega.x+vec2(uGiro*.3,uSali*.4)+7.), d = n+uPiega.y-length(p*vec2(.55,1.))*.25; vec3 su = mix(uPal[4],uPal[2],uNotte); c = mix(mix(uPal[2],uPal[0],uNotte*.7), mix(uPal[1],uPal[0],uNotte), step(.5,punti(smoothstep(.42,.6,d)))); c = mix(c, su, step(.66,d)); }      // macchie: inchiostro versato
      else if(uDisegno>7.5){ float y = p.y-uPiega.y; vec2 g = vec2(p.x+uGiro*.2,1.)/max(.05,abs(y)); float t = mod(floor(g.x*uPiega.x)+floor(g.y*uPiega.x*.6-uTempo*.12),2.); c = mix(mix(uPal[2],uPal[1],uNotte*.75), uPal[0], t*step(.5,punti(smoothstep(.04,.42,abs(y))))); }       // scacchi: due piani a quadri che scappano all'orizzonte
      if(uHaDip>.5){ vec2 im = vec2(1456.,816.); float ai = im.x/im.y; vec2 u = p/max(uAsp/ai,1.)/vec2(ai,1.)*.9; u += vec2(uGiro*.022, uSali*.03)+.5; vec3 t = texture2D(uDip,u).rgb;
        float l = dot(t,vec3(.3,.59,.11)); float sat = max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));
        vec3 giorno = t; vec3 buio = mix(uPal[0], mix(uPal[1],uPal[2],smoothstep(.35,.95,l)), smoothstep(.16,.62,l)); buio = mix(buio, uPal[4]*.8, step(sat,.2)*smoothstep(.6,.9,l)*.6); c = mix(giorno, buio, uNotte*.86); }
      if(uDisco.z>0.){ float d = uDisco.z; vec3 dc = mix(uPal[4],uPal[4]*.94,uNotte); float dentro = step(r,d); float om = punti(clamp((q.x*.6-q.y)/d*.55+.12,0.,.7)); c = mix(c, mix(dc,uPal[3],om*(1.-uNotte*.5)), dentro); }
      if(uAnello.z>0.){ vec2 k = p-uAnello.xy; float rr = length(k), aa = atan(k.y,k.x)+uAnello.w+uTempo*.03; float seg = fract(aa/6.28318*8.); float sp = uAnello.z*.13; c = mix(c, uPal[4], step(abs(rr-uAnello.z),sp*.5)*step(.055,seg)*step(seg,.945)); }
      gl_FragColor = vec4(c,1.);
    }`;
  M.cielo = (L, o) => {
    o = o || {}; const DIS = { raggi: 0, fasce: 1, righe: 2, vuoto: 3, lama: 4, cerchi: 5, sbarre: 6, macchie: 7, scacchi: 8 }, PIEGHE = { lama: [0.6, 0, 1], cerchi: [0.09, 0.6, 0], sbarre: [0.3, 9, 0], macchie: [2.4, 0.06, 0], scacchi: [2.4, 0.02, 0] };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const t = o.dipinto ? M.trama(o.dipinto, { mip: false }) : null;
    const u = Object.assign(M.uniformi(), { uDip: { value: t }, uHaDip: { value: 0 }, uAsp: { value: 1.6 }, uDisegno: { value: DIS[o.disegno] != null ? DIS[o.disegno] : 0 }, uPiega: { value: new T.Vector3(...(o.piega || PIEGHE[o.disegno] || [0, 0, 0])) }, uGiro: { value: 0 }, uSali: { value: 0 }, uDisco: { value: new T.Vector4(...(o.disco || [0, 0, 0]), 0) }, uAnello: { value: new T.Vector4(...(o.anello || [0, 0, 0, 0])) } });
    if (t) t.quando.then(() => { u.uHaDip.value = t.userData.pronta ? 1 : 0; });
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,.99999,1.); }', fragmentShader: CIELO_F, depthTest: false, depthWrite: false }));
    m.frustumCulled = false; m.renderOrder = -1000; m.onBeforeRender = () => { const p = L.camera.p, x = L.camera.extra; u.uAsp.value = U.uRis.value.x / U.uRis.value.y; u.uGiro.value = -(p.az + x.az); u.uSali.value = p.el; };
    if (t) L.roba.push(t); L.scena.add(m); return m;
  };

  /* ================= acqua =================
   * Piatta, a due toni, con segni bianchi che scorrono. geo: una geometria del kit (k.acqua) o qualunque piano. */
  const ACQUA_F = `precision highp float; ${COMUNE} ${OMBRE} ${VARI} uniform vec4 uTinte; uniform float uCorsa;
    void main(){ vec2 p = vM.xz; float t = uTempo*uCorsa; float n = nuvole(p*.34+vec2(t*.35,-t*.2)); float s = abs(fract(n*5.+p.y*.09-t*.12)-.5);
      vec3 c = mix(tono(uTinte.x), tono(uTinte.y), step(.52,nuvole(p*.12-t*.05))); c = mix(c, tono(uTinte.z), step(s,.045)*step(.42,n)); c = mix(c, tono(uTinte.w), step(inOmbra(vM,vec3(0.,1.,0.)),.5)*0.+step(.5,inOmbra(vM,vec3(0.,1.,0.)))*.75); gl_FragColor = vec4(nebbia(c,vDist),1.); }`;
  M.acqua = (L, geo, o) => { o = o || {}; const st = o.stato || M.stato(), q = (o.toni || ['tinta', 'scuro', 'carta', 'nero']).map((x) => TONI[x]);
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: Object.assign(comuni(), st, { uTinte: { value: new T.Vector4(...q) }, uCorsa: { value: o.corsa != null ? o.corsa : 1 } }), vertexShader: PIENO_V, fragmentShader: ACQUA_F })); m.frustumCulled = false; (o.dove || L.scena).add(m); return m; };

  /* ================= stampa: immagini su un piano nel mondo =================
   * modo 'duotono' porta la foto sui toni del luogo, 'vero' la lascia com'è, 'maschera' usa solo la trasparenza e la riempie
   * con un tono. Per manifesti, macchie, parole giganti, figure ritagliate. */
  const STAMPA_F = `precision highp float; ${COMUNE} varying vec2 vUv; varying float vDist; uniform sampler2D uMappa; uniform float uModo, uOp, uTonoS, uTonoB, uScopri; uniform vec4 uRit;
    void main(){ vec2 uv = uRit.xy+vUv*uRit.zw; vec4 t = texture2D(uMappa,uv); float a = t.a*uOp; vec3 c = t.rgb; float l = dot(c,vec3(.3,.59,.11));
      if(uScopri<1.) a *= step(vUv.x*.8+vUv.y*.2+(rumore(vUv*vec2(6.,40.))-.5)*.14, uScopri*1.2-.05);
      if(uModo<.5){ c = l<.34 ? uPal[0] : mix(uPal[2], uPal[4], step(.5,1.-punti(clamp((.82-l)*1.7,0.,1.)))); } else if(uModo>1.5){ c = tono(uTonoS); }
      if(a<.35) discard; gl_FragColor = vec4(nebbia(c,vDist),1.); }`;
  M.stampa = (o) => { o = o || {}; return new T.ShaderMaterial({ uniforms: Object.assign(M.uniformi(), { uMappa: { value: o.mappa || null }, uModo: { value: o.modo === 'vero' ? 1 : o.modo === 'maschera' ? 2 : 0 }, uOp: { value: 1 }, uTonoS: { value: TONI[o.tono] != null ? TONI[o.tono] : 4 }, uTonoB: { value: 0 }, uScopri: { value: 1 }, uRit: { value: new T.Vector4(...(o.ritaglio || [0, 0, 1, 1])) } }),
    vertexShader: 'varying vec2 vUv; varying float vDist; void main(){ vUv = uv; vec4 v = modelViewMatrix*vec4(position,1.); vDist = -v.z; gl_Position = projectionMatrix*v; }', fragmentShader: STAMPA_F, side: o.lato || T.DoubleSide, depthWrite: o.scrivi !== false, polygonOffset: !!o.terra, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); };

  /* parole giganti: testo disegnato su una tela e portato nel mondo. → { mesh, scrivi(testo) } */
  M.parola = (o) => {
    o = o || {}; const c = document.createElement('canvas'), x = c.getContext('2d'); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4;
    const mat = M.stampa({ mappa: t, modo: 'maschera', tono: o.tono || 'carta', scrivi: o.scrivi }); const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), mat); mesh.frustumCulled = false;
    const larga = o.larga || 'expanded', alta = o.alta || 10;
    function scrivi(s) {
      const px = 220, font = 'italic 900 ' + px + 'px Archivo, "Arial Black", Impact, sans-serif';
      x.font = font; if ('fontStretch' in x) x.fontStretch = larga; const w = Math.ceil(x.measureText(s).width + px * 0.3); c.width = Math.min(4096, w); c.height = Math.ceil(px * 1.02);
      x.font = font; if ('fontStretch' in x) x.fontStretch = larga; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = o.contorno || 0; x.setTransform(c.width / w, 0, 0, 1, 0, 0);
      if (o.contorno) x.strokeText(s, px * 0.1, px * 0.84); else x.fillText(s, px * 0.1, px * 0.84);
      x.setTransform(1, 0, 0, 1, 0, 0); t.dispose(); t.needsUpdate = true; mesh.scale.set((alta * w) / (px * 1.02), alta, 1); M.sporca();
    }
    scrivi(o.testo || ''); mesh.userData.scrivi = scrivi; mesh.userData.trama = t; return { mesh, scrivi };
  };

  /* ================= polvere: tutto quello che vola =================
   * M.polvere(L, { tipo, n, area:[x,y,z], centro, vel:[x,y,z], grande, toni, vento }) → maglia; .userData.quanta da 0 a 1. */
  const TIPI = { neve: 0, pioggia: 1, brace: 2, foglie: 3, fogli: 4, lucciole: 5, bolle: 6, pixel: 7, schegge: 8, coriandoli: 9 };
  const POLV_V = `attribute vec4 aSeme; uniform float uTempo, uTipo, uGrande, uQuanta, uVento; uniform vec3 uArea, uCentroP, uVel; varying vec2 vU; varying float vS; varying float vF; varying float vDist;
    mat3 giraE(vec3 a){ vec3 s=sin(a), c=cos(a); return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y, c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y); }
    void main(){ vU = position.xy; vS = aSeme.w; float t = uTempo; vec3 v = uVel*(.65+.7*aSeme.w); vec3 q = fract(aSeme.xyz + v*t/uArea);
      vec3 p = (q-.5)*uArea+uCentroP; float f = t*(1.+aSeme.w*1.6)+aSeme.x*40.; p.x += sin(f)*uVento*.7; p.z += cos(f*.8)*uVento*.5;
      float s = uGrande*(.55+.9*aSeme.w)*step(aSeme.y*.999+.0005*aSeme.x, uQuanta);
      vF = min(min(q.y,1.-q.y)*8.,1.); s *= vF; vec4 m;
      if(uTipo>.5&&uTipo<1.5){ vec3 d = normalize(uVel); vec4 a = viewMatrix*vec4(p,1.), b = viewMatrix*vec4(p-d*uGrande*14.,1.); vec2 l = normalize((b.xy-a.xy)+1e-5); vec4 r = mix(a,b,position.y+.5); r.xy += vec2(-l.y,l.x)*position.x*uGrande*.42*step(aSeme.y,uQuanta); m = r; }       // pioggia: righe nel verso della caduta
      else if(uTipo>2.5&&uTipo<4.5||uTipo>7.5){ mat3 g = giraE(vec3(f*1.3,f*.9,f*.7)); m = viewMatrix*vec4(p+g*(vec3(position.xy,0.)*s),1.); }                                                                          // foglie, fogli, schegge: girano davvero
      else { m = viewMatrix*vec4(p,1.); m.xy += position.xy*s; }
      vDist = -m.z; gl_Position = projectionMatrix*m; }`;
  const POLV_F = `precision highp float; ${COMUNE} varying vec2 vU; varying float vS; varying float vF; varying float vDist; uniform float uTipo; uniform vec4 uTinte;
    void main(){ float t = uTipo; vec2 u = vU*2.; float k = vS*3.; vec3 c = k<1.?tono(uTinte.x):k<2.?tono(uTinte.y):tono(uTinte.z); float d = 1.;
      if(t<.5||t>4.5&&t<5.5) d = step(length(u),1.); else if(t>1.5&&t<2.5) d = step(abs(u.x)+abs(u.y),1.); else if(t>2.5&&t<3.5) d = step(abs(u.x)*1.7+abs(u.y),1.);
      else if(t>5.5&&t<6.5){ float r = length(u); d = step(r,1.)*step(.72,r)+step(length(u-vec2(-.3,.35)),.16); } else if(t>7.5&&t<8.5) d = step(u.y,1.-abs(u.x)*2.)*step(-.9,u.y);
      if(t>3.5&&t<4.5){ float r = fract((u.y+1.)*2.6); if(r<.32&&abs(u.x)<.72) c = tono(uTinte.w); }
      if(t>4.5&&t<5.5) d *= step(.25,fract(uTempo*.35*(.6+vS)+vS*9.)); if(d<.5) discard; gl_FragColor = vec4(c,1.); }`;
  const quadro = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  M.polvere = (L, o) => {
    o = o || {}; const n = Math.round((o.n || 200) * (M.livello >= 2 ? 1 : 0.5)), g = quadro(), r = M.caso(o.seme || o.tipo || 'polvere'), s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = r();
    g.setAttribute('aSeme', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
    const q = (o.toni || ['carta', 'chiaro', 'tinta', 'nero']).map((x) => TONI[x]); while (q.length < 4) q.push(q[0]);
    const u = Object.assign(M.uniformi(), { uTipo: { value: TIPI[o.tipo] || 0 }, uGrande: { value: o.grande || 0.3 }, uQuanta: { value: o.quanta != null ? o.quanta : 1 }, uVento: { value: o.vento != null ? o.vento : 1 }, uArea: { value: new T.Vector3(...(o.area || [60, 30, 60])) }, uCentroP: { value: new T.Vector3(...(o.centro || [0, 10, 0])) }, uVel: { value: new T.Vector3(...(o.vel || [0, -2, 0])) }, uTinte: { value: new T.Vector4(...q) } });
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: POLV_V, fragmentShader: POLV_F, side: T.DoubleSide })); m.frustumCulled = false;
    Object.defineProperty(m.userData, 'quanta', { get: () => u.uQuanta.value, set: (v) => { u.uQuanta.value = v; m.visible = v > 0.001; } });
    m.visible = u.uQuanta.value > 0.001; (o.dove || L.scena).add(m); return m;
  };
  M.TIPI_POLVERE = Object.keys(TIPI);
})(typeof window !== 'undefined' ? window : globalThis);
