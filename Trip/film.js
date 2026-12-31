// 底片相機。按了相機才載入，所有效果都在這支手機上算，畫面不會送出去。
// 每一台相機是一種調色（自己調的，不是模仿哪一款底片），圖示和主角是同一種手繪線。這個檔案是公開的，不要寫行程
(()=>{
// gain 亮部、lift 暗部、gam 中間調的顏色；con 對比、sat 彩度、fade 褪色、vig 暗角、hal 光暈和 halc 光暈的顏色、gra 顆粒、sof 鏡頭的軟、flash 閃光、leak 漏光
const FILMS=[
{id:'day',n:'日常',c:'#d9c18c',gain:[1.050,1.010,.930],lift:[.020,.024,.006],gam:[1.040,1.010,.960],con:.32,sat:.92,fade:.055,vig:.26,hal:.30,halc:[1,.62,.36],gra:.075,sof:.35,leak:.16},
{id:'milk',n:'奶油',c:'#f3b7c0',gain:[1.060,1.020,.985],lift:[.056,.042,.046],gam:[1.300,1.250,1.230],con:.20,sat:.80,fade:.075,vig:.08,hal:.42,halc:[1,.80,.74],gra:.055,sof:.60,leak:.10},
{id:'sea',n:'海風',c:'#8fb9cf',gain:[.960,1.010,1.030],lift:[.004,.026,.046],gam:[.960,1.030,1.060],con:.30,sat:.88,fade:.05,vig:.24,hal:.24,halc:[.92,.86,1],gra:.075,sof:.35,leak:.08},
{id:'neon',n:'霓虹',c:'#4a4453',gain:[1.030,1,1.020],lift:[.004,.022,.040],gam:[.980,1,1.050],con:.44,sat:1.080,fade:.035,vig:.34,hal:1.500,halc:[1,.24,.10],gra:.115,sof:.40,leak:0},
{id:'flash',n:'閃光',c:'#ee9a62',gain:[1.060,1.030,.920],lift:[.010,.020,.004],gam:[1.040,1.040,.960],con:.62,sat:1.020,fade:.04,vig:.62,hal:.22,halc:[1,.74,.5],gra:.10,sof:.50,flash:.42,leak:.40},
{id:'mono',n:'黑白',c:'#b9b4ab',gain:[1.020,1.010,.985],lift:[.012,.010,.008],gam:[1,1,1],con:.52,sat:0,fade:.04,vig:.32,hal:.34,halc:[1,1,1],gra:.15,sof:.35,leak:0},
{id:'frame',n:'白框',c:'#f6f1e7',gain:[1.040,1.020,.960],lift:[.026,.042,.058],gam:[1.180,1.160,1.110],con:.34,sat:.88,fade:.075,vig:.26,hal:.34,halc:[1,.84,.66],gra:.05,sof:.75,leak:0,frame:true}];
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',HD='precision highp float;varying vec2 v;uniform sampler2D u,b;uniform vec4 C;uniform vec2 R;vec3 T(vec2 p){p=clamp(p,0.,1.);return texture2D(u,C.xy+vec2(p.x,1.-p.y)*C.zw).rgb;}';
const F1=HD+'uniform float th;void main(){vec3 s=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 c=T(v+(vec2(float(x),float(y))-1.500)/4./R);float l=max(max(c.r,c.g),c.b);s+=c*smoothstep(th,1.,l);}gl_FragColor=vec4(s/16.,1.);}';
const F2='precision highp float;varying vec2 v;uniform sampler2D u;uniform vec2 d;void main(){vec3 s=texture2D(u,v).rgb*.196;float w[4];w[0]=.176;w[1]=.121;w[2]=.066;w[3]=.039;for(int i=0;i<4;i++){vec2 o=d*(float(i)+1.);s+=(texture2D(u,v+o).rgb+texture2D(u,v-o).rgb)*w[i];}gl_FragColor=vec4(s,1.);}';
const F3=HD+`uniform float seed,con,sat,fade,vig,hal,gra,sof,flash,leak;uniform vec3 gain,lift,gam,halc;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.330);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 e=1./R,q=(v-.5)*vec2(min(1.,R.x/R.y),min(1.,R.y/R.x))*2.;float k=R.y/1440.;if(R.x>R.y)k=R.x/1440.;vec3 c=T(v);
c=mix(c,(T(v+e*k*vec2(1.700,.6))+T(v+e*k*vec2(-.6,1.700))+T(v+e*k*vec2(-1.700,-.6))+T(v+e*k*vec2(.6,-1.700)))*.25,sof);
float r=dot(q,q);c*=1.+flash*(1.-smoothstep(0.,1.100,r));
c=min(c,1.);vec3 g=texture2D(b,v).rgb*(1.-.86*smoothstep(.30,.80,dot(c,vec3(.333))));c=1.-(1.-c)*(1.-clamp(g*halc*hal,0.,1.));
c=c*gain+lift*(1.-c);c=pow(max(c,0.),1./gam);c=mix(c,c*c*(3.-2.*c),con);
float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);if(sat==0.)c*=gain;
c*=1.-vig*smoothstep(.25,1.700,r);
if(leak>0.){float s=step(.5,fract(seed*7.130)),x=mix(v.x,1.-v.x,s),w=n(vec2(v.y*2.200+seed*9.,seed*3.))*.55+.08;float a=exp(-x/max(w*.42,.02))*(.55+.45*n(vec2(v.y*3.,seed*5.)));c=1.-(1.-c)*(1.-vec3(1.,.42,.12)*a*leak);}
vec2 P=v*R/k;float z=(n(P/1.900+seed*91.)+n(P/1.050+seed*37.)*.8)/1.800-.5;vec3 y=vec3(n(P/2.100+seed*13.),n(P/2.100+seed*53.),n(P/2.100+seed*71.))-.5;
c+=(z*1.600+y*.5*step(.01,sat))*gra*(1.250-l*.75);c=c*(1.-fade)+fade*vec3(.86,.82,.80);
gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
// 一塊畫布：來源（影片或照片）進去，底片出來
const lab=cv=>{const g=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});if(!g)throw new Error('webgl');
 const S=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x)||'shader');return x},
 P=f=>{const p=g.createProgram(),l={};g.attachShader(p,S(g.VERTEX_SHADER,VS));g.attachShader(p,S(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'a');g.linkProgram(p);return{p,at:n=>l[n]===undefined?l[n]=g.getUniformLocation(p,n):l[n]}},
 X=(w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);if(!w)return{t};g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}};
 const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const p1=P(F1),p2=P(F2),p3=P(F3),src=X(),A=X(108,144),B=X(108,144);let sw=0,sh=0;
 const to=(o,w,h)=>{g.bindFramebuffer(g.FRAMEBUFFER,o);g.viewport(0,0,w,h)},tri=()=>g.drawArrays(g.TRIANGLES,0,3),bind=(i,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)};
 return{load(s,w,h){bind(0,src.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s);sw=w;sh=h},
 draw(f,W,H,o={}){if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const a=W/H,s=sw/sh,cw=s>a?a/s:1,ch=s>a?1:s/a,C=o.mirror?[.5+cw/2,.5-ch/2,-cw,ch]:[.5-cw/2,.5-ch/2,cw,ch];
  const u=(p,m)=>{g.useProgram(p.p);for(const n in m){const v=m[n],l=p.at(n);if(typeof v==='number')g.uniform1f(l,v);else if(v.length===2)g.uniform2fv(l,v);else if(v.length===3)g.uniform3fv(l,v);else g.uniform4fv(l,v)}};
  bind(0,src.t);u(p1,{C,R:[A.w,A.h],th:.62});g.uniform1i(p1.at('u'),0);to(A.f,A.w,A.h);tri();
  for(let i=0;i<3;i++){const r=1+i*.9;bind(0,A.t);u(p2,{d:[r/A.w,0]});g.uniform1i(p2.at('u'),0);to(B.f,B.w,B.h);tri();bind(0,B.t);u(p2,{d:[0,r/A.h]});to(A.f,A.w,A.h);tri()}
  bind(1,A.t);bind(0,src.t);u(p3,{C,R:[W,H],seed:o.seed||.37,con:f.con,sat:f.sat,fade:f.fade,vig:f.vig,hal:f.hal,gra:f.gra,sof:f.sof,flash:f.flash||0,leak:o.leak||0,gain:f.gain,lift:f.lift,gam:f.gam,halc:f.halc});g.uniform1i(p3.at('u'),0);g.uniform1i(p3.at('b'),1);to(null,W,H);tri()},
 end(){const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}};
// 右下角的日期：老相機那種一段一段的橘色數字
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},LN={a:[0,0,1,0],b:[1,0,1,1],c:[1,1,1,2],d:[0,2,1,2],e:[0,1,0,2],f:[0,0,0,1],g:[0,1,1,1]};
const stamp=(x,d,X,Y,h)=>{const w=h*.5,t="'"+d.slice(2,4)+' '+ +d.slice(5,7)+' '+ +d.slice(8),adv=c=>c===' '?w*.95:c==="'"?w*.62:w*1.560;let p=X-[...t].reduce((s,c)=>s+adv(c),0)+w*.5;x.save();x.lineWidth=h*.135;x.lineCap='butt';
 for(const[col,blur,al]of[['#ff5a14',h*.55,.75],['#ff7d33',h*.2,1],['#ffb27a',0,.55]]){x.strokeStyle=col;x.globalAlpha=al;x.shadowColor='#ff4a0a';x.shadowBlur=blur;if(!blur)x.lineWidth=h*.05;let q=p;for(const c of t){x.beginPath();if(c==="'"){x.moveTo(q+w*.24,Y-h);x.lineTo(q+w*.16,Y-h*.72)}else for(const k of SEG[c]||''){const[a,b,e,f]=LN[k],m=.13,hz=b===f,k1=(u,v)=>[q+u*w-(v*h/2-h)*.1,Y-h+v*h/2];x.moveTo(...k1(a+(hz?m:0),b+(hz?0:m/1.500)));x.lineTo(...k1(e-(hz?m:0),f-(hz?0:m/1.500)))}x.stroke();q+=adv(c)}}x.restore()};
// 灰塵和刮痕，很淡，每張不一樣
const dust=(x,W,H,rnd)=>{x.save();x.strokeStyle=x.fillStyle='#fffaf0';for(let i=0,n=2+rnd()*5|0;i<n;i++){x.globalAlpha=.12+rnd()*.3;const a=rnd()*W,b=rnd()*H,r=W*(.0006+rnd()*.0012);if(rnd()<.75){x.beginPath();x.arc(a,b,r,0,7);x.fill()}else{x.lineWidth=W*.0007;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+W*.01*(rnd()-.5)*3,b+W*.014,a+W*.012*(rnd()-.5)*3,b+W*.03*rnd());x.stroke()}}x.restore()};
// 洗成一張照片：最長 1440。白框的照片印在白紙上
const geo=(f,land)=>{const W=land?1440:1080,H=land?1080:1440;return f.frame?land?[W,H,72,60,W-144,H-240]:[W,H,66,66,W-132,H-306]:[W,H,0,0,W,H]};
const develop=(L,cv,f,land,o)=>{const[W,H,x0,y0,w,h]=geo(f,land),rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1+(o.seed*2e9|0));
 L.draw(f,w,h,{...o,leak:f.leak&&rnd()<.45?f.leak*(1.200+rnd()*1.800):0});const c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;if(f.frame){x.fillStyle='#f7f3ea';x.fillRect(0,0,W,H);x.save();x.shadowColor='#0004';x.shadowBlur=5;x.fillStyle='#d8d2c6';x.fillRect(x0,y0,w,h);x.restore()}x.drawImage(cv,x0,y0,w,h);if(!f.frame)dust(x,W,H,rnd);if(o.date){const s=Math.max(w,h)*.030;stamp(x,o.date,x0+w-s*1.500,y0+h-s*1.500,s)}return c};
// 相機的圖示
const K='#41342a',pth=(d,f,w=1.800)=>`<path d="${d}" fill="${f||'none'}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,ring=(x,y,r,c='#5b5048')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf8" stroke="${K}" stroke-width="1.800"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="${c}"/><circle cx="${x-r*.24}" cy="${y-r*.26}" r="${r*.17}" fill="#fff"/>`;
const BD='M5.500 15.500c14-1.300 31-1.300 45 0 1.300 9 1.300 18 0 27-14 1.300-31 1.300-45 0-1.300-9-1.300-18 0-27z';
const icon=f=>`<svg viewBox="0 0 56 48" aria-hidden="true">${{day:pth('M17 14.500c.3-4 1-6 3-6h14c2 0 2.700 2 3 6z','#fffdf8')+pth(BD,f.c)+pth('M5 22.500c15 1 31 1 46 0')+ring(28,30,9.500)+pth('M43 18.500h4v3h-4z','#fffdf8',1.300)+pth('M9 14.500v-2.500h5v2.500','#fffdf8',1.500),
milk:pth(BD,f.c)+ring(20,29,8.500)+pth('M35 20h11v7H35z','#fffdf8',1.500)+pth('M36 36h9',null,1.500)+pth('M41 14v-2.500h6V14','#fffdf8',1.500),
sea:pth('M9 14.500l2.500-5h9l2.500 5z',f.c)+pth(BD,f.c)+ring(33,29,9.500)+pth('M9 21h8v5H9z','#fffdf8',1.500),
neon:pth('M19 14.500l4-6.500h10l4 6.500z','#6a6276')+pth(BD,f.c)+ring(28,29,10,'#c8473a')+pth('M42 20h5',null,2),
flash:pth(BD,f.c)+pth('M9 19h17v8H9z','#fff6d8',1.500)+ring(38,30,7.500)+pth('M9 33c6 .7 12 .7 18 0M9 37.500c5 .5 9 .5 13 0',null,1.400)+pth('M33 14v-2.500h6V14','#fffdf8',1.500),
mono:pth('M20 14.500c.5-4.500 1.500-7 3-7h10c1.500 0 2.500 2.500 3 7z','#8d877e')+pth(BD,f.c)+pth('M5 21.500c15 1 31 1 46 0v14c-15 1-31 1-46 0z','#6b655d')+ring(28,28.500,9.500),
frame:pth('M10 12c12-1.200 24-1.200 36 0 1 4 2 7 5 9 1 7 1 14 0 21-15 1.300-31 1.300-46 0-1-7-1-14 0-21 3-2 4-5 5-9z',f.c)+ring(28,25,8.500)+pth('M14 17h6v4h-6z','#fff6d8',1.300)+pth('M11 38.500c11 .8 23 .8 34 0',null,2.200)}[f.id]}</svg>`;
const CSS=`#cam{border:0;padding:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;background:#0f0e0c;color:#fff;overflow:hidden}#cam::backdrop{background:#0f0e0c}
#cam[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto auto}#cam button{color:#fff}
.k-t{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top) + 2px) 8px 2px}.k-t span{flex:1}.k-t button{min-width:46px;height:46px;display:grid;place-content:center;font-size:13px;opacity:.6}.k-t button[aria-pressed=true],.k-t [data-k=x]{opacity:1}.k-t svg,.k-b svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.600;stroke-linecap:round;stroke-linejoin:round}#cam [data-k=stamp]{font-variant-numeric:tabular-nums;padding:2px 6px 0}#cam [data-k=stamp][aria-pressed=true]{color:#ff8c4a}
.k-v{position:relative;display:grid;place-items:center;overflow:hidden}.k-v video{position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none}.k-p{position:relative;border-radius:10px;overflow:hidden}.k-p canvas{position:absolute;display:block;background:#1c1a17}.k-p .k-d{background:none}.k-p.fr{border-radius:3px;background:#f7f3ea}.k-v.sn .k-p{animation:sn .22s}@keyframes sn{0%,40%{opacity:0}}
.k-n{position:absolute;font:700 120px/1 ui-rounded,-apple-system,sans-serif;text-shadow:0 2px 30px #000a;pointer-events:none}.k-m{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:0 34px;text-align:center;font-size:15px;color:#fffc}.k-m button,.k-b .sv{min-height:44px;padding:0 20px;border-radius:10px;background:#e0cfa5;color:#2e2a25!important;font-size:15px;font-weight:600}
.k-c{display:flex;gap:2px;overflow-x:auto;padding:10px 12px 0;scrollbar-width:none}.k-c::-webkit-scrollbar{display:none}.k-c button{flex:0 0 68px;display:grid;justify-items:center;gap:2px;padding:6px 0;font-size:12px;opacity:.5}.k-c button:first-child{margin-left:auto}.k-c button:last-child{margin-right:auto}.k-c svg{width:46px;height:40px}.k-c [aria-checked=true]{opacity:1;font-weight:600}
.k-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;justify-items:center;padding:8px 20px calc(env(safe-area-inset-bottom) + 18px)}.k-b>*{grid-row:1;grid-column:1}.k-b .sh,.k-b .sv{grid-column:2}.k-b .rd{grid-column:3}.k-b .sh{width:74px;height:74px;border-radius:50%;border:4px solid #fff;background:#e0cfa5;background-clip:content-box;padding:4px;transition:transform .12s}.k-b .sh:active{transform:scale(.92)}.k-b .sh:disabled{opacity:.4}
.k-l{width:45px;height:60px;border-radius:7px;background:#fff2 center/cover;transition:transform .3s cubic-bezier(.3,1.500,.5,1)}.k-l.nw{transform:scale(1.200)}.k-b .rd{width:50px;height:50px;display:grid;place-content:center}
@media(orientation:landscape) and (max-height:520px){#cam[open]{grid-template:minmax(0,1fr)/auto minmax(0,1fr) auto auto}.k-t{flex-direction:column;padding:12px}.k-b{grid-template:1fr auto 1fr/auto;padding:12px max(12px,env(safe-area-inset-right)) 12px 12px}.k-b .sh,.k-b .sv{grid-area:2/1}.k-b .rd{grid-area:3/1}.k-c{flex-direction:column;overflow:hidden auto;padding:8px 0}.k-c button{flex:none;width:68px}}
@media(prefers-reduced-motion:reduce){.k-v.sn .k-p{animation:none}}`;
const I={rot:'<path d="M12.500 5.500a7.300 7.300 0 1 1-7.100 5.600M12.500 2.500v6l-4-3z"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',timer:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.800M9.500 2.800h5"/>',torch:'<path d="M13 2.800L5.500 13.500h5.700l-1 7.700L18 10.500h-6z"/>',flip:'<path d="M4.500 11a7.600 7.600 0 0 1 13-4.200l2 2M19.500 13a7.600 7.600 0 0 1-13 4.200l-2-2M19.800 4.500v4.300h-4.300M4.200 19.500v-4.300h4.300"/>'},sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
let cfg={film:'day',stamp:true,timer:0,face:'environment'};try{cfg={...cfg,...JSON.parse(localStorage.getItem('trip-cam'))}}catch(x){}
const keep=()=>{try{localStorage.setItem('trip-cam',JSON.stringify(cfg))}catch(x){}};
const wait=t=>new Promise(r=>setTimeout(r,t)),today=()=>{const n=new Date(),p=v=>String(v).padStart(2,'0');return`${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}`};
// o.still：替一張現成的照片套底片 {blob,date}。o.save(ArrayBuffer)：存一張，回傳縮圖網址。o.last：縮圖，o.look()：點縮圖，o.pick()：改用手機的相機拍，o.end()：關掉以後
const open=async o=>{const D=document.getElementById('cam');if(!document.getElementById('cam-css')){const s=document.createElement('style');s.id='cam-css';s.textContent=CSS;document.head.append(s)}
 const still=o.still;D.innerHTML=`<div class="k-t"><button type="button" data-k="x" aria-label="關閉">${sv('x')}</button><span></span>${still?'':`<button type="button" data-k="timer" aria-label="倒數自拍">${sv('timer')}</button><button type="button" data-k="torch" aria-label="補光燈" hidden>${sv('torch')}</button>`}${still?`<button type="button" data-k="rot" aria-label="轉 90 度" aria-pressed="true">${sv('rot')}</button>`:''}<button type="button" data-k="stamp" aria-label="印上日期"></button></div><div class="k-v"><video playsinline muted autoplay></video><div class="k-p"><canvas></canvas><canvas class="k-d"></canvas></div><b class="k-n" hidden></b><div class="k-m" hidden></div></div><div class="k-c" role="radiogroup" aria-label="選相機">${FILMS.map(f=>`<button type="button" role="radio" data-film="${f.id}">${icon(f)}${f.n}</button>`).join('')}</div><div class="k-b">${still?'<span></span><button type="button" class="sv" data-k="keep">存成新的一張</button><span></span>':`<button type="button" class="k-l" data-k="last" aria-label="看剛剛拍的" hidden></button><button type="button" class="sh" data-k="shoot" aria-label="拍照" disabled></button><button type="button" class="rd" data-k="flip" aria-label="前後鏡頭">${sv('flip')}</button>`}</div>`;
 const q=s=>D.querySelector(s),cv=q('canvas'),dv=q('.k-d'),paper=q('.k-p'),vd=q('video'),view=q('.k-v'),msg=q('.k-m'),num=q('.k-n');let L=null,st=null,on=true,raf=0,busy=false,seed=.37,img=null,tick=0,was='',rot=0,dim=[0,0],tl=0;vd.muted=true;
 const film=()=>FILMS.find(f=>f.id===cfg.film)||FILMS[0],mir=()=>!still&&cfg.face==='user',date=()=>cfg.stamp?(still?still.date:today()):'';
 const src=()=>still?dim:[vd.videoWidth,vd.videoHeight],land=()=>{const[w,h]=src();return still?w>h:innerWidth>innerHeight};
 const say=(t,b)=>{msg.hidden=!t;msg.innerHTML=t?`<p>${t}</p>${b?`<button type="button" data-k="pick">${b}</button>`:''}`:''};
 const paint=()=>{if(!L||busy)return;const[w,h]=src();if(!w)return;const a=land()?4/3:3/4,bw=view.clientWidth-(land()?0:16),bh=view.clientHeight,vw=Math.min(bw,bh*a),vh=vw/a;const d=Math.min(2,devicePixelRatio||1),z=d*(still?1:.8),f=film(),g=geo(f,land()),k=vw/g[0],s=date(),key=[vw,vh,f.id,s].join();
  if(key!==was){was=key;paper.className='k-p'+(f.frame?' fr':'');paper.style.width=vw+'px';paper.style.height=vh+'px';for(const c of[cv,dv]){c.style.left=g[2]*k+'px';c.style.top=g[3]*k+'px';c.style.width=g[4]*k+'px';c.style.height=g[5]*k+'px'}dv.width=Math.round(g[4]*k*d);dv.height=Math.round(g[5]*k*d);if(s){const h=Math.max(dv.width,dv.height)*.030;stamp(dv.getContext('2d'),s,dv.width-h*1.500,dv.height-h*1.500,h)}}
  if(!still)L.load(vd,w,h);L.draw(f,Math.round(g[4]*k*z),Math.round(g[5]*k*z),{mirror:mir(),seed:still?seed:(tick=(tick+1)%97)/97})};
 const loop=t=>{if(!on||still)return;if(t-tl>28){tl=t;paint()}raf=requestAnimationFrame(loop)};
 const bar=()=>{D.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-checked',b.dataset.film===cfg.film));const s=q('[data-k=stamp]'),d=still?still.date:today();s.textContent=`'${d.slice(2,4)} ${+d.slice(5,7)} ${+d.slice(8)}`;s.setAttribute('aria-pressed',cfg.stamp);const t=q('[data-k=timer]');if(t){t.innerHTML=cfg.timer?cfg.timer+' 秒':sv('timer');t.setAttribute('aria-pressed',!!cfg.timer)}if(still)paint()};
 const turn=()=>{const w=img.naturalWidth,h=img.naturalHeight,m=Math.min(1,2048/Math.max(w,h)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round((rot%2?h:w)*m);c.height=Math.round((rot%2?w:h)*m);x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/2);x.drawImage(img,-w*m/2,-h*m/2,w*m,h*m);dim=[c.width,c.height];L.load(c,c.width,c.height);paint()};
 const stop=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=null;vd.srcObject=null};
 const start=async()=>{stop();say('');q('[data-k=shoot]').disabled=true;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return say('這支手機不能在這裡開相機','用手機的相機拍');
  try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:cfg.face},width:{ideal:1920},height:{ideal:1440}}});if(!on)return s.getTracks().forEach(t=>t.stop());st=s;vd.srcObject=s;await vd.play().catch(()=>{});for(let i=0;i<60&&!vd.videoWidth;i++)await wait(50);if(!on||st!==s)return;if(!vd.videoWidth)throw new Error('video');
   const t=s.getVideoTracks()[0],c=t.getCapabilities?t.getCapabilities():{},b=q('[data-k=torch]');b.hidden=!c.torch;b.setAttribute('aria-pressed',false);t.onended=()=>{if(on&&st===s&&!document.hidden)start()};q('[data-k=shoot]').disabled=false;if(!raf)raf=requestAnimationFrame(loop)}
  catch(x){if(!on)return;stop();say(x&&(x.name==='NotAllowedError'||x.name==='SecurityError')?'相機沒有打開。把 app 滑掉再開一次，跳出來問的時候按「允許」。還是不行，就到 iPhone「設定」的 Safari 把「相機」改成「允許」':'相機打不開','用手機的相機拍')}};
 const take=async()=>{busy=true;try{const[w,h]=src();seed=Math.random();if(!still)L.load(vd,w,h);const c=develop(L,cv,film(),land(),{mirror:mir(),seed,date:date()});const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));return await b.arrayBuffer()}finally{busy=false}};
 const shoot=async()=>{const b=q('[data-k=shoot]');if(b.disabled||!st)return;b.disabled=true;try{for(let i=cfg.timer;i>0&&on;i--){num.hidden=false;num.textContent=i;await wait(1000)}num.hidden=true;if(!on||!st)return;view.classList.remove('sn');void view.offsetWidth;view.classList.add('sn');const a=await take(),u=await o.save(a),l=q('[data-k=last]');l.hidden=false;l.style.backgroundImage=`url(${u})`;l.classList.add('nw');setTimeout(()=>l.classList.remove('nw'),160)}catch(x){say('這張沒有拍成功，再按一次');setTimeout(()=>say(''),1800)}num.hidden=true;if(on)b.disabled=false};
 const vis=()=>{if(!on||still)return;if(document.hidden)stop();else start()},size=()=>paint();
 const end=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);stop();document.removeEventListener('visibilitychange',vis);removeEventListener('resize',size);if(L)L.end();if(img)URL.revokeObjectURL(img.src);D.onclick=D.onclose=null;D.innerHTML='';if(D.open)D.close();o.end&&o.end()};
 D.onclose=end;D.onclick=async v=>{const f=v.target.closest('[data-film]'),b=v.target.closest('[data-k]'),k=b&&b.dataset.k;if(f){cfg.film=f.dataset.film;keep();bar();f.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
  else if(k==='x')end();else if(k==='stamp'){cfg.stamp=!cfg.stamp;keep();bar()}else if(k==='timer'){cfg.timer={0:3,3:10}[cfg.timer]||0;keep();bar()}else if(k==='flip'){cfg.face=cfg.face==='user'?'environment':'user';keep();start()}
  else if(k==='torch'){const n=b.getAttribute('aria-pressed')!=='true';try{await st.getVideoTracks()[0].applyConstraints({advanced:[{torch:n}]});b.setAttribute('aria-pressed',n)}catch(x){}}
  else if(k==='rot'){if(img&&L){rot=(rot+1)%4;turn()}}else if(k==='shoot')shoot();else if(k==='last')o.look&&o.look();else if(k==='pick'){end();o.pick&&o.pick()}
  else if(k==='keep'){b.disabled=true;b.textContent='存好了';try{await o.save(await take());end()}catch(x){b.disabled=false;b.textContent='再按一次'}}};
 if(!D.open)D.showModal();bar();const s0=q('[aria-checked=true]');if(s0)s0.scrollIntoView({block:'nearest',inline:'center'});
 if(o.last){const l=q('[data-k=last]');if(l){l.hidden=false;l.style.backgroundImage=`url(${o.last})`}}
 try{L=lab(cv)}catch(x){return say('這支手機不能套底片')}
 addEventListener('resize',size);document.addEventListener('visibilitychange',vis);
 if(still){img=new Image;img.src=URL.createObjectURL(still.blob);await img.decode();if(!on)return;turn()}else await start()};
window.Film={FILMS,open,lab,develop};
})();
