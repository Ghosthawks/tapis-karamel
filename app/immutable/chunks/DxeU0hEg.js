import{Ft as e,L as t,Lt as n,M as r,Nt as i,Pt as a,R as o,Rt as s,St as c,at as l,bt as u,ct as d,g as f,gt as p,l as m,ot as h,q as g,s as _,t as v,u as y,y as b,yt as x,zt as S}from"./CWVGoYXO.js";import{a as C,f as w,i as T,n as E}from"./DEb-lXy6.js";import{t as D}from"./D09g93C7.js";var O=e=>{let t=parseInt(e.slice(1),16);return new a((t>>16)/255,(t>>8&255)/255,(t&255)/255)};function k(){let e=w(7),n=(t,n)=>{let r=Float32Array.from({length:t*n},()=>e());return(e,i)=>{let a=e/256*t,o=i/256*n,s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(e,i)=>r[i%n*t+e%t];return(p(s,c)*(1-d)+p(s+1,c)*d)*(1-f)+(p(s,c+1)*(1-d)+p(s+1,c+1)*d)*f}},r=n(3,22),i=n(5,64),a=n(90,128),s=n(5,6),c=new Float32Array(65536);for(let e=0;e<256;e++)for(let t=0;t<256;t++)c[e*256+t]=r(t,e)*.5+i(t,e)*.34+a(t,e)*.2+s(t,e)*.26;let l=new Uint32Array(65536).map((e,t)=>t).sort((e,t)=>c[e]-c[t]),u=new Uint8Array(262144);l.forEach((e,t)=>{let n=Math.round(t/65535*255);u[e*4]=u[e*4+1]=u[e*4+2]=n,u[e*4+3]=255});let d=new f(u,256,256);return d.wrapS=d.wrapT=p,d.magFilter=t,d.minFilter=o,d.generateMipmaps=!0,d.needsUpdate=!0,d}var A=`
	varying vec2 vUv;
	void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`,j=`
	precision highp float;
	uniform sampler2D tAplats, tNumeros, uBrosse, uBruit;
	uniform vec2 uTaille;
	uniform float uDpr, uGraine, uTrait, uTremble, uCasse, uGrain;
	uniform vec3 uEncre, uOmbrage;
	uniform vec4 uReserve; // le blanc laissé autour d'un objet quand sa couleur est tombée à côté ; w : 0 = la table se voit, 1 = papier
	varying vec2 vUv;

	float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
	vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
	vec4 numero(vec2 uv) { return texelFetch(tNumeros, ivec2(clamp(uv * uTaille, vec2(0.), uTaille - 1.)), 0); }
	// 1 : autre objet ; .6 : autre face du même objet ; 0 : pareil
	float ecart(vec4 a, vec4 b) { return abs(a.r - b.r) > .002 ? 1. : abs(a.g - b.g) > .01 ? .6 : 0.; }

	// Le trait passe là où le numéro change. On tâte autour du point pour savoir à quelle distance et de quel côté.
	float trait(vec2 uv, vec2 px, vec4 c0) {
		float R = (uTrait * .5 * 1.3 + .6) * uDpr;
		vec2 pas = R / uTaille;
		float trouve = 0.;
		for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; trouve = max(trouve, ecart(c0, numero(uv + vec2(cos(a), sin(a)) * pas))); }
		if (trouve == 0.) return 0.;
		vec2 vers = vec2(0.); float n = 0.; float force = 0.;
		for (int i = 0; i < 20; i++) {
			float a = float(i) * .3141593 + .16; vec2 d = vec2(cos(a), sin(a));
			float e = ecart(c0, numero(uv + d * pas));
			if (e > 0.) { vers += d; n += 1.; force = max(force, e); }
		}
		if (n == 0.) return 0.;
		float dist = R / uDpr * cos(3.1415927 * min(n / 20., .5)); // distance au milieu du trait, en pixels CSS
		vec2 milieu = px + (length(vers) > .001 ? normalize(vers) : vec2(0.)) * dist;
		vec2 g = vec2(uGraine * 5.3, uGraine * 3.1);
		float demi = uTrait * .5 * (force > .8 ? 1. : .74) * (.74 + .62 * textureLod(uBruit, (milieu + g * 9.) / 610., 0.).b);
		// le trait se casse par endroits, avec des bouts ronds
		vec2 cel = milieu / 23. + g; vec2 ic = floor(cel);
		float bord = 99.;
		for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
			vec2 c = ic + vec2(x, y); if (h(c + 23.) < .42) continue;
			bord = min(bord, length(cel - c - .12 - .76 * h2(c + 3.)) * 23. - uCasse * (.6 + .8 * h(c + 11.)));
		}
		float l = length(vec2(dist, max(0., demi - bord)));
		if (bord < 0.) l = 99.;
		float doux = .5 / uDpr + .12;
		return smoothstep(demi + doux, demi - doux, l);
	}

	void main() {
		vec2 px = vUv * uTaille / uDpr;
		// la main tremble un peu
		vec2 tremble = (texture2D(uBruit, (px + uGraine * 37.) / 300.).rg - .5) * 2. * uTremble;
		vec2 uvT = vUv + tremble * uDpr / uTaille;
		vec4 c0 = numero(uvT);
		vec4 aplat = texture2D(tAplats, vUv);
		vec3 coul = aplat.rgb;
		// l'ombre au sol, posée à la brosse : ses bords accrochent le papier
		float poil = texture2D(uBrosse, px.yx / 210.).r - .5;
		float ombre = 1. - texture2D(tNumeros, vUv + vec2(poil * 5., poil * 3.5) * uDpr / uTaille).a;
		float trame = texture2D(uBrosse, px / 190. + .37).r;
		ombre = ombre > .02 ? smoothstep(trame - .06, trame + .06, ombre * 1.14 - .04) : 0.;
		coul = mix(coul, coul * uOmbrage, ombre * (1. - aplat.a));
		coul = mix(coul, uReserve.rgb, uReserve.w * step(.003, c0.r) * (1. - aplat.a));
		float t = max(trait(uvT, px, c0), texture2D(tNumeros, uvT).b);
		float grain = h(floor(vUv * uTaille / max(1., uDpr * .5)) + uGraine);
		coul = mix(coul, uEncre + (grain - .5) * .05, t * .97);
		coul += (grain - .5) * uGrain;
		gl_FragColor = vec4(coul, 1.);
	}
`;function M(){let e=w(21),n=new Uint8Array(16384);for(let t=0;t<4;t++){let r=Float32Array.from({length:256},()=>e());for(let e=0;e<64;e++)for(let i=0;i<64;i++){let a=i/64*16,o=e/64*16,s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(e,t)=>r[t%16*16+e%16];n[(e*64+i)*4+t]=255*((p(s,c)*(1-d)+p(s+1,c)*d)*(1-f)+(p(s,c+1)*(1-d)+p(s+1,c+1)*d)*f)}}let r=new f(n,64,64);return r.wrapS=r.wrapT=p,r.magFilter=r.minFilter=t,r.needsUpdate=!0,r}function N(r,o={}){let{trait:c=2.5,decal:l=C,tremble:f=.8,casse:p=2.2,grain:_=.05,dprMax:v=2.5}=o,y=new s({canvas:r,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`low-power`});y.autoClear=!1,y.info.autoReset=!0;let b=new x;b.matrixWorldAutoUpdate=!0;let w=new h;w.matrixAutoUpdate=!0;let T={uPasse:{value:0},uBrosse:{value:k()},uLampe:{value:new a(-4.6,15,-6)},uLimite:{value:new a(1e3,1e3,1)}},E=e=>new n(4,4,{samples:e,minFilter:t,magFilter:t,generateMipmaps:!1,colorSpace:``}),D=E(4),N=E(0),P=new u({vertexShader:A,fragmentShader:j,depthTest:!1,depthWrite:!1,uniforms:{tAplats:{value:D.texture},tNumeros:{value:N.texture},uTaille:{value:new i(4,4)},uDpr:{value:1},uGraine:{value:1},uTrait:{value:c},uTremble:{value:f},uCasse:{value:p},uGrain:{value:_},uEncre:{value:new a},uOmbrage:{value:new a},uReserve:{value:new e},uBrosse:T.uBrosse,uBruit:{value:M()}}});function F({encre:e=`#1d2a22`,ombrage:t=`#b4c8c4`,reserve:n=null}={}){let r=P.uniforms,i=O(n??`#ffffff`);r.uEncre.value.copy(O(e)),r.uOmbrage.value.copy(O(t)),r.uReserve.value.set(i.x,i.y,i.z,+!!n)}F(o);let I=new g(new d(2,2),P);I.frustumCulled=!1;let L=new x;L.add(I);let R=new m,z={largeur:4,hauteur:4,dpr:1,px:80,cx:0,cy:0,H:14,recul:5.5};function B(e,t,n=Math.min(window.devicePixelRatio||1,v)){Object.assign(z,{largeur:e,hauteur:t,dpr:n}),y.setPixelRatio(n),y.setSize(e,t,!1);let r=Math.floor(e*n),i=Math.floor(t*n);D.setSize(r,i),N.setSize(r,i),P.uniforms.uTaille.value.set(r,i),P.uniforms.uDpr.value=n}function V({px:e,cx:t,cy:n,H:r=z.H,recul:i=z.recul}){Object.assign(z,{px:e,cx:t,cy:n,H:r,recul:i}),w.position.set(0,r,i),w.up.set(0,0,-1),w.lookAt(0,0,i),w.updateMatrixWorld(!0);let a=r+4,o=1/r,s=-t/e,c=(z.largeur-t)/e,l=-n/e,u=(z.hauteur-n)/e;w.projectionMatrix.makePerspective(s*o,c*o,(i-l)*o,(i-u)*o,1,a),w.projectionMatrixInverse.copy(w.projectionMatrix).invert()}let H=new a;function U(e,t,n){return H.set(e,t,n).project(w),{x:(H.x*.5+.5)*z.largeur,y:(-H.y*.5+.5)*z.hauteur}}let W=(e,t,n)=>n.set(e*2/z.largeur,-t*2/z.hauteur);function G(){T.uPasse.value=0,y.setRenderTarget(D),y.setClearColor(0,1),y.clear(!0,!0,!1),y.render(b,w),T.uPasse.value=1,y.setRenderTarget(N),y.setClearColor(0,1),y.clear(!0,!0,!1),y.render(b,w),y.setRenderTarget(null),y.render(L,R)}async function K(){y.setRenderTarget(D);let e=y.compileAsync(b,w);y.setRenderTarget(null),await Promise.all([e,y.compileAsync(L,R)])}function ee(){b.traverse(e=>{e.geometry?.dispose?.(),(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>e?.dispose?.())}),T.uBrosse.value.dispose(),P.uniforms.uBruit.value.dispose(),D.dispose(),N.dispose(),P.dispose(),I.geometry.dispose(),y.dispose(),y.forceContextLoss()}return{THREE:S,renderer:y,scene:b,camera:w,commun:T,impression:P,vue:z,decal:l,teindre:F,dimensionner:B,cadrer:V,projeter:U,enNdc:W,preparer:K,rendre:G,detruire:ee}}var P=`
	uniform float uPasse;
	uniform sampler2D uBrosse;
	uniform vec3 uLampe;
	float brosse(vec2 p) { return texture2D(uBrosse, p).r; }
	// une teinte posée à la brosse sèche : couverture 0 = rien, 1 = tout
	float coup(vec2 p, float couverture) { float b = brosse(p); float w = fwidth(b) + .02; return smoothstep(b - w, b + w, couverture * 1.06 - .02); }
	float rectRond(vec2 p, vec2 demi, float r) { vec2 q = abs(p) - demi + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
`,F=`
	attribute float aFace;
	uniform float uPasse;
	uniform vec2 uDecal;
	flat out float vFace;
	out vec3 vLocal, vMonde;
	flat out vec3 vAxe;
	void main() {
		vLocal = position;
		vFace = aFace;
		vec3 axe = aFace < .5 ? vec3(1, 0, 0) : aFace < 1.5 ? vec3(-1, 0, 0) : aFace < 2.5 ? vec3(0, 1, 0) : aFace < 3.5 ? vec3(0, -1, 0) : aFace < 4.5 ? vec3(0, 0, 1) : vec3(0, 0, -1);
		vAxe = normalize(mat3(modelMatrix) * axe);
		vec4 m = modelMatrix * vec4(position, 1.);
		vMonde = m.xyz;
		gl_Position = projectionMatrix * viewMatrix * m;
		gl_Position.xy += uDecal * gl_Position.w * (1. - uPasse);
	}
`,I=`
	${P}
	flat in float vFace;
	in vec3 vLocal, vMonde;
	flat in vec3 vAxe;
	uniform float uObjet;
	uniform float uFaces[6];
	uniform vec3 uClair, uMoyen, uOmbre;
	float points(vec2 p, int n) {
		float e = .242, r = .1;
		vec2 q = abs(p);
		float d = 9.;
		if (n == 1 || n == 3 || n == 5) d = min(d, length(p * vec2(1., 1.04)) - r * (n == 1 ? 1.25 : 1.));
		if (n == 2 || n == 3) d = min(d, min(length(p - e), length(p + e)) - r);
		if (n >= 4) d = min(d, length(q - e) - r);
		if (n == 6) d = min(d, length(vec2(q.x - e, p.y)) - r);
		return d;
	}
	void main() {
		int f = int(vFace + .5);
		vec2 uv = f < 2 ? vLocal.zy : f < 4 ? vLocal.xz : vLocal.xy;
		if (uPasse > .5) {
			float d = points(uv, int(uFaces[f] + .5));
			gl_FragColor = vec4(uObjet / 255., (vFace + 1.) / 16., smoothstep(.6, -.6, d / fwidth(d)), 1.);
			return;
		}
		float l = dot(vAxe, normalize(uLampe - vMonde));
		vec2 b = uv * .62 + vFace * .37 + uObjet * .21;
		vec3 c = mix(uClair, uMoyen, coup(b, smoothstep(.62, -.02, l)));
		c = mix(c, uOmbre, coup(b.yx * .8 + .13, smoothstep(.12, -.75, l) * .9));
		gl_FragColor = vec4(c, 1.);
	}
`,L=`vec3 deformer(vec3 p, inout vec3 n) { return p; }`,R=(e=L)=>`
	uniform vec3 uLampe;
	out vec2 vSol;
	out float vHaut;
	${e}
	void main() {
		vec3 n = vec3(0., 1., 0.), p = (modelMatrix * vec4(deformer(position, n), 1.)).xyz;
		vHaut = max(p.y, 0.);
		float t = uLampe.y / max(.5, uLampe.y - vHaut);
		vSol = uLampe.xz + (p.xz - uLampe.xz) * t;
		gl_Position = projectionMatrix * viewMatrix * vec4(vSol.x, .004, vSol.y, 1.);
	}
`,z=`
	uniform float uPasse, uHauteur;
	uniform vec3 uLimite; // demi-largeur, demi-longueur et coin du tapis : l'ombre d'un grand objet ne sort pas de la piste
	in vec2 vSol;
	in float vHaut;
	// L'ombre n'est écrite que dans la passe des numéros (4e canal) ; l'impression la pose à la brosse.
	void main() {
		vec2 q = abs(vSol) - uLimite.xy + uLimite.z;
		if (uPasse < .5 || min(max(q.x, q.y), 0.) + length(max(q, 0.)) > uLimite.z) discard;
		gl_FragColor = vec4(0., 0., 0., 1. - mix(1., .5, smoothstep(.7, 5., uHauteur))); // plus le dé est haut, plus elle est légère
	}
`,B=null;function V(){if(B)return B;let e=new v(1,1,1,4,.15),t=e.attributes.position.count;return e.setAttribute(`aFace`,new _(Float32Array.from({length:t},(e,n)=>Math.floor(n/(t/6))),1)),e.deleteAttribute(`uv`),e.deleteAttribute(`normal`),e.clearGroups(),B=e}var H={papier:[`#f6f1e6`,`#dccfae`,`#a9b89d`],sable:[`#e6b04d`,`#c98f34`,`#8d7430`],vert:[`#2f7a5f`,`#1f604c`,`#123524`]};function U(e,t,{teinte:n=`papier`}={}){let{commun:r}=e,[o,s,c]=H[n].map(O),l={...r,uDecal:{value:new i},uObjet:{value:t},uFaces:{value:[3,4,1,6,2,5]},uClair:{value:o},uMoyen:{value:s},uOmbre:{value:c}},d=new g(V(),new u({vertexShader:F,fragmentShader:I,uniforms:l})),f={...r,uHauteur:{value:.5},uLimite:{value:new a(1e3,1e3,1)}},p=new g(V(),new u({vertexShader:R(),fragmentShader:z,uniforms:f,depthTest:!1,depthWrite:!1}));return p.frustumCulled=d.frustumCulled=!1,p.renderOrder=1,d.renderOrder=3,p.matrixAutoUpdate=!1,{mesh:d,ombre:p,uniforms:l,suivre(){d.updateMatrixWorld(!0),p.matrix.copy(d.matrixWorld),p.matrixWorld.copy(d.matrixWorld),f.uHauteur.value=d.position.y},teindre(e){let t=H[e].map(O);l.uClair.value.copy(t[0]),l.uMoyen.value.copy(t[1]),l.uOmbre.value.copy(t[2])}}}var W=(e=L)=>`
	attribute float aPartie;
	uniform float uPasse;
	uniform vec2 uDecal;
	flat out int vPartie;
	out vec3 vLocal, vMonde, vNormale, vNormaleLocale;
	out vec2 vUv;
	${e}
	void main() {
		vPartie = int(aPartie + .5);
		vLocal = position;
		vUv = uv;
		vec3 n = normal, p = deformer(position, n);
		vNormaleLocale = n;
		vNormale = mat3(modelMatrix) * n;
		vec4 m = modelMatrix * vec4(p, 1.);
		vMonde = m.xyz;
		gl_Position = projectionMatrix * viewMatrix * m;
		gl_Position.xy += uDecal * gl_Position.w * (1. - uPasse);
	}
`,G=(e,t)=>`
	${P}
	flat in int vPartie;
	in vec3 vLocal, vMonde, vNormale, vNormaleLocale;
	in vec2 vUv;
	uniform float uObjet;
	// une teinte claire, moyenne ou sombre selon la lumière reçue (l : de -1 à 1), posée à la brosse
	vec3 ombrer(vec3 clair, vec3 moyen, vec3 sombre, float l, vec2 b) {
		vec3 c = mix(clair, moyen, coup(b, smoothstep(.62, -.02, l)));
		return mix(c, sombre, coup(b.yx * .8 + .13, smoothstep(.12, -.75, l) * .9));
	}
	// des points de couture : s, la distance le long du fil ; d, la distance au fil ; pas, la longueur d'un point ; demi, la demi-largeur
	float couture(float s, float d, float pas, float demi) {
		float q = max(abs(fract(s / pas) - .5) * pas - pas * .3, abs(d) - demi);
		return smoothstep(.6, -.6, q / max(fwidth(d), 1e-4));
	}
	${e}
	void main() {
		if (uPasse > .5) {
			float d = dessiner(vPartie, vLocal);
			gl_FragColor = vec4(uObjet / 255., (float(vPartie) + 1.) / 16., smoothstep(.6, -.6, d / max(fwidth(d), 1e-4)), 1.);
			return;
		}
		vec3 n = normalize(gl_FrontFacing ? vNormale : -vNormale);
		gl_FragColor = vec4(peindre(vPartie, vLocal, n, dot(n, normalize(uLampe - vMonde))), ${t?`0.`:`1.`});
	}
`;function K(e,t,n,{peinture:r,uniforms:a={},deuxFaces:o=!1,deformation:s,sol:c=!1}){let{commun:l}=e,d={...l,uDecal:{value:new i},uObjet:{value:t},...a},f=new g(n,new u({vertexShader:W(s),fragmentShader:G(r,c),uniforms:d,side:o?2:0})),p={value:0},m=new g(n,new u({vertexShader:R(s),fragmentShader:z,uniforms:{...l,...a,uHauteur:p},depthTest:!1,depthWrite:!1,side:2}));return f.frustumCulled=m.frustumCulled=!1,f.renderOrder=3,m.renderOrder=1,m.matrixAutoUpdate=!1,{mesh:f,ombre:m,uniforms:d,suivre(e=f.position.y){f.updateMatrixWorld(!0),m.matrix.copy(f.matrixWorld),m.matrixWorld.copy(f.matrixWorld),p.value=e},montrer(e){f.visible=m.visible=e},jeter(){f.removeFromParent(),m.removeFromParent(),n.dispose(),f.material.dispose(),m.material.dispose()}}}function ee(e,t=56){let n=e.map(([e,n])=>{let a=new r(n.map(([e,t])=>new i(Math.max(e,1e-4),t)),t);return a.setAttribute(`aPartie`,new _(new Float32Array(a.attributes.position.count).fill(e),1)),a}),a=D(n);return n.forEach(e=>e.dispose()),a}var te=`
	out vec2 vSol;
	void main() { vec4 m = modelMatrix * vec4(position, 1.); vSol = m.xz; gl_Position = projectionMatrix * viewMatrix * m; }
`,ne=`
	${P}
	in vec2 vSol;
	uniform vec4 uPiste;      // demi-largeur, demi-longueur, rayon des coins, épaisseur du bord
	uniform float uBord;      // hauteur du bord
	uniform vec3 uTable, uTableClair, uTableOmbre, uTapis, uTapisClair, uTapisOmbre, uPapier;
	uniform vec4 uHaricot;    // centre, rayons
	uniform vec3 uEtoiles[6];
	uniform vec4 uMarques[6]; // les chocs : x, z, âge (0 à 1, -1 = rien), force
	uniform float uRayons[6]; // le rayon de l'objet qui a frappé : les traits partent de son bord
	uniform sampler2D uDecor; // rouge : le trèfle ; bleu : le filet crème
	// des petits traits qui s'écartent d'un choc
	float eclats(vec2 p, float age, float force, float rayon, float graine) {
		float l = length(p) - max(0., rayon - .5), n = rayon > 1. ? 15. : 8.;
		float a = atan(p.y, p.x) + graine;
		float part = 6.2831853 / n, k = floor(a / part);
		float ecart = (a - (k + .5) * part) * length(p);
		float sorti = 1. - (1. - age) * (1. - age);
		float long_ = .5 + .5 * fract(sin(k * 12.9898 + graine * 7.) * 43758.5);
		float loin = (.62 + .75 * sorti) * mix(.8, 1.25, force), pres = mix(.5, loin, age * age);
		loin = mix(pres, loin, long_);
		float demi = .046 * force * (1. - age * .7);
		float d = length(vec2(ecart, max(0., max(pres + demi - l, l - loin + demi)))) - demi;
		return smoothstep(.012, -.012, d);
	}
	float etoile(vec2 p) { p = abs(p); if (p.y > p.x) p = p.yx; vec2 a = vec2(1., 0.), b = vec2(.155); vec2 ab = b - a; return (ab.x * (p.y - a.y) - ab.y * (p.x - a.x)); }
	void main() {
		if (uPasse > .5) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
		float dedans = rectRond(vSol, uPiste.xy, uPiste.z);
		float dehors = dedans - uPiste.w;
		float grosGrain = brosse(vSol * .11) - .5;
		// au-dessus du point, à la hauteur du bord, en allant vers la lampe
		vec2 versLampe = mix(vSol, uLampe.xz, uBord / uLampe.y);
		vec3 c;
		if (dedans < 0.) {
			vec4 decor = texture2D(uDecor, vSol / (uPiste.xy * 2.) + .5);
			c = uTapis + (brosse(vSol * vec2(.5, .07)) - .5) * .022; // la trame du tissu, à peine visible
			c = mix(c, uTapisClair, smoothstep(.45, .55, decor.r) * coup(vSol * .2, .93));
			c = mix(c, uPapier, decor.b * coup(vSol * .7, .86) * .8);
			float ombre = rectRond(versLampe, uPiste.xy, uPiste.z) + (brosse(vSol * .45) - .5) * .1;
			c = mix(c, uTapisOmbre, smoothstep(-.012, .012, ombre));
			for (int i = 0; i < 6; i++) { vec4 q = uMarques[i]; if (q.z >= 0.) c = mix(c, uPapier, eclats(vSol - q.xy, q.z, q.w, uRayons[i], q.x * 3.1 + q.y)); }
		} else {
			c = uTable;
			vec2 h = vSol - uHaricot.xy; float a = -.35; h = mat2(cos(a), -sin(a), sin(a), cos(a)) * h;
			c = mix(c, uTableClair, smoothstep(.01, -.01, length(h / uHaricot.zw) - 1. + grosGrain * .03));
			for (int i = 0; i < 6; i++) { vec3 e = uEtoiles[i]; if (e.z > 0.) { float d = etoile((vSol - e.xy) / e.z); c = mix(c, uPapier, smoothstep(-.02, .02, d)); } }
			float ombre = rectRond(versLampe, uPiste.xy + uPiste.w, uPiste.z + uPiste.w) + (brosse(vSol * .45) - .5) * .1;
			c = mix(c, uTableOmbre, smoothstep(.012, -.012, ombre));
		}
		gl_FragColor = vec4(c, 0.); // 0 : le sol, là où les ombres se posent
	}
`,re=`
	attribute float aPartie;
	uniform float uPasse;
	uniform vec2 uDecal;
	flat out float vPartie;
	out vec3 vMonde, vNormale;
	void main() {
		vPartie = aPartie;
		vec4 m = modelMatrix * vec4(position, 1.);
		vMonde = m.xyz;
		vNormale = mat3(modelMatrix) * normal;
		gl_Position = projectionMatrix * viewMatrix * m;
		gl_Position.xy += uDecal * gl_Position.w * (1. - uPasse);
	}
`,ie=`
	${P}
	flat in float vPartie;
	in vec3 vMonde, vNormale;
	uniform float uObjet;
	uniform vec4 uPiste;
	uniform vec3 uCuir, uCuirClair, uCuirOmbre, uFil;
	uniform float uPointe; // longueur d'un point de couture
	// abscisse curviligne le long de la couture (rectangle arrondi), pour poser des points réguliers
	float tourDuRect(vec2 p, vec2 demi, float r) {
		vec2 d = demi - r; float q = 1.5707963 * r, L = 2. * (d.x + d.y) + 2. * q; // un demi-tour
		float s = 0.; if (p.y < 0. || (p.y == 0. && p.x < 0.)) { p = -p; s = L; }
		if (p.x > d.x && p.y <= d.y) return s + p.y;                       // côté droit (bas)
		if (p.x > d.x) return s + d.y + r * atan(p.y - d.y, p.x - d.x);    // coin
		if (p.x >= -d.x) return s + d.y + q + (d.x - p.x);                 // haut
		if (p.y > d.y) return s + d.y + q + 2. * d.x + r * atan(-d.x - p.x, p.y - d.y);
		return s + d.y + 2. * q + 2. * d.x + (d.y - p.y);
	}
	void main() {
		if (uPasse > .5) { gl_FragColor = vec4(uObjet / 255., (vPartie + 1.) / 16., 0., 1.); return; }
		vec3 n = normalize(vNormale);
		float l = dot(n, normalize(uLampe - vMonde));
		vec2 b = vPartie < .5 ? vMonde.xz * vec2(.22, .4) : vec2((vMonde.x + vMonde.z) * .22, vMonde.y * .5);
		vec3 c;
		if (vPartie < .5) {
			c = mix(uCuir, uCuirClair, coup(b, .2));
			float d = rectRond(vMonde.xz, uPiste.xy + uPiste.w * .5, uPiste.z + uPiste.w * .5);
			float s = tourDuRect(vMonde.xz, uPiste.xy + uPiste.w * .5, uPiste.z + uPiste.w * .5) / uPointe;
			float point = max(abs(fract(s) - .5) * uPointe - uPointe * .3, abs(d) - .022);
			c = mix(c, uFil, smoothstep(.012, -.012, point));
		} else c = mix(uCuirClair, uCuirOmbre, coup(b, smoothstep(.55, -.1, l)));
		gl_FragColor = vec4(c, 1.);
	}
`;function ae(t,{a:n,b:r,r:o=.7,e:s=.42,h:f=.72,pointe:p=.26,teintes:m,haricot:h,etoiles:v=[]}){let{commun:y,scene:x}=t,S=Object.fromEntries(Object.entries(m).map(([e,t])=>[e,{value:O(t)}])),C={value:new e(n,r,o,s)},w=[...v];for(;w.length<6;)w.push([0,0,0]);let T=ce(n,r,o),E={value:Array.from({length:6},()=>new e(0,0,-1,0))},D={value:[0,0,0,0,0,0]},k=new g(new d(60,60).rotateX(-Math.PI/2),new u({vertexShader:te,fragmentShader:ne,uniforms:{...y,uPiste:C,uBord:{value:f},uTable:S.table,uTableClair:S.tableClair,uTableOmbre:S.tableOmbre,uTapis:S.tapis,uTapisClair:S.tapisClair,uTapisOmbre:S.tapisOmbre,uPapier:S.papier,uHaricot:{value:new e(...h??[1.5,-5,3,1.9])},uEtoiles:{value:w.map(e=>new a(...e))},uDecor:{value:T},uMarques:E,uRayons:D}}));k.renderOrder=0,x.add(k);let A=(e,t,n,r)=>(e.moveTo(-t+r,-n),e.lineTo(t-r,-n),e.absarc(t-r,-n+r,r,-Math.PI/2,0,!1),e.lineTo(t,n-r),e.absarc(t-r,n-r,r,0,Math.PI/2,!1),e.lineTo(-t+r,n),e.absarc(-t+r,n-r,r,Math.PI/2,Math.PI,!1),e.lineTo(-t,-n+r),e.absarc(-t+r,-n+r,r,Math.PI,Math.PI*1.5,!1),e),j=A(new c,n+s,r+s,o+s);j.holes.push(A(new l,n,r,o));let M=new b(j,{depth:f,bevelEnabled:!1,curveSegments:14});M.rotateX(-Math.PI/2),M.computeVertexNormals();let N=M.attributes.position,P=M.attributes.normal,F=new Float32Array(N.count);for(let e=0;e<N.count;e++)P.getY(e)>.5?F[e]=0:F[e]=N.getX(e)*P.getX(e)+N.getZ(e)*P.getZ(e)>0?2:1;M.setAttribute(`aPartie`,new _(F,1));let I={value:new i},L=2*(n+s/2-(o+s/2)+r+s/2-(o+s/2))+Math.PI*(o+s/2),R=new g(M,new u({vertexShader:re,fragmentShader:ie,uniforms:{...y,uPiste:C,uDecal:I,uObjet:{value:2},uCuir:S.cuir,uCuirClair:S.cuirClair,uCuirOmbre:S.cuirOmbre,uFil:S.fil,uPointe:{value:L/Math.round(L/p)}}}));return R.renderOrder=2,x.add(R),{uDecal:I,montrerMarques(e){E.value.forEach((t,n)=>{let r=e[n];r?t.set(r.x,r.z,r.age,r.force):t.z=-1,D.value[n]=r?.rayon??0})},retirer(){x.remove(k,R);for(let e of[k,R])e.geometry.dispose(),e.material.dispose();T.dispose()}}}function q(e,t,n=e){let r=document.createElement(`canvas`);r.width=e,r.height=n,t(r.getContext(`2d`),e,n);let i=new y(r);return i.flipY=!1,i.generateMipmaps=!0,i.minFilter=o,i}var oe=()=>q(256,(e,t)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,t);let n=t*.94/463;e.setTransform(n,0,0,n,t*.03,t*.045),e.fillStyle=`#f00`,e.fill(new Path2D(T.d))}),se={clair:`#c17b3b`,moyen:`#a4602a`,ombre:`#713e1a`,fond:`#3a1f0d`,fondClair:`#6b3a17`,fil:`#e9c67e`};function ce(e,t,n){let r=Math.round(768*t/e),i=768/(2*e),a=document.createElement(`canvas`);a.width=768,a.height=r;let s=a.getContext(`2d`);s.fillStyle=`#000`,s.fillRect(0,0,768,r);let[,,c,l]=T.vb.split(` `).map(Number),u=768*.62/c;s.save(),s.translate(384-c*u/2,r/2-l*u/2),s.scale(u,u),s.fillStyle=`#f00`,s.fill(new Path2D(T.d)),s.restore();let d=.2*i,f=Math.max(.1,n-.2)*i,p=w(5),m=[];for(let e=0;e<14;e++)m.push((1.1+1.5*p())*i*.6,(.07+.05*p())*i);s.strokeStyle=`#00f`,s.globalCompositeOperation=`lighter`,s.lineWidth=.03*i,s.setLineDash(m),s.lineCap=`round`,s.beginPath(),s.roundRect(d,d,768-2*d,r-2*d,f),s.stroke();let h=new y(a);return h.flipY=!1,h.generateMipmaps=!0,h.minFilter=o,h}var J=(e=0,t=0,n=0)=>new a(e,t,n),le=(e,t)=>e+Math.random()*(t-e),Y=(e,t,n)=>Math.max(t,Math.min(n,e)),ue=e=>e*e*(3-2*e),X={epaisseur:25,hauteur:50,coin:56},Z={hauteur:1180,recul:460};function de(e,t,n){let r=e*Z.hauteur/(Z.hauteur-n*t);return r*Z.hauteur/(Z.hauteur+n*r)}var Q={x:-390,y:1240,z:-500},fe=9,$=2.5;function pe(e,t,{teintes:n=E().piste,options:r=E().moteur,dpr:a,bord:o=X,oeil:s=Z}={}){let c=N(e,r),l={largeur:0,hauteur:0,piste:null},u={moteur:c,cadre:l,bord:o,teintes:n,px:80,a:2,b:2.6},d=null,f=``,p=[],m=[],h={x:0,y:0,vx:0,vy:0},g=0,_=0,v=16,y=0,b=0,x=!0,S=!1,C=a??Math.min(window.devicePixelRatio||1,2.5),w=C,T=0,D=0,O=()=>!!t.occupe?.()||p.length>0;function k(){if(!l.piste||!l.largeur)return;let e=u.px,{x:r,y:i,l:a,h:p}=l.piste,m=u.px=t.unite(a-2*o.epaisseur,p-2*o.epaisseur),h=o.epaisseur/m;u.a=a/2/m-h,u.b=p/2/m-h;let g=r+a/2,_=i+p/2;c.dimensionner(l.largeur,l.hauteur,w),c.cadrer({px:m,cx:g,cy:_,H:s.hauteur/m,recul:s.recul/m}),c.commun.uLampe.value.set(Q.x/m,Q.y/m,Q.z/m),c.commun.uLimite.value.set(u.a+h/2,u.b+h/2,o.coin/m);let v=[u.a,u.b,h,l.largeur,l.hauteur,g,_].map(e=>e.toFixed(3)).join();if(v!==f){f=v,d?.retirer();let e=(e,t)=>[(e-g)/m,(t-_)/m],t=l.largeur;d=ae(c,{a:u.a,b:u.b,e:h,h:o.hauteur/m,r:o.coin/m,pointe:21/m,teintes:n,haricot:[...e(t*.8,i-34),t*.36/m,Math.max(60,i*.62)/m],etoiles:[[...e(34,i-42),13/m],[...e(t-30,i-26),9/m]]}),c.enNdc(...c.decal,d.uDecal.value)}t.recadre?.(e/m),W()}function A(e){Object.assign(l,e),k(),t.pose?.(0),H()}function j(e){e!==w&&(w=e,c.dimensionner(l.largeur,l.hauteur,e))}function M(e,t,n=0){let{cx:r,cy:i,H:a,recul:o,px:s}=c.vue,l=(a-n)/a;return J((e-r)/s*l,n,o+((t-i)/s-o)*l)}function P({duree:e,pas:t,fin:n,objet:r,retard:i=0}){return new Promise(a=>{p.push({t:-i,duree:e,pas:t,objet:r,fin:()=>{n?.(),a(!0)}}),W()})}function F(e){p=p.filter(t=>!e.includes(t.objet))}function I(e,t,n,r=0){m.push({x:e,z:t,age:0,force:n,rayon:r}),W()}function L(e,t){h.vx+=e,h.vy+=t,W()}function R(t){let n=h;if(n.x||n.y||n.vx||n.vy){for(let e=t;e>0;e-=.004){let t=Math.min(.004,e);n.vx+=(-n.x*2600-n.vx*42)*t,n.vy+=(-n.y*2600-n.vy*42)*t,n.x+=n.vx*t,n.y+=n.vy*t}Math.abs(n.x)+Math.abs(n.y)<.15&&Math.abs(n.vx)+Math.abs(n.vy)<6&&(n.x=n.y=n.vx=n.vy=0),e.style.translate=n.x||n.y?`${Y(n.x,-7,7).toFixed(1)}px ${Y(n.y,-7,7).toFixed(1)}px`:``}}let z=new i;function B(e,t,n=fe){let r=c.projeter(e.p.x,e.p.y,e.p.z);t>0&&e.ecran?(z.set((e.ecran.x-r.x)/t*.009,(e.ecran.y-r.y)/t*.009),z.length()>n&&z.setLength(n),e.decal.lerp(z,1-Math.exp(-t*30))):t||e.decal.set(0,0),e.ecran=r,c.enNdc(c.decal[0]+e.decal.x,c.decal[1]+e.decal.y,e.uniforms.uDecal.value)}function V(e){t.avance?.(e);for(let t of[...p])t.t+=e,t.t<0||(t.pas(Math.min(1,t.t/t.duree)),t.t>=t.duree&&(p=p.filter(e=>e!==t),t.fin()));t.pose?.(e),R(e);for(let t of m)t.age+=e/.34;m=m.filter(e=>e.age<1).slice(-6),d?.montrerMarques(m),y+=e,y>.1&&(y=0,c.impression.uniforms.uGraine.value=1+Math.floor(Math.random()*60)),b=O()||m.length||h.vx||h.vy?0:b+e}function H(){d&&c.rendre()}function U(e){if(g=0,!x)return;let t=_?e-_:16,n=O();_=e;let r=Math.min(t,Math.max(50,Math.min(160,v)));v=t,n&&(t<150||r===t)&&(T++,t>21&&D++,T>=14&&(D>5&&($=Math.max(1.25,Math.min($,C)*(D>11?.6:.78))),T=D=0)),j(n?Math.min($,C):C),V(Math.max(.001,r/1e3)),H(),b<.22?g=requestAnimationFrame(U):_=0}function W(){b=0,!g&&x&&!S&&(g=requestAnimationFrame(U))}let G=()=>W();e.addEventListener(`webglcontextrestored`,G);function K(){x=!1,cancelAnimationFrame(g),e.removeEventListener(`webglcontextrestored`,G),c.detruire()}return Object.assign(u,{recadrer:k,dimensionner:A,sousLeDoigt:M,animer:P,oublier:F,marquer:I,pousser:L,suivreCouleur:B,avancer:V,rendre:H,reveiller:W,detruire:K,occupe:O,preparer:c.preparer,piloter(){S=!0,cancelAnimationFrame(g),g=0}})}export{pe as a,se as c,q as d,oe as f,O as h,Y as i,U as l,N as m,J as n,ue as o,ee as p,le as r,de as s,X as t,K as u};