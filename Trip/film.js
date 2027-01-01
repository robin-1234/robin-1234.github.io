// 底片相機。按了相機才載入，所有效果都在這支手機上算，畫面不會送出去。
// 做法參考 Dazz：一台相機加一個配件。相機是自己畫的、名字自己取、顏色自己調，不要照抄它的圖和名字，也不要用底片或相機的牌子。這個檔案是公開的，不要寫行程
(()=>{
// gain 亮部、lift 暗部、gam 中間調的顏色；con 對比、sat 彩度、fade 褪色、vig 暗角、hal 光暈和 halc 光暈的顏色、gra 顆粒、cn 彩色雜點、sof 鏡頭的軟（負的是銳利）、flash 閃光、leak 漏光、frame 外框、tape 錄影帶
const FILMS=[
{id:'day',n:'日常',c:'#d9c18c',gain:[1.050,1.010,.930],lift:[.020,.024,.006],gam:[1.040,1.010,.960],con:.32,sat:.92,fade:.055,vig:.26,hal:.30,halc:[1,.62,.36],gra:.075,sof:.35,leak:.16},
{id:'milk',n:'奶油',c:'#f3b7c0',gain:[1.060,1.020,.985],lift:[.056,.042,.046],gam:[1.300,1.250,1.230],con:.20,sat:.80,fade:.075,vig:.08,hal:.42,halc:[1,.80,.74],gra:.055,sof:.60,leak:.10},
{id:'sea',n:'海風',c:'#8fb9cf',gain:[.960,1.010,1.030],lift:[.004,.026,.046],gam:[.960,1.030,1.060],con:.30,sat:.88,fade:.05,vig:.24,hal:.24,halc:[.92,.86,1],gra:.075,sof:.35,leak:.08},
{id:'neon',n:'霓虹',c:'#4a4453',gain:[1.030,1,1.020],lift:[.004,.022,.040],gam:[.980,1,1.050],con:.44,sat:1.080,fade:.035,vig:.34,hal:1.500,halc:[1,.24,.10],gra:.115,sof:.40},
{id:'flash',n:'閃光',c:'#ee9a62',gain:[1.060,1.030,.920],lift:[.010,.020,.004],gam:[1.040,1.040,.960],con:.62,sat:1.020,fade:.04,vig:.62,hal:.22,halc:[1,.74,.5],gra:.10,sof:.50,flash:.42,leak:.40},
{id:'ccd',n:'CCD',c:'#c6d2dc',gain:[1.030,1.050,1.100],lift:[.008,.012,.024],gam:[1.090,1.110,1.150],con:.36,sat:1.060,fade:.015,vig:.20,hal:.60,halc:[.80,.72,1],gra:.06,cn:1.500,sof:-.80,flash:.20},
{id:'slide',n:'正片',c:'#6f9a80',gain:[1.030,1.005,.985],lift:[0,.003,.010],gam:[.990,1,1.020],con:.60,sat:1.300,fade:0,vig:.30,hal:.20,halc:[1,.70,.5],gra:.045,sof:.15},
{id:'mono',n:'黑白',c:'#b9b4ab',gain:[1.020,1.010,.985],lift:[.012,.010,.008],gam:[1,1,1],con:.52,sat:0,fade:.04,vig:.32,hal:.34,halc:[1,1,1],gra:.15,sof:.35},
{id:'frame',n:'白框',c:'#f6f1e7',gain:[1.040,1.020,.960],lift:[.026,.042,.058],gam:[1.180,1.160,1.110],con:.34,sat:.88,fade:.075,vig:.26,hal:.34,halc:[1,.84,.66],gra:.05,sof:.75,frame:'white'},
{id:'half',n:'半格',c:'#fffdf8',gain:[1.060,1,.900],lift:[.016,.026,.020],gam:[1.060,1.020,.960],con:.36,sat:.96,fade:.05,vig:.30,hal:.34,halc:[1,.60,.34],gra:.13,sof:.45,frame:'half'},
{id:'roll',n:'膠卷',c:'#d8a24a',gain:[1.050,1,.900],lift:[.006,.026,.034],gam:[1.030,1.010,.970],con:.40,sat:.98,fade:.03,vig:.24,hal:.60,halc:[1,.46,.20],gra:.09,sof:.35,frame:'roll'},
{id:'tape',n:'錄影帶',c:'#5d5a63',gain:[1.020,1.010,1.040],lift:[.030,.024,.046],gam:[1.060,1.040,1.080],con:.22,sat:1.120,fade:.05,vig:.20,hal:.45,halc:[1,.80,.86],gra:.055,cn:1,sof:0,tape:1}];
// 配件：lens 1 魚眼、2 稜鏡；star 星芒；gel 閃光燈前面的色片 [紅,綠,藍,多濃]
const ACC=[{id:'',n:'不加'},{id:'two',n:'雙重曝光'},{id:'fish',n:'魚眼',lens:1},{id:'star',n:'星芒',star:1},{id:'prism',n:'稜鏡',lens:2},{id:'red',n:'紅光',gel:[1,.11,.05,.95]},{id:'blue',n:'藍光',gel:[.15,.36,1,.92]}];
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',HD='precision highp float;varying vec2 v;uniform sampler2D u;uniform vec2 R;';
// 先把鏡頭看到的排好：裁切、放大、鏡像、魚眼、稜鏡、曝光、色溫、疊上第一張
const F0=HD+`uniform sampler2D e;uniform vec4 C;uniform float lens,ev,tmp,two;
vec3 T(vec2 p){p=clamp(p,0.,1.);return texture2D(u,C.xy+vec2(p.x,1.-p.y)*C.zw).rgb;}
void main(){vec2 S=R/min(R.x,R.y),q=(v-.5)*2.*S;vec3 c;
if(lens==1.){vec2 d=q/1.040;float r=length(d),r2=r*r;vec2 N=d/max(r,.0001)*.5/S;vec3 z=r*(1.+.66*r2)/1.660*vec3(1.+.022*r2,1.,1.-.022*r2);
c=vec3(T(.5+N*z.x).r,T(.5+N*z.y).g,T(.5+N*z.z).b)*(1.-.55*smoothstep(.5,1.,r));float g=smoothstep(1.002,.984,r),w=(r-.996)*55.;c=c*g+vec3(.80,.50,.26)*exp(-w*w)*.42+vec3(.034,.029,.026)*(1.-g);}
else if(lens==2.){float r=length(q),w=smoothstep(.22,1.050,abs(q.x))*.62;vec2 d=q/S*.026*smoothstep(.1,1.200,r),o=vec2(.15,.035)/S;c=vec3(T(v+d).r,T(v).g,T(v-d).b);
vec3 A=vec3(T(v+o).r,T(v+o*1.220).g,T(v+o*1.460).b),B=vec3(T(v-o*1.460).r,T(v-o*1.220).g,T(v-o).b);c=mix(c,max(c*.75,max(A,B)),w);}
else c=T(v);
c*=exp2(ev);c*=vec3(1.+.22*tmp,1.+.03*tmp,1.-.26*tmp);c=min(c,1.);
if(two>0.){c=1.-(1.-c*.70)*(1.-texture2D(e,v).rgb*.70);c=mix(c,c*c*(3.-2.*c),.55);}
gl_FragColor=vec4(c,1.);}`;
const F1=HD+'uniform float th;void main(){vec3 s=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 c=texture2D(u,v+(vec2(float(x),float(y))-1.500)/4./R).rgb;float l=max(max(c.r,c.g),c.b);s+=c*smoothstep(th,1.,l);}gl_FragColor=vec4(s/16.,1.);}';
const F2=HD+'uniform vec2 d;void main(){vec3 s=texture2D(u,v).rgb*.196;float w[4];w[0]=.176;w[1]=.121;w[2]=.066;w[3]=.039;for(int i=0;i<4;i++){vec2 o=d*(float(i)+1.);s+=(texture2D(u,v+o).rgb+texture2D(u,v-o).rgb)*w[i];}gl_FragColor=vec4(s,1.);}';
// 洗底片
const F3=HD+`uniform sampler2D b;uniform float seed,con,sat,fade,vig,hal,gra,cn,sof,flash,leak,tape,star;uniform vec3 gain,lift,gam,halc;uniform vec4 gel;uniform vec4 P[10];uniform vec3 Q[10];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.330);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec3 T(vec2 p){return texture2D(u,clamp(p,0.,1.)).rgb;}
void main(){float mx=max(R.x,R.y),k=mx/1440.;vec2 e=1./R,q=(v-.5)*R/mx*2.;vec3 c,K=vec3(.299,.587,.114);
if(tape>0.){float ln=floor(v.y*240.),w=smoothstep(.040,0.,v.y)*(.4+.6*n(vec2(v.y*80.,seed*60.)));vec2 p=vec2(v.x+(h(vec2(ln,floor(seed*997.)))-.5)*.0024+w*.07,v.y);float dx=1./330.,L=0.;vec2 m=vec2(0.);
for(int i=0;i<3;i++)L+=dot(T(p+vec2((float(i)-1.)*dx*.6,0.)),K);L/=3.;for(int i=0;i<6;i++){vec3 t=T(p+vec2((float(i)-1.)*dx*2.400,0.));float l=dot(t,K);m+=vec2(t.r-l,t.b-l);}m/=6.;
L+=(L-dot(T(p+vec2(dx*1.800,0.)),K))*.55;c=vec3(L+m.x,L-.509*m.x-.194*m.y,L+m.y)*(.92+.08*sin(v.y*480.*3.14159));
c+=w*(h(vec2(v.x*260.,ln+seed*50.))-.35)*.55;float y=h(vec2(ln,seed*311.));c+=step(.994,y)*.15*smoothstep(.0,.05,v.x-y*50.+49.650)*(1.-smoothstep(.15,.45,v.x-y*50.+49.650));}
else{c=T(v);c=mix(c,(T(v+e*k*vec2(1.700,.6))+T(v+e*k*vec2(-.6,1.700))+T(v+e*k*vec2(-1.700,-.6))+T(v+e*k*vec2(.6,-1.700)))*.25,sof);}
c=clamp(c,0.,1.);float r=dot(q,q);if(gel.a>0.){float l=dot(c,vec3(.34,.48,.18));c=mix(c,gel.rgb*pow(l,.85)*(.20+1.350*(1.-smoothstep(.05,1.500,r)))+vec3(.9,.9,.8)*pow(l,7.)*.25,gel.a);}
c=min(c*(1.+flash*(1.-smoothstep(0.,1.100,r))),1.);vec3 g=texture2D(b,v).rgb*(1.-.86*smoothstep(.30,.80,dot(c,vec3(.333))));if(gel.a>0.)g*=gel.rgb;c=1.-(1.-c)*(1.-clamp(g*halc*hal,0.,1.));
if(star>0.){vec3 S=vec3(0.);for(int i=0;i<10;i++){float z=P[i].z;if(z<=0.)break;vec2 d=(v-P[i].xy)*R/mx;float a=.32,m=1.;for(int j=0;j<4;j++){vec2 o=vec2(cos(a),sin(a));float t=abs(dot(d,o)),y=dot(d,vec2(-o.y,o.x)),w=.0017*(1.-.7*min(t/(z*.20),1.));S+=mix(Q[i],vec3(1.),exp(-t/(z*.040)))*exp(-t/(z*.062*m))*exp(-y*y/(2.*w*w));a+=.7854;m=1.550-m;}float y=dot(d,d)/(z*z);S+=mix(Q[i],vec3(1.),.6)*(exp(-y/.00030)+.28*exp(-y/.0035));}c=1.-(1.-c)*(1.-min(S*star,1.));}
c=c*gain+lift*(1.-c);c=pow(max(c,0.),1./gam);c=mix(c,c*c*(3.-2.*c),con);
float l=dot(c,K);if(gel.a==0.)c=mix(vec3(l),c,sat);if(sat==0.)c*=gain;
c*=1.-vig*smoothstep(.25,1.700,r);
if(leak>0.){float a0=step(.5,fract(seed*7.130)),x=mix(v.x,1.-v.x,a0),w=n(vec2(v.y*2.200+seed*9.,seed*3.))*.55+.08;float a=exp(-x/max(w*.42,.02))*(.55+.45*n(vec2(v.y*3.,seed*5.)));c=1.-(1.-c)*(1.-vec3(1.,.42,.12)*a*leak);}
vec2 P=v*R/k;float z=(n(P/1.900+seed*91.)+n(P/1.050+seed*37.)*.8)/1.800-.5;vec3 y=vec3(n(P/2.100+seed*13.),n(P/2.100+seed*53.),n(P/2.100+seed*71.))-.5;
c+=(z*1.600+y*cn*step(.01,sat))*gra*(1.250-l*.75);c=c*(1.-fade)+fade*vec3(.86,.82,.80);
gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
// 一塊畫布：來源（影片或照片）進去，底片出來
const lab=cv=>{const g=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});if(!g)throw new Error('webgl');
 const bind=(i,o)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,o.t)},
 S=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x)||'shader');return x},
 P=f=>{const p=g.createProgram(),l={};g.attachShader(p,S(g.VERTEX_SHADER,VS));g.attachShader(p,S(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'a');g.linkProgram(p);return{p,at:n=>l[n]===undefined?l[n]=g.getUniformLocation(p,n):l[n]}},
 fit=(o,w,h)=>{if(o.w===w&&o.h===h)return;o.w=w;o.h=h;bind(0,o);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);if(!o.f)o.f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,o.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0)},
 X=()=>{const o={t:g.createTexture()};bind(0,o);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return o};
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const p0=P(F0),p1=P(F1),p2=P(F2),p3=P(F3),src=X(),M=X(),E=X(),A=X(),B=X();let sw=0,sh=0,stars=[];fit(E,4,4);fit(A,108,144);
 const to=(o,w,h)=>{g.bindFramebuffer(g.FRAMEBUFFER,o?o.f:null);g.viewport(0,0,w,h)},tri=()=>g.drawArrays(g.TRIANGLES,0,3),
 use=(p,m,tx)=>{g.useProgram(p.p);tx.forEach((n,i)=>g.uniform1i(p.at(n),i));for(const n in m){const v=m[n],l=p.at(n);if(typeof v==='number')g.uniform1f(l,v);else g['uniform'+v.length+'fv'](l,v)}},
 size=(w,h)=>{if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}},
 scene=(o,W,H,m)=>{const a=W/H,s=sw/sh,z=m.zoom||1,cw=(s>a?a/s:1)/z,ch=(s>a?1:s/a)/z;bind(1,o===E?A:E);bind(0,src);use(p0,{C:m.mirror?[.5+cw/2,.5-ch/2,-cw,ch]:[.5-cw/2,.5-ch/2,cw,ch],R:[W,H],lens:m.lens||0,ev:m.ev||0,tmp:m.tmp||0,two:m.two?1:0},['u','e']);to(o,W,H);tri()};
 // 找小小的亮點：比旁邊一圈亮很多的才算，太近的只留一顆。拍的時候慢慢變大變小，才不會一直閃
 const peaks=old=>{const w=A.w,h=A.h,d=new Uint8Array(w*h*4),l=[],at=(x,y)=>{const i=(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4;return Math.max(d[i],d[i+1],d[i+2])};g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const v=at(x,y);if(v<96||v<at(x-1,y)||v<at(x+1,y)||v<at(x,y-1)||v<at(x,y+1))continue;let r=0;for(let k=0;k<12;k++)r+=at(Math.round(x+Math.cos(k*.5236)*6),Math.round(y+Math.sin(k*.5236)*6));r/=12*v;if(r>.42)continue;const i=(y*w+x)*4;l.push({x:(x+.5)/w,y:(y+.5)/h,z:v/255*(1-r),c:[d[i]/v,d[i+1]/v,d[i+2]/v]})}
  const a=w/h,near=(p,q,n)=>Math.hypot((p.x-q.x)*Math.min(1,a),(p.y-q.y)*Math.min(1,1/a))<n,o=[];for(const p of l.sort((p,q)=>q.z-p.z)){if(o.length>7)break;if(!o.some(q=>near(p,q,.085)))o.push({...p,z:p.z*(o.length<2?1.350:o.length<5?.95:.62)})}
  if(!old.length)return o;for(const p of o){const q=old.find(q=>near(p,q,.03));p.z=q?q.z*.7+p.z*.3:p.z*.3;if(q)q.hit=1}for(const q of old)if(!q.hit&&q.z>.12&&o.length<10)o.push({...q,z:q.z*.8});return o.map(({hit,...p})=>p)};
 return{load(s,w,h){bind(0,src);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s);sw=w;sh=h},
 // 記住第一張，之後 two 是 1 就會疊上去
 hold(W,H,m){fit(E,W,H);scene(E,W,H,{...m,two:0})},
 // 沒套效果的畫面
 raw(W,H,m){size(W,H);scene(null,W,H,{mirror:m.mirror,zoom:m.zoom,two:m.two})},
 draw(f,W,H,m={}){size(W,H);fit(M,W,H);scene(M,W,H,m);const ld=W>H;fit(A,ld?144:108,ld?108:144);fit(B,A.w,A.h);
  bind(0,M);use(p1,{R:[A.w,A.h],th:.62},['u']);to(A,A.w,A.h);tri();if(m.star)stars=peaks(m.live?stars:[]);
  for(let i=0;i<3;i++){const r=1+i*.9;bind(0,A);use(p2,{d:[r/A.w,0]},['u']);to(B,B.w,B.h);tri();bind(0,B);use(p2,{d:[0,r/A.h]},['u']);to(A,A.w,A.h);tri()}
  bind(1,A);bind(0,M);use(p3,{R:[W,H],seed:m.seed||.37,con:f.con,sat:f.sat,fade:f.fade,vig:f.vig,hal:f.hal,gra:f.gra,cn:f.cn||.5,sof:f.sof,flash:f.flash||0,leak:m.leak||0,tape:f.tape||0,star:m.star||0,gain:f.gain,lift:f.lift,gam:f.gam,halc:f.halc,gel:m.gel||[0,0,0,0]},['u','b']);if(m.star){const a=new Float32Array(40),b=new Float32Array(30);stars.forEach((t,i)=>{a.set([t.x,t.y,t.z,0],i*4);b.set(t.c,i*3)});g.uniform4fv(p3.at('P[0]'),a);g.uniform3fv(p3.at('Q[0]'),b)}to(null,W,H);tri()},
 end(){const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}};
// 右下角的日期：老相機那種一段一段的橘色數字。X 是右邊，Y 是底
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},LN={a:[0,0,1,0],b:[1,0,1,1],c:[1,1,1,2],d:[0,2,1,2],e:[0,1,0,2],f:[0,0,0,1],g:[0,1,1,1]},short=d=>`'${d.slice(2,4)} ${+d.slice(5,7)} ${+d.slice(8)}`;
const stamp=(x,d,X,Y,h,sc)=>{const w=h*.5,t=short(d),adv=c=>c===' '?w*.95:c==="'"?w*.62:w*1.560;let p=X-[...t].reduce((s,c)=>s+adv(c),0)+w*.5;x.save();x.lineWidth=h*.135;x.lineCap='butt';
 for(const[col,blur,al]of[['#ff5a14',h*.55,.75],['#ff7d33',h*.2,1],['#ffb27a',0,.55]]){x.strokeStyle=col;x.globalAlpha=al;x.shadowColor='#ff4a0a';x.shadowBlur=blur*sc;if(!blur)x.lineWidth=h*.05;let q=p;for(const c of t){x.beginPath();if(c==="'"){x.moveTo(q+w*.24,Y-h);x.lineTo(q+w*.16,Y-h*.72)}else for(const k of SEG[c]||''){const[a,b,e,f]=LN[k],m=.13,hz=b===f,k1=(u,v)=>[q+u*w-(v*h/2-h)*.1,Y-h+v*h/2];x.moveTo(...k1(a+(hz?m:0),b+(hz?0:m/1.500)));x.lineTo(...k1(e-(hz?m:0),f-(hz?0:m/1.500)))}x.stroke();q+=adv(c)}}x.restore()};
// 印在照片上的字。side：直的印在左邊（真的底片相機直著拿，日期就是躺著的）。sc 是畫布放大幾倍
const mark=(x,f,g,o,sc=1)=>{if(!o.date)return;const[a,b,w,h]=g.b[g.b.length-1],s=Math.max(w,h)*.030;
 if(f.tape){const k=Math.max(w,h)*.034,M='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '),[y,m,d]=o.date.split('-').map(Number),[H,I]=(o.time||'').split(':').map(Number),l=[`${M[m-1]}.${String(d).padStart(2,' ')} ${y}`];if(o.time)l.push(`${H<12?'AM':'PM'} ${String(H%12||12).padStart(2,' ')}:${String(I).padStart(2,'0')}`);x.save();x.font=`700 ${k}px ui-monospace,Menlo,Consolas,monospace`;x.fillStyle='#f4f4ec';x.shadowColor='#000c';x.shadowBlur=k*.14*sc;x.shadowOffsetX=x.shadowOffsetY=k*.06*sc;l.forEach((t,i)=>x.fillText(t,a+k*1.400,b+h-k*(1.500+i*1.300)));x.restore()}
 else if(o.side){x.save();x.translate(a+s*1.500,b+h-s*1.500);x.rotate(Math.PI/2);stamp(x,o.date,0,0,s,sc);x.restore()}else stamp(x,o.date,a+w-s*1.500,b+h-s*1.500,s,sc)};
// 灰塵和刮痕，很淡，每張不一樣
const rng=s=>{let v=1+(s*2e9|0);return()=>(v=(v*16807)%2147483647)/2147483647},luck=(f,s)=>{const r=rng(s);r();return f.leak&&r()<.45?f.leak*(1.200+r()*1.800):0};
const dust=(x,[X,Y,W,H],r)=>{x.save();x.strokeStyle=x.fillStyle='#fffaf0';for(let i=0,n=2+r()*5|0;i<n;i++){x.globalAlpha=.12+r()*.3;const a=X+r()*W,b=Y+r()*H,q=W*(.0006+r()*.0012);x.beginPath();if(r()<.75){x.arc(a,b,q,0,7);x.fill()}else{x.lineWidth=W*.0007;x.moveTo(a,b);x.quadraticCurveTo(a+W*.01*(r()-.5)*3,b+W*.014,a+W*.012*(r()-.5)*3,b+W*.03*r());x.stroke()}}x.restore()};
// 照片的大小和每一格的位置，最長 1440。ar 是替現成照片套的時候，照它原本的比例
const geo=(f,ld,ar)=>{let W=ld?1440:1080,H=ld?1080:1440;if(f.frame==='white')return{W,H,b:[ld?[72,60,W-144,H-240]:[66,66,W-132,H-306]]};if(f.frame==='roll')return{W,H,b:[ld?[75,110,1290,860]:[110,75,860,1290]]};
 if(f.frame==='half')return ld?{W:960,H:1440,b:[[0,0,960,708],[0,732,960,708]]}:{W:1440,H:960,b:[[0,0,708,960],[732,0,708,960]]};if(ar){W=ar>1?1440:Math.round(1440*ar);H=ar>1?Math.round(1440/ar):1440}return{W,H,b:[[0,0,W,H]]}};
// 底片外面的框：白框是紙，膠卷兩邊有洞
const paper=(x,f,{W,H})=>{if(!f.frame)return;x.save();x.fillStyle=f.frame==='white'?'#f7f3ea':'#14110f';x.fillRect(0,0,W,H);
 if(f.frame==='roll'){const ld=W>H,l=ld?W:H,s=ld?H:W,n=14,p=l/n;if(!ld){x.translate(W,0);x.rotate(Math.PI/2)}for(let i=0;i<n;i++)for(const y of[34,s-82]){const a=p*(i+.5)-29,w=58,h=48,r=11;x.fillStyle='#efe8da';x.beginPath();x.moveTo(a+r,y);x.arcTo(a+w,y,a+w,y+h,r);x.arcTo(a+w,y+h,a,y+h,r);x.arcTo(a,y+h,a,y,r);x.arcTo(a,y,a+w,y,r);x.fill()}
  x.fillStyle='#d98d45';x.font='600 21px ui-monospace,Menlo,Consolas,monospace';[['12',.20],['12A',.53],['13',.86]].forEach(([t,k])=>{x.fillText(t,l*k,24);x.beginPath();x.moveTo(l*k-22,9);x.lineTo(l*k-22,24);x.lineTo(l*k-10,16.500);x.fill()})}x.restore()};
const sheet=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},jpg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?b.arrayBuffer().then(ok,no):no(new Error('jpg')),'image/jpeg',q));
// 洗成一張。o.src 是 [來源,寬,高]，o.one 是兩張裡的第一張（沒套效果的）
const develop=(L,cv,f,g,m,o)=>{const c=sheet(g.W,g.H),x=c.getContext('2d'),b=g.b,un={...m,mirror:false,zoom:1,two:0},one=o.one,two=one&&b.length<2;paper(x,f,g);
 if(one){L.load(one,one.width,one.height);if(two)L.hold(b[0][2],b[0][3],un);else{L.draw(f,b[0][2],b[0][3],{...un,seed:o.seed,leak:0});x.drawImage(cv,b[0][0],b[0][1])}}
 const B=b[one&&!two?1:0];L.load(...o.src);L.draw(f,B[2],B[3],{...m,two:two?1:0,seed:o.seed*.7+.1,leak:luck(f,o.seed)});x.drawImage(cv,B[0],B[1],B[2],B[3]);if(!f.tape&&f.id!=='ccd')b.forEach((k,i)=>dust(x,k,rng(o.seed*.5+i*.3)));mark(x,f,g,o);return c};
// 底片：沒套效果的畫面，留著以後換一台重洗
const negative=(L,cv,g,m,o,ld,ar)=>{const one=o.one,w=(s,W,H,t)=>{L.load(...s);L.raw(W,H,{mirror:t?false:m.mirror,zoom:t?1:m.zoom,two:0})};if(g.b.length>1&&one){const c=sheet(g.W,g.H),x=c.getContext('2d'),[a,b]=g.b;x.fillStyle='#14110f';x.fillRect(0,0,g.W,g.H);w([one,one.width,one.height],a[2],a[3],1);x.drawImage(cv,a[0],a[1]);w(o.src,b[2],b[3]);x.drawImage(cv,b[0],b[1]);return c}
 const{W,H}=geo({},ld,ar),c=sheet(W,H);if(one){L.load(one,one.width,one.height);L.hold(W,H,{})}L.load(...o.src);L.raw(W,H,{mirror:m.mirror,zoom:m.zoom,two:one?1:0});c.getContext('2d').drawImage(cv,0,0);return c};
// 相機和配件的圖
const K='#41342a',pth=(d,f,w=1.800)=>`<path d="${d}" fill="${f||'none'}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,cir=(x,y,r,f,w=1.800)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`,ring=(x,y,r,c='#5b5048')=>cir(x,y,r,'#fffdf8')+`<circle cx="${x}" cy="${y}" r="${r*.68}" fill="${c}"/><circle cx="${x-r*.24}" cy="${y-r*.26}" r="${r*.17}" fill="#fff"/>`,W0='#fffdf8';
const BD='M5.500 15.500c14-1.300 31-1.300 45 0 1.300 9 1.300 18 0 27-14 1.300-31 1.300-45 0-1.300-9-1.300-18 0-27z',sg=s=>`<svg viewBox="0 0 56 48" aria-hidden="true">${s}</svg>`;
const icon=f=>sg({day:pth('M17 14.500c.3-4 1-6 3-6h14c2 0 2.700 2 3 6z',W0)+pth(BD,f.c)+pth('M5 22.500c15 1 31 1 46 0')+ring(28,30,9.500)+pth('M43 18.500h4v3h-4z',W0,1.300)+pth('M9 14.500v-2.500h5v2.500',W0,1.500),
milk:pth(BD,f.c)+ring(20,29,8.500)+pth('M35 20h11v7H35z',W0,1.500)+pth('M36 36h9',null,1.500)+pth('M41 14v-2.500h6V14',W0,1.500),
sea:pth('M9 14.500l2.500-5h9l2.500 5z',f.c)+pth(BD,f.c)+ring(33,29,9.500)+pth('M9 21h8v5H9z',W0,1.500),
neon:pth('M19 14.500l4-6.500h10l4 6.500z','#6a6276')+pth(BD,f.c)+ring(28,29,10,'#c8473a')+pth('M42 20h5',null,2),
flash:pth(BD,f.c)+pth('M9 19h17v8H9z','#fff6d8',1.500)+ring(38,30,7.500)+pth('M9 33c6 .7 12 .7 18 0M9 37.500c5 .5 9 .5 13 0',null,1.400)+pth('M33 14v-2.500h6V14',W0,1.500),
ccd:pth('M8 13.500c13-1 27-1 40 0 2 0 3.200 1.200 3.300 3 .5 7.500.5 14 0 20.500-.1 1.800-1.300 3-3.300 3-13 1-27 1-40 0-2 0-3.200-1.200-3.300-3-.5-6.500-.5-13 0-20.500.1-1.800 1.300-3 3.300-3z',f.c)+ring(35.500,27,9,'#46586b')+pth('M10 18.500h8v4.500h-8z','#fff6d8',1.400)+pth('M10 35h9M22 18.500v17',null,1.400)+pth('M12 13v-2.200h7V13',W0,1.400),
slide:pth('M17.500 14.500l3.500-6h14l3.500 6z',W0)+pth(BD,f.c)+pth('M5 20c15 1 31 1 46 0M5 38.500c15 1 31 1 46 0',null,1.300)+ring(28,29,9.500,'#2f4b53')+pth('M9 14.300v-3h6v3',W0,1.500)+pth('M43 14.300v-2h4v2',W0,1.300),
mono:pth('M20 14.500c.5-4.500 1.500-7 3-7h10c1.500 0 2.500 2.500 3 7z','#8d877e')+pth(BD,f.c)+pth('M5 21.500c15 1 31 1 46 0v14c-15 1-31 1-46 0z','#6b655d')+ring(28,28.500,9.500),
frame:pth('M10 12c12-1.200 24-1.200 36 0 1 4 2 7 5 9 1 7 1 14 0 21-15 1.300-31 1.300-46 0-1-7-1-14 0-21 3-2 4-5 5-9z',f.c)+ring(28,25,8.500)+pth('M14 17h6v4h-6z','#fff6d8',1.300)+pth('M11 38.500c11 .8 23 .8 34 0',null,2.200),
half:pth(BD,f.c)+pth('M28 14.600c8 0 15 .3 22.500.9 1.300 9 1.300 18 0 27-7 .7-14.500 1-22.500 1z','#6f8f86')+ring(28,30,8.500)+pth('M9.500 19h5.500v7.500H9.500z',W0,1.400)+pth('M40.500 19H46v7.500h-5.500z',W0,1.400)+pth('M33 14v-2.300h6V14',W0,1.400),
roll:pth('M29 17c8 .8 14 .8 22.500 0v22c-8 .8-14 .8-22.500 0z','#5b4a3c')+`<path d="M33 20.200h3M39 20.400h3M45 20.200h3M33 36h3M39 36.200h3M45 36h3" stroke="#fffdf8" stroke-width="2.600" stroke-linecap="round"/>`+pth('M14 11V7.500h7V11',W0,1.500)+pth('M6.500 11.500c7-1 15-1 22 0v31c-7 1-15 1-22 0z',f.c)+pth('M6.500 17c7 .8 15 .8 22 0M6.500 37c7 .8 15 .8 22 0',null,1.400)+pth('M11.500 23.500h12M11.500 28h8',null,1.500),
tape:pth('M5.500 12.500c15-1 30-1 45 0 1 8 1 16 0 24-15 1-30 1-45 0-1-8-1-16 0-24z',f.c)+pth('M11 16h34v8H11z',W0,1.400)+pth('M15 20h13',null,1.400)+cir(19,31,4,W0,1.400)+cir(37,31,4,W0,1.400)+pth('M23 31h10',null,1.400)}[f.id]);
// 雙重曝光是主角那兩隻疊在一起
const aico=a=>sg({'':`<path d="M28 15v18M19 24h18" stroke="#fffdf8" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`,
two:pth('M12 38V22c0-6 4-10 9.500-10S31 16 31 22v16l-3.200-2.400-3.200 2.400-3.100-2.400-3.200 2.400-3.100-2.400z',W0)+`<g opacity=".82">${pth('M26 41V20l3.500 3.200c2-1 7-1 9 0L42 20l3 21-3.200-2.400-3.200 2.400-3.100-2.400-3.200 2.400-3.100-2.400z','#e0cfa5')}</g><g fill="${K}"><circle cx="18.500" cy="22" r="1.400"/><circle cx="23.500" cy="22" r="1.400"/><circle cx="32" cy="29" r="1.400"/><circle cx="37.500" cy="29" r="1.400"/></g>`,
fish:pth('M39.500 24l8.500-7.500c-1.300 5-1.300 10 0 15z','#8fb9cf')+pth('M7 24.500c4-8.500 12-12 20-11 7 .9 12 5 14.500 10.500-2.500 6-7.500 10-14.500 11-8 1-16-2.500-20-10.500z','#8fb9cf')+cir(20,23,7,W0)+`<circle cx="20.500" cy="23.300" r="4.300" fill="#3d3830"/><circle cx="18.800" cy="21.500" r="1.400" fill="#fff"/>`+pth('M31 19.500c1.500 3 1.500 6.500 0 9.500',null,1.500),
star:`<g stroke="#ffe9b0" stroke-linecap="round"><path d="M28 6v36M12.400 15l31.200 18M12.400 33l31.200-18" stroke-width="1.600"/><path d="M28 15v18M20.200 19.500l15.600 9M20.200 28.500l15.600-9" stroke-width="3"/></g><circle cx="28" cy="24" r="4.500" fill="#fffdf8"/>`,
prism:`<path d="M6 27l17-5" stroke="#fffdf8" stroke-width="1.800" stroke-linecap="round"/><g fill="none" stroke-width="2.200" stroke-linecap="round"><path d="M33 22l16 2" stroke="#e58a7b"/><path d="M34 25l15 5" stroke="#e9cf7c"/><path d="M35 28l14 8" stroke="#86b6d6"/></g>`+pth('M28 8.500c5 9 9 17 13 27-8 .8-18 .8-26 0 4-10 8-18 13-27z','#fffdf8cc'),
red:cir(28,24,14,'#c93a2c')+'<path d="M19.500 19c1.500-3 3.500-4.700 6.500-5.300" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>',
blue:cir(28,24,14,'#3f6fc4')+'<path d="M19.500 19c1.500-3 3.500-4.700 6.500-5.300" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>'}[a.id]);
const CSS=`#cam{border:0;padding:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;background:#0f0e0c;color:#fff;overflow:hidden;overscroll-behavior:none}#cam::backdrop{background:#0f0e0c}
#cam[open]{display:grid;grid-template-rows:auto minmax(0,1fr) 98px auto}#cam button{color:#fff}#cam svg{display:block}
.k-t{display:flex;align-items:center;gap:2px;padding:calc(env(safe-area-inset-top) + 2px) 8px 2px}.k-t>span{flex:1}.k-t button{min-width:46px;height:46px;display:grid;place-content:center;font-size:13px;opacity:.62}.k-t button[aria-pressed=true],.k-t .k-on{opacity:1}#cam .k-t button[aria-pressed=true]{color:#f0d89c}.k-t svg,.k-b svg,.k-w svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.600;stroke-linecap:round;stroke-linejoin:round}#cam [data-k=stamp]{font-variant-numeric:tabular-nums;min-width:66px;padding:2px 6px 0}#cam .k-t [data-k=stamp][aria-pressed=true]{color:#ff8c4a}[data-k=stamp] span{display:block;transition:transform .2s}[data-k=stamp].k-side span{transform:rotate(90deg) scale(.86)}
.k-v{position:relative;display:grid;place-items:center;overflow:hidden;touch-action:none}.k-v video{position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none}.k-p{position:relative;border-radius:10px;overflow:hidden}.k-p.k-fr{border-radius:3px}.k-p canvas{position:absolute;display:block;background:#1c1a17}.k-p .k-d{inset:0;width:100%;height:100%;background:none}.k-p.k-gr::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0000 33.200%,#fff6 33.200% 33.500%,#0000 33.500% 66.500%,#fff6 66.500% 66.800%,#0000 66.800%),linear-gradient(#0000 33.200%,#fff6 33.200% 33.450%,#0000 33.450% 66.550%,#fff6 66.550% 66.800%,#0000 66.800%)}.k-v.sn .k-p{animation:sn .22s}@keyframes sn{0%,40%{opacity:0}}
.k-n{position:absolute;font:700 120px/1 ui-rounded,-apple-system,sans-serif;text-shadow:0 2px 30px #000a;pointer-events:none}.k-m{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:0 34px;text-align:center;font-size:15px;color:#fffc}#cam .k-m button,#cam .sv{min-height:46px;padding:0 22px;border-radius:10px;background:#e0cfa5;color:#2e2a25;font-size:15px;font-weight:600}
.k-z,.k-h{position:absolute;bottom:10px;display:flex;align-items:center;gap:2px;border-radius:22px;background:#0009;font-size:13px}.k-z button{min-width:44px;height:36px;font-variant-numeric:tabular-nums;opacity:.75}#cam .k-z [aria-pressed=true]{opacity:1;color:#f0d89c;font-weight:600}.k-h{bottom:auto;top:12px;padding:5px 4px 5px 6px;gap:8px}.k-h canvas{width:30px;height:38px;border-radius:5px}.k-h button{width:38px;height:38px;display:grid;place-content:center}.k-h svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.k-c{display:flex;align-items:center;justify-content:center;gap:14px;padding:6px 12px 0;min-width:0}.k-c>i{font-style:normal;font-size:20px;opacity:.5}.k-s{display:grid;justify-items:center;gap:1px;min-width:112px;padding:7px 10px 8px;border-radius:12px;background:#22201c;font-size:12.500px}.k-s svg{width:62px;height:53px}
.k-w{flex:none;width:40px;height:78px;display:grid;place-content:center;opacity:.75}.k-r{flex:1;display:flex;gap:0;overflow-x:auto;scrollbar-width:none;min-width:0}.k-r::-webkit-scrollbar{display:none}.k-r button{flex:0 0 72px;display:grid;justify-items:center;gap:2px;padding:6px 0 7px;font-size:12px;border-radius:10px;opacity:.62}.k-r svg{width:52px;height:45px}.k-r [aria-checked=true]{opacity:1;font-weight:600;background:#2b2823}
.k-c.p-adj{gap:6px}.k-g{flex:1;min-width:0}.k-g label{display:flex;align-items:center;gap:10px;height:42px;font-size:13px}.k-g input{flex:1;min-width:0;accent-color:#e0cfa5;height:30px}.k-o{display:grid}.k-o button{height:40px;min-width:50px;font-size:13px;opacity:.7}#cam .k-o [aria-pressed=true]{opacity:1;color:#f0d89c}
.k-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;justify-items:center;padding:10px 20px calc(env(safe-area-inset-bottom) + 16px)}.k-b>*{grid-row:1;grid-column:1}.k-b .sh,.k-b .sv{grid-column:2}.k-b .rd{grid-column:3}.k-b .sh{width:74px;height:74px;border-radius:50%;border:4px solid #fff;background:#e0cfa5;background-clip:content-box;padding:4px;transition:transform .12s;font-size:20px;font-weight:700}#cam .k-b .sh{color:#2e2a25}.k-b .sh:active{transform:scale(.92)}.k-b .sh:disabled{opacity:.4}
.k-l{width:45px;height:60px;border-radius:7px;background:#fff2 center/cover;transition:transform .3s cubic-bezier(.3,1.500,.5,1)}.k-l.nw{transform:scale(1.200)}.k-b .rd{width:50px;height:50px;display:grid;place-content:center}.k-f{position:absolute;inset:0;background:#fffaf0;display:none}#cam.k-lit .k-f{display:block}
@media(max-height:620px){#cam[open]{grid-template-rows:auto minmax(0,1fr) 84px auto}.k-s{padding:4px 10px 5px}.k-s svg{width:52px;height:45px}.k-b{padding-top:6px;padding-bottom:calc(env(safe-area-inset-bottom) + 10px)}.k-b .sh{width:64px;height:64px}}
@media(orientation:landscape) and (max-height:520px){#cam[open]{grid-template:minmax(0,1fr)/auto minmax(0,1fr) 132px auto}.k-t{flex-direction:column;padding:12px 4px 12px max(8px,env(safe-area-inset-left))}.k-b{grid-template:1fr auto 1fr/auto;padding:12px max(12px,env(safe-area-inset-right)) 12px 8px}.k-b .sh,.k-b .sv{grid-area:2/1}.k-b .rd{grid-area:3/1}.k-c{flex-direction:column;gap:6px;padding:8px 6px;min-height:0}.k-s svg{width:54px;height:46px}.k-w{width:100%;height:36px}.k-w svg{transform:rotate(-90deg)}.k-r{flex-direction:column;overflow:hidden auto;width:100%;min-height:0;align-items:center}.k-r button{flex:none;width:92px}.k-g{flex:none;width:100%}.k-g label{display:grid;gap:0;height:60px}.k-o{display:flex}}
@media(prefers-reduced-motion:reduce){.k-v.sn .k-p{animation:none}}`;
const I={x:'<path d="M5 5l14 14M19 5L5 19"/>',back:'<path d="M14.500 5.500L8 12l6.500 6.500"/>',rot:'<path d="M12.500 5.500a7.300 7.300 0 1 1-7.100 5.600M12.500 2.500v6l-4-3z"/>',dice:'<path d="M4 7.500h3.200l8.600 9H20M4 16.500h3.200l2.800-3M13.200 10.200l2.600-2.700H20M17.800 5L20.300 7.500 17.800 10M17.800 14l2.500 2.500-2.500 2.500"/>',adj:'<path d="M4.500 7h8M17.500 7h2M4.500 17h2M11.500 17h8"/><circle cx="15" cy="7" r="2.400"/><circle cx="9" cy="17" r="2.400"/>',timer:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.800M9.500 2.800h5"/>',lit:'<path d="M13 2.800L5.500 13.500h5.700l-1 7.700L18 10.500h-6z"/>',flip:'<path d="M4.500 11a7.600 7.600 0 0 1 13-4.200l2 2M19.500 13a7.600 7.600 0 0 1-13 4.200l-2-2M19.800 4.500v4.300h-4.300M4.200 19.500v-4.300h4.300"/>'},sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
// stamp：1 橫的、2 直的、0 不印。以前存的 true、false 也看得懂
let cfg={film:'day',stamp:1,timer:0,face:'environment',grid:false};try{cfg={...cfg,...JSON.parse(localStorage.getItem('trip-cam'))}}catch(x){}cfg.stamp=+cfg.stamp||0;
const keep=()=>{try{localStorage.setItem('trip-cam',JSON.stringify({film:cfg.film,stamp:cfg.stamp,timer:cfg.timer,face:cfg.face,grid:cfg.grid}))}catch(x){}};
const wait=t=>new Promise(r=>setTimeout(r,t)),p2=v=>String(v).padStart(2,'0'),today=()=>{const n=new Date();return`${n.getFullYear()}-${p2(n.getMonth()+1)}-${p2(n.getDate())}`},clock=()=>{const n=new Date();return p2(n.getHours())+':'+p2(n.getMinutes())},btn=(k,l,h,c='')=>`<button type="button" data-k="${k}" aria-label="${l}"${c}>${h}</button>`;
// 照片讀成畫布，最長 2048，可以轉 90 度
const readPic=async b=>{const i=new Image,u=URL.createObjectURL(b);try{i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight,m=Math.min(1,2048/Math.max(w,h)),c=sheet(Math.round(w*m),Math.round(h*m));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}};
const turn=p=>{const c=sheet(p.height,p.width),x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(p,0,0);return c};
// o.still：替一張現成的照片套底片 {blob,date,time}。o.save(照片,底片)：存一張，回傳縮圖網址。o.look()：點縮圖，o.pick()：改用手機的相機拍，o.end()：關掉以後
const open=async o=>{const D=document.getElementById('cam');if(!document.getElementById('cam-css')){const s=document.createElement('style');s.id='cam-css';s.textContent=CSS;document.head.append(s)}
 const still=o.still;Object.assign(cfg,{acc:'',ev:0,tmp:0});
 D.innerHTML=`<div class="k-t">${btn('x','關閉',sv('x'),' class="k-on"')}<span></span>${still?btn('rot','轉 90 度',sv('rot'),' class="k-on"')+btn('dice','換一種漏光和灰塵',sv('dice'),' class="k-on"'):btn('timer','倒數自拍','')+btn('lit','閃光',sv('lit'),' hidden')}${btn('adj','曝光和色溫',sv('adj'))}${btn('stamp','印上日期','<span></span>')}</div>
 <div class="k-v"><video playsinline muted autoplay></video><div class="k-p"><canvas></canvas><canvas class="k-d"></canvas></div><b class="k-n" hidden></b><div class="k-z" hidden></div><div class="k-h" hidden></div><div class="k-m" hidden></div></div><div class="k-c"></div>
 <div class="k-b">${still?'<button type="button" class="sv" data-k="keep">存成新的一張</button>':`<button type="button" class="k-l" data-k="last" aria-label="看剛剛拍的" hidden></button><button type="button" class="sh" data-k="shoot" aria-label="拍照" disabled></button><button type="button" class="rd" data-k="flip" aria-label="前後鏡頭">${sv('flip')}</button>`}</div><i class="k-f"></i>`;
 const q=s=>D.querySelector(s),cv=q('canvas'),dv=q('.k-d'),paperE=q('.k-p'),vd=q('video'),view=q('.k-v'),msg=q('.k-m'),num=q('.k-n'),hint=q('.k-h'),zoomE=q('.k-z'),shutter=q('[data-k=shoot]'),last=q('[data-k=last]');
 let L=null,st=null,on=true,raf=0,busy=false,seed=Math.random(),tl=0,was='',pan='',one=null,pic=null,ar=0,out=null,rq=0,zm=1,wide=null,uw=false,lit=false,pk=null;vd.muted=true;
 const film=()=>FILMS.find(f=>f.id===cfg.film)||FILMS[0],half=()=>film().frame==='half',acc=()=>{const a=ACC.find(a=>a.id===cfg.acc)||ACC[0];return a.id==='two'&&half()?ACC[0]:a},dbl=()=>acc().id==='two',two=()=>half()||dbl();
 const front=()=>!still&&cfg.face==='user',land=()=>still?ar>1:innerWidth>innerHeight,src=()=>still?pic&&[pic,pic.width,pic.height]:vd.videoWidth?[vd,vd.videoWidth,vd.videoHeight]:null;
 const opt=()=>{const a=acc();return{mirror:front(),zoom:zm,lens:a.lens||0,star:a.star||0,gel:a.gel||0,ev:cfg.ev,tmp:cfg.tmp,two:one&&dbl()?1:0}},txt=()=>({date:cfg.stamp?(still?still.date:today()):'',side:cfg.stamp===2,time:still?still.time:clock()});
 const say=(t,b)=>{msg.hidden=!t;msg.innerHTML=t?`<p>${t}</p>${b?btn('pick',b,b):''}`:''};
 const place=g=>{const a=g.W/g.H,vw=Math.max(1,Math.min(view.clientWidth-(land()?0:16),view.clientHeight*a));paperE.className='k-p'+(film().frame?' k-fr':'')+(cfg.grid&&!still?' k-gr':'');paperE.style.width=vw+'px';paperE.style.height=vw/a+'px';return vw/g.W};
 // 拍的時候：半格只看現在這一格
 const paint=()=>{const s=src();if(!L||busy||!s||still)return;const f=film(),hf=half(),ld=land(),G=geo(f,ld),g=hf?{W:G.b[0][2],H:G.b[0][3],b:[[0,0,G.b[0][2],G.b[0][3]]]}:G,B=g.b[0],m=opt(),t=txt(),d=Math.min(2,devicePixelRatio||1),key=[view.clientWidth,view.clientHeight,ld,f.id,cfg.acc,cfg.ev,cfg.tmp,cfg.grid,t.date,t.side,f.tape?t.time:'',!!one].join();
  if(key!==was){was=key;const k=place(g),z=k*d,x=dv.getContext('2d');cv.style.left=B[0]*k+'px';cv.style.top=B[1]*k+'px';cv.style.width=B[2]*k+'px';cv.style.height=B[3]*k+'px';dv.width=Math.round(g.W*z);dv.height=Math.round(g.H*z);x.setTransform(z,0,0,z,0,0);if(!hf)paper(x,f,g);x.clearRect(...B);if(!hf||one)mark(x,f,g,t,z);if(m.two){L.load(one,one.width,one.height);L.hold(B[2],B[3],{...m,mirror:false,zoom:1})}}
  const k=paperE.clientWidth/g.W*d*.8;L.load(...s);L.draw(f,Math.max(2,Math.round(B[2]*k)),Math.max(2,Math.round(B[3]*k)),{...m,live:1,seed:(tl%9973)/9973})};
 const loop=t=>{if(!on||still)return;if(t-tl>28){tl=t;paint()}raf=requestAnimationFrame(loop)};
 // 套現成的照片：畫面上的就是會存下來的
 const redo=()=>{if(!still){was='';return}if(rq)return;rq=requestAnimationFrame(()=>{rq=0;const s=src();if(!on||!L||!s)return;const f=film(),g=geo(f,land(),ar);out=develop(L,cv,f,g,opt(),{one:two()?one:null,src:s,seed,...txt()});place(g);cv.hidden=true;dv.width=g.W;dv.height=g.H;dv.getContext('2d').drawImage(out,0,0)})};
 const bar=()=>{const s=q('[data-k=stamp]'),t=q('[data-k=timer]'),b=q('[data-k=lit]'),k=q('[data-k=keep]');s.firstChild.textContent=short(still?still.date:today());s.setAttribute('aria-pressed',!!cfg.stamp);s.classList.toggle('k-side',cfg.stamp===2);q('[data-k=adj]').setAttribute('aria-pressed',pan==='adj'||!!(cfg.ev||cfg.tmp));
  if(t){t.innerHTML=cfg.timer?cfg.timer+' 秒':sv('timer');t.setAttribute('aria-pressed',!!cfg.timer)}if(b)b.setAttribute('aria-pressed',lit);if(shutter)shutter.textContent=two()?(one?'2':'1'):'';if(k)k.textContent=two()&&!one?'選另一張':'存成新的一張';
  zoomE.hidden=!!still||!st;zoomE.innerHTML=[...(wide&&!front()?[.5]:[]),1,2].map(z=>{const y=z===.5?uw:!uw&&(z===1?zm<2:zm>=2),t=z===.5?'.5':y&&zm!==z?zm.toFixed(1):z;return`<button type="button" data-z="${z}" aria-label="${z} 倍" aria-pressed="${y}">${t}${y?'×':''}</button>`}).join('');
  const h=two()&&one;hint.hidden=!h;if(h){hint.innerHTML=`<span>${still?(half()?'兩張都選好了':'兩張疊好了'):half()?(land()?'再拍下面那張':'再拍右邊那張'):'再拍一張疊上去'}</span>${btn('again','第一張不要了',sv('x'))}`;const c=sheet(60,76),x=c.getContext('2d'),r=Math.max(60/one.width,76/one.height);x.drawImage(one,(60-one.width*r)/2,(76-one.height*r)/2,one.width*r,one.height*r);hint.prepend(c)}};
 const panel=()=>{const C=q('.k-c'),f=film(),a=acc();C.className='k-c p-'+pan;const back=`<button type="button" class="k-w" data-k="back" aria-label="收起來">${sv('back')}</button>`;
  if(!pan)C.innerHTML=`<button type="button" class="k-s" data-k="film" aria-label="換相機，現在是${f.n}">${icon(f)}${f.n}</button><i>+</i><button type="button" class="k-s" data-k="acc" aria-label="${a.id?`換配件，現在是${a.n}`:"加配件"}">${aico(a)}${a.id?a.n:"配件"}</button>`;
  else if(pan==='adj')C.innerHTML=`${back}<div class="k-g"><label>曝光<input type="range" min="-1.500" max="1.500" step=".1" value="${cfg.ev}" data-r="ev"></label><label>色溫<input type="range" min="-1" max="1" step=".05" value="${cfg.tmp}" data-r="tmp"></label></div><div class="k-o">${btn('zero','歸零','歸零')}${still?'':btn('grid','格線','格線',` aria-pressed="${cfg.grid}"`)}</div>`;
  else{C.innerHTML=`${back}<div class="k-r" role="radiogroup" aria-label="${pan==='film'?'選相機':'選配件'}">${(pan==='film'?FILMS:ACC.filter(a=>!(a.id==='two'&&half()))).map(x=>`<button type="button" role="radio" data-${pan}="${x.id}">${(pan==='film'?icon:aico)(x)}${x.n}</button>`).join('')}</div>`;here('auto')}};
 // 選中的那個捲到中間
 const here=b=>{const v=(pan==='film'?film():acc()).id;D.querySelectorAll('.k-r button').forEach(x=>{const y=x.dataset[pan]===v;x.setAttribute('aria-checked',y);if(y)x.scrollIntoView({block:'nearest',inline:'center',behavior:b})})};
 const all=()=>{bar();if(pan==='film'||pan==='acc')here('smooth');else panel();redo()};
 const stop=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=null;vd.srcObject=null};
 const torch=async()=>{const t=st&&st.getVideoTracks()[0],c=t&&t.getCapabilities?t.getCapabilities():{},b=q('[data-k=lit]');b.hidden=!front()&&!c.torch;if(c.torch&&!front())try{await t.applyConstraints({advanced:[{torch:lit}]})}catch(x){lit=false}if(on)bar()};
 const start=async()=>{stop();say('');shutter.disabled=true;const md=navigator.mediaDevices;if(!md||!md.getUserMedia)return say('這支手機不能在這裡開相機','用手機的相機拍');
  try{const v={width:{ideal:1920},height:{ideal:1440}};if(uw&&!front())v.deviceId={exact:wide};else v.facingMode={ideal:cfg.face};const s=await md.getUserMedia({audio:false,video:v});if(!on)return s.getTracks().forEach(t=>t.stop());st=s;vd.srcObject=s;await vd.play().catch(()=>{});for(let i=0;i<60&&!vd.videoWidth;i++)await wait(50);if(!on||st!==s)return;if(!vd.videoWidth)throw new Error('video');
   // 有超廣角的話可以切到 0.5 倍，魚眼會自動用它
   if(wide===null&&!front()){const l=await md.enumerateDevices().catch(()=>[]),w=l.find(d=>d.kind==='videoinput'&&/ultra.?wide|超廣角|超广角/i.test(d.label)&&!/front|前置/i.test(d.label));wide=w?w.deviceId:'';if(!on||st!==s)return}
   s.getVideoTracks()[0].onended=()=>{if(on&&st===s&&!document.hidden)start()};shutter.disabled=false;torch();if(!raf)raf=requestAnimationFrame(loop)}
  catch(x){if(!on)return;stop();if(uw){uw=false;wide='';return start()}bar();say(x&&(x.name==='NotAllowedError'||x.name==='SecurityError')?'相機沒有打開。把 app 滑掉再開一次，跳出來問的時候按「允許」。還是不行，就到 iPhone「設定」的 Safari 把「相機」改成「允許」':'相機打不開','用手機的相機拍')}};
 const first=()=>{const[,,w,h]=geo(film(),land()).b[0];L.load(...src());L.raw(w,h,{mirror:front(),zoom:zm});one=sheet(w,h);one.getContext('2d').drawImage(cv,0,0);was='';bar()};
 const make=async()=>{busy=true;try{const f=film(),ld=land(),g=geo(f,ld,ar),m=opt(),t={one:two()?one:null,src:src(),seed:still?seed:Math.random(),...txt()},n=negative(L,cv,g,m,t,ld,ar),a=still?out:develop(L,cv,f,g,m,t);return await Promise.all([jpg(a,.88),jpg(n,.90)])}finally{busy=false;was=''}};
 const shoot=async()=>{if(shutter.disabled||!st||busy)return;shutter.disabled=true;try{for(let i=cfg.timer;i>0&&on;i--){num.hidden=false;num.textContent=i;await wait(1000)}num.hidden=true;if(!on||!st)return;if(lit&&front()){D.classList.add('k-lit');await wait(420);if(!on||!st)return}view.classList.remove('sn');void view.offsetWidth;view.classList.add('sn');
   if(two()&&!one)first();else{const r=make();D.classList.remove('k-lit');const[a,n]=await r;one=null;if(!on)return void o.save(a,n);bar();const u=await o.save(a,n);if(on){last.hidden=false;last.style.backgroundImage=`url(${u})`;last.classList.add('nw');setTimeout(()=>last.classList.remove('nw'),160)}}}
  catch(x){if(on){say('這張沒有拍成功，再按一次');setTimeout(()=>on&&st&&say(''),1800)}}D.classList.remove('k-lit');num.hidden=true;if(on)shutter.disabled=!st};
 // 選第二張照片
 const more=()=>{pk=document.createElement('input');pk.type='file';pk.accept='image/*';pk.onchange=async()=>{const f=pk.files[0];if(!f)return;try{const c=await readPic(f);if(!on)return;one=pic;pic=c;all()}catch(x){say('這張照片打不開，換一張試試');setTimeout(()=>on&&say(''),1800)}};pk.click()};
 const again=()=>{if(still&&one)pic=one;one=null;was=''};
 const vis=()=>{if(!on||still)return;if(document.hidden)stop();else start()},size=()=>{was='';if(still)redo();else bar()};
 const end=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);cancelAnimationFrame(rq);stop();document.removeEventListener('visibilitychange',vis);removeEventListener('resize',size);if(L)L.end();D.onclick=D.onclose=D.oninput=null;D.classList.remove('k-lit');D.innerHTML='';if(D.open)D.close();o.end&&o.end()};
 let p0=0,z0=1;const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 view.addEventListener('touchstart',e=>{if(e.touches.length===2&&!still){p0=gap(e);z0=zm}},{passive:true});view.addEventListener('touchmove',e=>{if(e.touches.length===2&&p0&&!still){zm=Math.min(5,Math.max(1,z0*gap(e)/p0));if(Math.abs(zm-2)<.05)zm=2;bar()}},{passive:true});view.addEventListener('touchend',()=>p0=0,{passive:true});
 D.onclose=end;D.oninput=e=>{const r=e.target.dataset.r;if(r){cfg[r]=+e.target.value;redo();bar()}};
 D.onclick=async v=>{const b=v.target.closest('button'),d=b?b.dataset:{},k=d.k;
  if(!b){if(pan&&v.target.closest('.k-v')){pan='';panel();bar()}return}
  if('film'in d){const h=half();cfg.film=d.film;if(h!==half())again();keep();all()}
  else if('acc'in d){const t=dbl(),f=acc().lens===1;cfg.acc=d.acc;if(t!==dbl())again();all();const g=acc().lens===1;if(f!==g&&!still&&st){const w=g&&!!wide&&!front();if(w!==uw){uw=w;zm=1;start()}}}
  else if(d.z){const z=+d.z,w=z===.5;zm=w?1:z;if(w!==uw){uw=w;start()}bar()}
  else if(k==='x')end();else if(k==='film'||k==='acc'){pan=k;panel();bar()}else if(k==='adj'){pan=pan==='adj'?'':'adj';panel();bar()}else if(k==='back'){pan='';panel();bar()}
  else if(k==='zero'){cfg.ev=cfg.tmp=0;all()}else if(k==='grid'){cfg.grid=!cfg.grid;keep();all()}
  else if(k==='stamp'){cfg.stamp=(cfg.stamp+1)%3;keep();bar();redo()}else if(k==='timer'){cfg.timer={0:3,3:10}[cfg.timer]||0;keep();bar()}else if(k==='lit'){lit=!lit;torch()}
  else if(k==='flip'){cfg.face=cfg.face==='user'?'environment':'user';uw=!front()&&!!wide&&acc().lens===1;zm=1;lit=false;was='';keep();start()}
  else if(k==='rot'){if(pic){pic=turn(pic);if(!one)ar=Math.min(2,Math.max(.5,pic.width/pic.height));redo()}}else if(k==='dice'){seed=Math.random();redo()}else if(k==='again'){again();all()}
  else if(k==='shoot')shoot();else if(k==='last')o.look&&o.look();else if(k==='pick'){end();o.pick&&o.pick()}
  else if(k==='keep'){if(two()&&!one)return more();if(!out||busy)return;b.disabled=true;try{const[a,n]=await make();b.textContent='存好了';await o.save(a,n);end()}catch(x){b.disabled=false;b.textContent='再按一次'}}};
 if(!D.open)D.showModal();bar();panel();
 try{L=lab(cv)}catch(x){return say('這支手機不能套底片')}
 addEventListener('resize',size);document.addEventListener('visibilitychange',vis);
 if(still){pic=await readPic(still.blob);if(!on)return;ar=Math.min(2,Math.max(.5,pic.width/pic.height));all()}else await start()};
window.Film={FILMS,ACC,open,lab,develop,negative,geo};
})();
