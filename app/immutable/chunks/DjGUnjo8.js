import{Ft as e,Nt as t,Pt as n,pt as r}from"./CWVGoYXO.js";import{t as i}from"./D09g93C7.js";import{r as a}from"./DEb-lXy6.js";import{a as o,h as s,i as ee,n as c,o as te,p as l,s as ne,u}from"./DxeU0hEg.js";import{i as d,n as f,r as p,t as m}from"./DJr6LpQ0.js";var h=.21,g=1.17,_=.62,v=(m+h)*Math.sin(_)+g*Math.cos(_)*.82,y=Math.PI;function b(){let e=[];for(let t=0;t<=48;t++){let n=-m+2*m*t/48;e.push([d(n)+f,n])}let t=[[1.0999999999999999,m],[g,m+.05],[g,m+h-.05],[1.0999999999999999,m+h]],n=e=>e.map(([e,t])=>[e,-t]).reverse(),r=l([[0,e],[4,[[0,m],[1.0999999999999999,m]]],[2,t],[1,[[1.0999999999999999,m+h],[0,m+h]]],[4,n([[0,m],[1.0999999999999999,m]])],[2,n(t)],[1,n([[1.0999999999999999,m+h],[0,m+h]])]],72),a=e=>l([[3,[[.115,-m],[.115,-m+.1],[.07,-m+.17],[.07,-.16],[.1,-.06],[.1,.06],[.07,.16],[.07,m-.17],[.115,m-.1],[.115,m]]]],18).translate(e,0,0);return i([r,a(-1.17+.14),a(1.0299999999999998)])}var x=`
	uniform vec3 uBoisClair, uBois, uBoisOmbre, uPied;
	uniform vec3 uVerre, uVerreClair, uVerreOmbre, uSable, uSableClair, uSableOmbre;
	uniform vec2 uBas; // la direction vers le bas, vue du sablier
	uniform vec4 uNiveaux; // le sable de chaque bulbe : jusqu'où il monte, et la pente de sa surface (y positif, puis négatif)
	uniform vec3 uJet; // le filet de sable : où il commence, où il finit (en partant du goulot), et un nombre qui change dix fois par seconde
	float haut(vec3 p) { return -dot(p.xy, uBas); }
	float cote(vec3 p) { return dot(p.xy, vec2(-uBas.y, uBas.x)); }
	// la distance à la surface du sable : négative dans le sable
	float surface(vec3 p) {
		vec2 k = p.y > 0. ? uNiveaux.xy : uNiveaux.zw;
		float q = cote(p), grain = (brosse(vec2(q * .55, k.x * .4)) - .5) * .05;
		return (haut(p) - k.x - k.y * abs(q)) / sqrt(1. + k.y * k.y) + grain;
	}
	float dedans(vec3 p) { return length(p.xz) - abs(p.x) - ${f.toFixed(3)}; } // positif : à l'intérieur du verre
	float filet(vec3 p) {
		float y = -haut(p), q = cote(p) + (brosse(vec2(y * .5, uJet.z * .37)) - .5) * .05;
		float w = .032 + .012 * brosse(vec2(y * .3 + uJet.z, .5));
		return max(abs(q) - w, max(uJet.x - y, y - uJet.y));
	}
	float grains(vec3 p) {
		float d = 1., bas = uBas.y < 0. ? uNiveaux.z : uNiveaux.x; // le sommet du tas
		for (int i = 0; i < 5; i++) {
			float k = float(i) * 7.3 + uJet.z * 13.7;
			vec2 c = vec2(fract(sin(k) * 437.5) - .5, fract(sin(k * 1.7) * 291.3)) * vec2(.62, .2);
			d = min(d, length(vec2(cote(p), haut(p)) - vec2(c.x, bas + .05 + c.y - abs(c.x) * .2)) - .021);
		}
		return d;
	}
	float dessiner(int partie, vec3 p) {
		float e = dedans(p), s = surface(p);
		float trait = e < 0. ? 1. : abs(s) - .017;
		return partie == 0 ? trait : 1.;
	}
	vec3 peindre(int partie, vec3 p, vec3 n, float l) {
		vec2 b = vec2(p.x * .8 + p.z * .3, p.y * .3);
		vec3 c = partie == 3 ? ombrer(uPied, uPied, uBois, l, b) : ombrer(uBoisClair, uBois, uBoisOmbre, l, vec2(atan(p.z, p.x) * .5, p.y * .6));
		if (partie == 1 || partie == 4) c = mix(partie == 4 ? uBoisOmbre : uBois, partie == 4 ? uBois : uBoisClair, coup(p.xz * vec2(.22, .75), .34));
		if (partie == 0) {
			float s = surface(p), e = dedans(p);
			float f = filet(p), r = length(p.xz);
			c = mix(uVerre, uVerreOmbre, coup(b, smoothstep(.1, 1., n.x) * .7));
			vec3 sable = mix(uSable, uSableOmbre, coup(vec2(cote(p) * .7, haut(p) * .5), smoothstep(-.1, 1., dot(n, vec3(.8, 0., .45))) * .75 + .08));
			sable = mix(sable, uSableClair, coup(vec2(cote(p) * .6 + .4, haut(p) * .4), smoothstep(.05, .9, dot(n, vec3(-.75, .35, -.5))) * .6));
			float a = fwidth(s) * .7, w = fwidth(e) * .7, j = fwidth(f) * .7;
			float plein = smoothstep(a, -a, s);
			plein = max(plein, smoothstep(j, -j, f));
			if (uJet.y > 1. && uJet.x < .5) plein = max(plein, smoothstep(.008, -.008, grains(p)));
			c = mix(c, sable, plein * smoothstep(-w, w, e));
			// le reflet du verre reste du côté de la lampe, même quand le sablier tourne
			float reflet = dot(n, normalize(vec3(-.74, .62, -.3)));
			c = mix(c, uVerreClair, smoothstep(.958, .972, reflet) * (.82 - .25 * plein));
		}
		return c;
	}
`;function S(i,{surBruit:l=()=>{},calme:d=()=>!1,...f}={}){let g=0,S=0,C=0,w=0,T=0,E=0,D=0,O=0,k=-.36,A=null,j=0,M=1e9,N=null,P=[],F=0,I=0,L=o(i,{unite:(e,t)=>ne(Math.max(34,Math.min(e/3.75,t/4.25)),80,2*v),recadre(){let{H:e,recul:t}=L.moteur.vue;g=t*v/e},avance(e){if(N){let t=S;S+=(N.but-S)*(1-Math.exp(-e*26)),C=(S-t)/Math.max(e,.004)}else if(V()){for(let t=e;t>0;t-=.004){let e=Math.min(.004,t);C+=((T-S)*84-C*12.6)*e,S+=C*e}Math.abs(T-S)<.13&&X(),Math.abs(T-S)<.0015&&Math.abs(C)<.02&&(S=T,C=0)}let t=Math.min(1,Math.abs(C)/5+(N?.5:0));E+=(t-E)*(1-Math.exp(-e*(t>E?16:11))),E<.002&&(E=0),ae(e)},pose(e){W.objet.mesh.quaternion.setFromAxisAngle(re,_-Math.PI/2).multiply(B.setFromAxisAngle(ie,S)),W.p.set(0,v+.75*E,g),W.objet.suivre(2.6+1.2*E);let t=[-Math.sin(S),-Math.cos(S)],n=W.uniforms;n.uBas.value.set(...t);let r=p(1,D,t,O),i=p(-1,1-D,t,k);n.uNiveaux.value.set(r,O,i,k);let a=e=>Math.min(m*1.02,4.6*e*e+.4*e);n.uJet.value.set(M<1e8?a(j-M):0,A||M<1e8?a(j):0,I),L.suivreCouleur(W,e,6)},occupe:()=>!!N||V()||E>0||M<1e8&&j-M<.7},{bord:{epaisseur:15,hauteur:16,coin:40},...f}),{moteur:R,teintes:z}=L,re=c(1,0,0),ie=c(0,0,1),B=new r,V=()=>S!==T||C!==0,H=(e,t,n)=>({value:s(a(e,t,n))}),U=u(R,3,b(),{peinture:x,uniforms:{uBoisClair:{value:s(`#bf7838`)},uBois:{value:s(`#a4602a`)},uBoisOmbre:{value:s(`#6f3c18`)},uPied:{value:s(`#cf8d45`)},uVerre:H(z.tapis,`#f4efe4`,.34),uVerreClair:H(z.tapis,`#f4efe4`,.9),uVerreOmbre:H(z.tapis,`#f4efe4`,.16),uSable:{value:s(`#e6b04d`)},uSableClair:{value:s(`#f3cf85`)},uSableOmbre:{value:s(`#c8892f`)},uBas:{value:new t(0,-1)},uNiveaux:{value:new e(-9,0,-9,0)},uJet:{value:new n}}}),W={objet:U,uniforms:U.uniforms,p:U.mesh.position,decal:new t,ecran:null};R.scene.add(U.ombre,U.mesh);let G=()=>Math.cos(w)>0?D:1-D;function K(e){D=Math.cos(w)>0?e:1-e}function ae(e){let t=Math.abs(C)>.6||Math.abs(Math.cos(S))<.93;A&&!t?(K(ee(A(),0,1)),j+=e):M<1e8&&(j+=e);let n=(t,n,r)=>t+(n-t)*(1-Math.exp(-e*r)),r=Math.cos(S)>0,i=t?0:A?.34:null,a=t?0:A?-.42:null;i!==null&&(O=n(O,r?i:a,t?16:r?.9:2.2),k=n(k,r?a:i,t?16:r?2.2:.9))}function q(e=null){clearInterval(F),e?(A=e,j=0,M=1e9,F=setInterval(oe,d()?1e3:90)):A&&(A=null,M=j),L.reveiller()}let J=0;function oe(){let e=performance.now(),t=Math.min(1,(e-J)/1e3||.09);J=e,I=(I+1)%97,L.occupe()||document.hidden||(L.avancer(t),L.rendre())}let Y=!0;function X(){Y||(Y=!0,l(`pose`,10),L.pousser(0,60));let e=P;P=[];for(let t of e)t()}function Z(e,t=0){return T=e,C+=t,V()?(Y=!1,l(`tourne`,10),d()?(S=T,C=0,O=k=0,X(),L.avancer(.016),L.rendre(),Promise.resolve()):(L.reveiller(),new Promise(e=>P.push(e)))):Promise.resolve()}function se(e=-1){return Q&&le(),w+=y*e,Z(w)}let Q=!1;function ce(){q(null);let e=G();if(w=Math.round(T/y)*y,T=w,d())return S=w,K(0),L.reveiller();Q=!0,L.oublier([W]),L.animer({duree:.35,objet:W,pas:t=>K(e*(1-te(t))),fin:()=>Q=!1})}function le(){Q=!1,L.oublier([W]),K(0)}let ue=e=>Z(e?w-y/2:w);function de(){d()||(C+=7,L.reveiller())}let $=e=>{let t=L.sousLeDoigt(e.x,e.y,v);return{x:t.x,y:-(t.z-g)}};function fe(e){N={...$(e),but:S,depart:S,cible:T},L.reveiller()}function pe(e){if(!N)return;let t=$(e),n=Math.max(t.x*t.x+t.y*t.y,.3);N.but+=(N.x*(t.y-N.y)-N.y*(t.x-N.x))/n,N.x=t.x,N.y=t.y}function me(){let e=N.but,{depart:t,cible:n}=N,r=e-t,i=Math.abs(C)>3.2&&r*C>0;N=null;let a=y*(i?C>0?Math.ceil(e/y):Math.floor(e/y):Math.round(e/y+Math.sign(r)*.2));if(Math.abs(r)<.35&&!i||Math.abs(a-t)<.1)return T=n,Y=Math.abs(e-n)<.3,L.reveiller(),{quoi:`rien`};let o=Math.abs(Math.round((a-w)/y))%2==0;return w=a,{quoi:o?`meme`:`retourne`,pose:Z(w)}}function he(e){let t=$(e),n=Math.cos(S),r=Math.sin(S),i=t.x*n+t.y*r,a=-t.x*r+t.y*n;return Math.abs(i)<1.52&&Math.abs(a)<1.3+h+.35}return{regler(e){K(e),L.reveiller()},couler:q,retourner:se,coucher:ue,trembler:de,prendre:fe,suivre:pe,lacher:me,surLui:he,enHaut:G,vider:ce,dimensionner:L.dimensionner,avancer:L.avancer,rendre:L.rendre,piloter:L.piloter,preparer:L.preparer,reveiller:L.reveiller,detruire(){clearInterval(F),L.detruire()},get px(){return L.px},get tourne(){return!!N||Math.abs(T-S)>.13},moteur:R}}export{v as HAUT_SABLIER,x as PEINTURE_SABLIER,_ as PENCHE_SABLIER,S as creerSablier,b as formeSablier};