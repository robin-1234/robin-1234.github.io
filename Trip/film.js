// 底片相機。按了相機才載入，所有效果都在這支手機上算，畫面不會送出去。
// 做法參考 Dazz：一台相機加一個配件。相機是自己畫的、名字自己取、顏色自己調，不要照抄它的圖和名字，也不要用底片或相機的牌子。這個檔案是公開的，不要寫行程
(()=>{
// 相機的顏色。ev 曝光幾級、wb 白平衡、k 對比、x 紅綠藍各自的對比差一點（暗部和亮部的顏色就會不一樣）、sat 濃度、bp 最黑 wp 最白、sh 暗部染色、hi 亮部吃掉的顏色、hue 動哪個色相 [色相,範圍,轉幾度,彩度,亮度]、bw 黑白
// vig 暗角、hal 光暈 halc 光暈的顏色 th 多亮才暈、gra 顆粒 cn 彩色雜點、sof 鏡頭的軟（負的是銳利）、flash 閃光、leak 漏光、frame 外框、tape 錄影帶
const FILMS=[
{id:'day',n:'日常',c:'#d9c18c',ev:-.100,wb:[1.050,1,.920],k:.660,x:[.02,0,-.05],sat:1.000,bp:.030,wp:.985,sh:[.014,.018,.006],hi:[0,.012,.070],hue:[[110,62,-14,-.06,-.02],[215,62,-6,-.14,-.03],[25,34,1,-.10,.02]],vig:.22,hal:.20,halc:[1,.50,.24],gra:.050,sof:.16,leak:.16},
{id:'milk',n:'奶油',c:'#f3b7c0',ev:.260,wb:[1.060,1,.980],k:.560,x:[-.03,0,-.02],sat:.900,bp:.075,wp:.985,sh:[.034,.016,.030],hi:[0,.022,.040],hue:[[110,62,-8,-.20,.04],[215,62,-8,-.10,.05],[20,36,2,-.14,.02]],vig:.06,hal:.42,halc:[1,.80,.76],th:.45,gra:.040,sof:.45,leak:.10},
{id:'sea',n:'海風',c:'#8fb9cf',ev:-.100,wb:[.950,1,1.070],k:.660,x:[.04,0,-.04],sat:1.020,bp:.028,wp:.985,sh:[0,.018,.036],hi:[.030,.006,0],hue:[[110,62,10,-.06,-.02],[215,62,-7,-.02,0],[20,36,0,-.14,.01]],vig:.20,hal:.14,halc:[.90,.90,1],gra:.045,sof:.10,leak:.08},
{id:'neon',n:'霓虹',c:'#4a4453',ev:.020,wb:[.960,1,1.120],k:.680,x:[.06,0,-.08],sat:1.080,bp:.020,wp:.980,sh:[.006,.020,.046],hi:[0,.014,.020],hue:[[215,62,-8,-.08,0],[0,40,-4,.02,.02],[28,28,0,-.10,0]],vig:.28,hal:.85,halc:[1,.22,.10],gra:.075,sof:.16},
{id:'flash',n:'閃光',c:'#ee9a62',ev:-.160,wb:[1.060,1.010,.900],k:.800,x:[0,.02,-.05],sat:1.040,bp:.022,wp:.990,sh:[.012,.018,.004],hi:[0,.006,.062],hue:[[110,62,-16,-.04,-.04],[215,62,-10,-.12,-.04],[24,36,1,-.10,0],[55,26,-5,-.06,0]],vig:.62,hal:.18,halc:[1,.66,.4],gra:.075,sof:.22,flash:.42,leak:.40},
{id:'ccd',n:'CCD',c:'#c6d2dc',ev:.020,wb:[1.010,1,1.060],k:.760,x:[0,0,-.02],sat:1.020,bp:.012,wp:1,sh:[.004,.004,.018],hi:[.012,0,0],hue:[[205,56,-6,-.02,.01],[330,50,4,.08,.02],[24,36,-3,-.14,.03]],vig:.12,hal:.34,halc:[.84,.76,1],gra:.030,cn:1.100,sof:-.90,flash:.14},
{id:'slide',n:'正片',c:'#6f9a80',ev:-.220,wb:[1.020,1,.985],k:.840,x:[.01,0,-.01],sat:1.200,bp:.008,wp:.995,sh:[0,.002,.014],hi:[0,.004,.020],hue:[[110,62,-4,.04,-.06],[215,62,4,-.04,-.06],[24,34,0,-.08,0]],vig:.24,hal:.10,halc:[1,.70,.5],gra:.026,sof:.04},
{id:'mono',n:'黑白',c:'#b9b4ab',ev:-.040,wb:[1,1,1],k:.840,bw:[.34,.54,.12],sat:1,bp:.026,wp:.980,sh:[.010,.008,.006],hi:[0,.008,.030],vig:.26,hal:.26,halc:[1,1,1],gra:.095,sof:.12},
{id:'frame',n:'白框',c:'#f6f1e7',ev:.100,wb:[1.030,1.010,.930],k:.600,x:[.05,-.01,-.10],sat:.920,bp:.062,wp:.965,sh:[0,.026,.048],hi:[0,.016,.085],hue:[[110,62,8,-.16,-.02],[215,62,-10,-.20,.02],[14,40,5,-.12,.01]],vig:.22,hal:.28,halc:[1,.84,.66],th:.50,gra:.030,sof:.50,frame:'white'},
{id:'half',n:'半格',c:'#fffdf8',ev:-.080,wb:[1.070,1,.880],k:.700,x:[.02,0,-.06],sat:1.000,bp:.034,wp:.975,sh:[.016,.022,.010],hi:[0,.016,.090],hue:[[110,62,-18,-.08,-.02],[215,62,-12,-.18,-.03],[24,34,0,-.10,0]],vig:.28,hal:.26,halc:[1,.50,.28],gra:.090,sof:.24,frame:'half'},
{id:'roll',n:'膠卷',c:'#d8a24a',ev:-.140,wb:[1.050,.995,.930],k:.740,x:[.08,0,-.12],sat:1.000,bp:.022,wp:.975,sh:[0,.022,.038],hi:[0,.020,.095],hue:[[110,62,14,-.14,-.02],[215,62,-12,-.14,-.03],[24,34,-2,-.06,.01]],vig:.22,hal:.50,halc:[1,.40,.18],gra:.060,sof:.12,frame:'roll'},
{id:'tape',n:'錄影帶',c:'#5d5a63',ev:.020,wb:[1.020,1,1.040],k:.620,x:[0,0,-.03],sat:1.120,bp:.060,wp:.960,sh:[.020,.012,.034],hi:[0,.008,.010],hue:[[215,62,6,-.06,0]],vig:.16,hal:.40,halc:[1,.80,.90],th:.52,gra:.040,cn:1,sof:0,tape:1}];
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
// 洗底片：鏡頭的軟、閃光、色片、光暈、星芒、暗角，查表上色，最後漏光和顆粒
const F3=HD+`uniform sampler2D b,l,t;uniform float seed,vig,hal,gra,cn,sof,flash,leak,tape,star,sat;uniform vec3 halc;uniform vec4 gel;uniform vec4 P[10];uniform vec3 Q[10];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.330);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec3 T(vec2 p){return texture2D(u,clamp(p,0.,1.)).rgb;}
vec3 lut(vec3 c){c=clamp(c,0.,1.);float z=c.b*31.,i=floor(z);vec2 p=vec2((c.r*31.+.5)/1024.,(c.g*31.+.5)/32.);return mix(texture2D(l,p+vec2(i/32.,0.)).rgb,texture2D(l,p+vec2(min(i+1.,31.)/32.,0.)).rgb,z-i);}
void main(){float mx=max(R.x,R.y),k=mx/2048.;vec2 e=1./R,q=(v-.5)*R/mx*2.;vec3 c,K=vec3(.299,.587,.114);
if(tape>0.){float ln=floor(v.y*240.),w=smoothstep(.040,0.,v.y)*(.4+.6*n(vec2(v.y*80.,seed*60.)));vec2 p=vec2(v.x+(h(vec2(ln,floor(seed*997.)))-.5)*.0024+w*.07,v.y);float dx=1./330.,L=0.;vec2 m=vec2(0.);
for(int i=0;i<3;i++)L+=dot(T(p+vec2((float(i)-1.)*dx*.6,0.)),K);L/=3.;for(int i=0;i<6;i++){vec3 t=T(p+vec2((float(i)-1.)*dx*2.600,0.));float l=dot(t,K);m+=vec2(t.r-l,t.b-l);}m/=6.;
L+=(L-dot(T(p+vec2(dx*1.800,0.)),K))*.55;c=vec3(L+m.x,L-.509*m.x-.194*m.y,L+m.y)*(.93+.07*sin(v.y*480.*3.14159));
c+=w*(h(vec2(v.x*260.,ln+seed*50.))-.35)*.55;float y=h(vec2(ln,seed*311.));c+=step(.994,y)*.15*smoothstep(.0,.05,v.x-y*50.+49.650)*(1.-smoothstep(.15,.45,v.x-y*50.+49.650));}
else{c=T(v);vec2 o=e*max(k,.6)*1.400;c=mix(c,(T(v+o*vec2(1.,.4))+T(v+o*vec2(-.4,1.))+T(v+o*vec2(-1.,-.4))+T(v+o*vec2(.4,-1.)))*.25,sof);}
c=clamp(c,0.,1.);float r=dot(q,q);c*=1.-vig*smoothstep(.20,1.700,r);
if(gel.a>0.){float l=dot(c,vec3(.34,.48,.18));c=mix(c,gel.rgb*pow(l,.85)*(.20+1.350*(1.-smoothstep(.05,1.500,r)))+vec3(.9,.9,.8)*pow(l,7.)*.25,gel.a);}
c=min(c*(1.+flash*(1.-smoothstep(0.,1.100,r))),1.);vec3 g=texture2D(b,v).rgb*(1.-.86*smoothstep(.30,.85,dot(c,vec3(.333))));if(gel.a>0.)g*=gel.rgb;c=1.-(1.-c)*(1.-clamp(g*halc*hal,0.,1.));
if(star>0.){vec3 S=vec3(0.);for(int i=0;i<10;i++){float z=P[i].z;if(z<=0.)break;vec2 d=(v-P[i].xy)*R/mx;float a=.32,m=1.;for(int j=0;j<4;j++){vec2 o=vec2(cos(a),sin(a));float t=abs(dot(d,o)),y=dot(d,vec2(-o.y,o.x)),w=.0017*(1.-.7*min(t/(z*.20),1.));S+=mix(Q[i],vec3(1.),exp(-t/(z*.040)))*exp(-t/(z*.062*m))*exp(-y*y/(2.*w*w));a+=.7854;m=1.550-m;}float y=dot(d,d)/(z*z);S+=mix(Q[i],vec3(1.),.6)*(exp(-y/.00030)+.28*exp(-y/.0035));}c=1.-(1.-c)*(1.-min(S*star,1.));}
if(gel.a==0.)c=lut(c);else c=mix(c,c*c*(3.-2.*c),.35);
if(leak>0.){float a0=step(.5,fract(seed*7.130)),x=mix(v.x,1.-v.x,a0),w=n(vec2(v.y*2.200+seed*9.,seed*3.))*.55+.08;float a=exp(-x/max(w*.42,.02))*(.55+.45*n(vec2(v.y*3.,seed*5.)));c=1.-(1.-c)*(1.-vec3(1.,.42,.12)*a*leak);}
vec4 z=(texture2D(t,v*R/k/660.+vec2(fract(seed*91.700),fract(seed*37.300)))-.5)*3.;float l=dot(c,K);c+=(z.r+z.gba*cn*step(.01,sat))*gra*mix(.45,1.,smoothstep(.02,.30,l))*(1.-.62*smoothstep(.50,1.,l));
gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
// 顏色表：32 格的立方體攤平成一條。v 是底片的曲線：先換成「幾級曝光」，過 S 形曲線，再在濃度上加彩度（越濃越深，不會變成螢光色），最後動個別的色相、染暗部和亮部
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const look=f=>{const e=2**f.ev,o=Math.log(1/.46-1),lg=(t,i)=>1/(1+Math.exp(-f.k*(1+(f.x?f.x[i]:0))*t+o)),lo=[0,1,2].map(i=>lg(-7.5,i)),hi=[0,1,2].map(i=>lg(2.470,i)),c=[0,0,0];
 return(r,g,b,out,at)=>{c[0]=Math.pow(r,2.200)*f.wb[0]*e;c[1]=Math.pow(g,2.200)*f.wb[1]*e;c[2]=Math.pow(b,2.200)*f.wb[2]*e;if(f.bw)c[0]=c[1]=c[2]=c[0]*f.bw[0]+c[1]*f.bw[1]+c[2]*f.bw[2];
  for(let i=0;i<3;i++)c[i]=Math.max(0,(lg(Math.log2(Math.max(c[i],1e-5)/.18),i)-lo[i])/(hi[i]-lo[i]));
  if(!f.bw){const d=c.map(v=>-Math.log(Math.max(Math.min(v,1),.004))),m=d[0]*.28+d[1]*.57+d[2]*.15,y=Math.exp(-m),s=1+(f.sat-1)*sm(.01,.22,y)*(1-.45*sm(.72,1,y));for(let i=0;i<3;i++)c[i]=Math.exp(-(m+(d[i]-m)*s));
   if(f.hue){const M=Math.max(...c),N=Math.min(...c),C=M-N;if(C>.004){let H=(M===c[0]?((c[1]-c[2])/C+6)%6:M===c[1]?(c[2]-c[0])/C+2:(c[0]-c[1])/C+4)*60,S=C/M,V=M,a=0,p=1,q=1;for(const[h,w,dh,ds,dv]of f.hue){let x=Math.abs(H-h);x=Math.min(x,360-x);if(x<w){const z=.5+.5*Math.cos(Math.PI*x/w);a+=dh*z;p+=ds*z;q+=dv*z*Math.min(1,S*1.600)}}H=(H+a+360)%360/60;S=Math.min(1,S*p);V*=q;const k=n=>{const t=(n+H)%6;return V-V*S*Math.max(0,Math.min(t,4-t,1))};c[0]=k(5);c[1]=k(3);c[2]=k(1)}}}
  for(let i=0;i<3;i++){let v=Math.min(1,c[i]);v=f.bp+(f.wp-f.bp)*v;v+=f.sh[i]*(1-v)**3;v*=1-f.hi[i]*v*v;out[at+i]=Math.max(0,Math.min(255,Math.round(v*255)))}}};
const table=f=>{if(f.t)return f.t;const d=new Uint8Array(1024*32*4),k=look(f);for(let g=0;g<32;g++)for(let b=0;b<32;b++)for(let r=0;r<32;r++){const i=(g*1024+b*32+r)*4;k(r/31,g/31,b/31,d,i);d[i+3]=255}return f.t=d};
// 顆粒：細的加粗的疊在一起，比直接撒亂數像底片
const grain=()=>{const n=512,N=n*n,d=new Uint8Array(N*4),mk=k=>{let a=new Float32Array(N);for(let i=0;i<N;i+=2){const u=Math.sqrt(-2*Math.log(Math.random()+1e-9)),v=Math.random()*6.28319;a[i]=u*Math.cos(v);a[i+1]=u*Math.sin(v)}for(let p=0;p<k;p++){const b=new Float32Array(N);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=y*n;b[r+x]=a[r+x]*.5+(a[r+(x+1)%n]+a[r+(x+n-1)%n])*.25}for(let y=0;y<n;y++){const u=((y+1)%n)*n,w=((y+n-1)%n)*n,r=y*n;for(let x=0;x<n;x++)a[r+x]=b[r+x]*.5+(b[u+x]+b[w+x])*.25}}let s=0;for(let i=0;i<N;i++)s+=a[i]*a[i];s=1/Math.sqrt(s/N);for(let i=0;i<N;i++)a[i]*=s;return a},f=mk(1),g=mk(5),c=[mk(2),mk(2),mk(2)];
 for(let i=0;i<N;i++){d[i*4]=127.5+(f[i]*.80+g[i]*.60)*42;for(let j=0;j<3;j++)d[i*4+1+j]=127.5+c[j][i]*42}return d};
// 一塊畫布：來源（影片或照片）進去，底片出來
const lab=cv=>{const g=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});if(!g)throw new Error('webgl');
 const bind=(i,o)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,o.t)},
 S=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x)||'shader');return x},
 P=f=>{const p=g.createProgram(),l={};g.attachShader(p,S(g.VERTEX_SHADER,VS));g.attachShader(p,S(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'a');g.linkProgram(p);return{p,at:n=>l[n]===undefined?l[n]=g.getUniformLocation(p,n):l[n]}},
 fit=(o,w,h)=>{if(o.w===w&&o.h===h)return;o.w=w;o.h=h;bind(0,o);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);if(!o.f)o.f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,o.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o.t,0)},
 X=()=>{const o={t:g.createTexture()};bind(0,o);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return o};
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const p0=P(F0),p1=P(F1),p2=P(F2),p3=P(F3),src=X(),M=X(),E=X(),A=X(),B=X();let sw=0,sh=0,stars=[];fit(E,4,4);fit(A,108,144);
 const pic=(o,w,h,d,r)=>{bind(0,o);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);if(r){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT)}},TB=X(),GR=X();let now=null;pic(GR,512,512,grain(),true);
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
  bind(0,M);use(p1,{R:[A.w,A.h],th:f.th||.62},['u']);to(A,A.w,A.h);tri();if(m.star)stars=peaks(m.live?stars:[]);
  for(let i=0;i<3;i++){const r=1+i*.9;bind(0,A);use(p2,{d:[r/A.w,0]},['u']);to(B,B.w,B.h);tri();bind(0,B);use(p2,{d:[0,r/A.h]},['u']);to(A,A.w,A.h);tri()}
  if(now!==f){pic(TB,1024,32,table(f));now=f}bind(3,GR);bind(2,TB);bind(1,A);bind(0,M);use(p3,{R:[W,H],seed:m.seed||.37,sat:f.bw?0:1,vig:f.vig,hal:f.hal,halc:f.halc,gra:f.gra,cn:f.cn||.35,sof:f.sof,flash:f.flash||0,leak:m.leak||0,tape:f.tape||0,star:m.star||0,gel:m.gel||[0,0,0,0]},['u','b','l','t']);if(m.star){const a=new Float32Array(40),b=new Float32Array(30);stars.forEach((t,i)=>{a.set([t.x,t.y,t.z,0],i*4);b.set(t.c,i*3)});g.uniform4fv(p3.at('P[0]'),a);g.uniform3fv(p3.at('Q[0]'),b)}to(null,W,H);tri()},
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
// 照片的大小和每一格的位置，最長 2048。位置照 1440 的版面寫，再一起放大。ar 是替現成照片套的時候，照它原本的比例
const U=2048/1440,geo=(f,ld,ar)=>{let W=ld?1440:1080,H=ld?1080:1440,b=[[0,0,W,H]];if(f.frame==='white')b=[ld?[72,60,W-144,H-240]:[66,66,W-132,H-306]];else if(f.frame==='roll')b=[ld?[75,110,1290,860]:[110,75,860,1290]];
 else if(f.frame==='half'){[W,H]=ld?[960,1440]:[1440,960];b=ld?[[0,0,960,708],[0,732,960,708]]:[[0,0,708,960],[732,0,708,960]]}else if(ar){W=ar>1?1440:1440*ar;H=ar>1?1440/ar:1440;b=[[0,0,W,H]]}const r=v=>Math.round(v*U);return{W:r(W),H:r(H),b:b.map(k=>k.map(r))}};
// 底片外面的框：白框是紙，膠卷兩邊有洞
const paper=(x,f,{W,H})=>{if(!f.frame)return;x.save();x.scale(U,U);W/=U;H/=U;x.fillStyle=f.frame==='white'?'#f7f3ea':'#14110f';x.fillRect(0,0,W,H);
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
const CSS=`#cam{border:0;padding:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;background:#0f0e0c;color:#fff;overflow:hidden;overscroll-behavior:none}#cam::backdrop{background:#0f0e0c}
#cam[open]{display:grid;grid-template-rows:auto minmax(0,1fr) 120px auto}#cam button{color:#fff}#cam svg{display:block;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
.k-i{display:block;width:104px;aspect-ratio:6/5;background:url(cam-1.webp) 0 0/500% 400% no-repeat}.k-e{display:grid;place-items:center;width:104px;aspect-ratio:6/5}.k-e svg{width:54px;height:54px;padding:15px;border-radius:50%;background:#24211d;stroke-width:1.600;opacity:.9}
.k-t{display:flex;align-items:center;gap:2px;padding:calc(env(safe-area-inset-top) + 2px) 8px 2px}.k-t>span{flex:1}.k-t button{min-width:46px;height:46px;display:grid;place-content:center;font-size:13px;opacity:.7}.k-t button[aria-pressed=true],.k-t .k-on{opacity:1}#cam .k-t button[aria-pressed=true]{color:#f0d89c}.k-t svg,.k-b svg{width:23px;height:23px;stroke-width:1.600}#cam [data-k=stamp]{font-variant-numeric:tabular-nums;min-width:66px;padding:2px 6px 0}#cam .k-t [data-k=stamp][aria-pressed=true]{color:#ff8c4a}[data-k=stamp] span{display:block;transition:transform .2s}[data-k=stamp].k-side span{transform:rotate(90deg) scale(.86)}
.k-v{position:relative;display:grid;place-items:center;overflow:hidden;touch-action:none}.k-v video{position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none}.k-p{position:relative;border-radius:12px;overflow:hidden}.k-p.k-fr{border-radius:3px}.k-p canvas{position:absolute;display:block;background:#1c1a17}.k-p .k-d{inset:0;width:100%;height:100%;background:none}.k-p.k-gr::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0000 33.200%,#fff6 33.200% 33.500%,#0000 33.500% 66.500%,#fff6 66.500% 66.800%,#0000 66.800%),linear-gradient(#0000 33.200%,#fff6 33.200% 33.450%,#0000 33.450% 66.550%,#fff6 66.550% 66.800%,#0000 66.800%)}.k-v.sn .k-p{animation:sn .22s}@keyframes sn{0%,40%{opacity:0}}
.k-n{position:absolute;font:700 120px/1 ui-rounded,-apple-system,sans-serif;text-shadow:0 2px 30px #000a;pointer-events:none}.k-m{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:0 34px;text-align:center;font-size:15px;color:#fffc}#cam .k-m button,#cam .sv{min-height:48px;padding:0 24px;border-radius:12px;background:#e0cfa5;color:#2e2a25;font-size:16px;font-weight:600}
.k-z,.k-h{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);white-space:nowrap;display:flex;align-items:center;gap:2px;border-radius:22px;background:#000a;font-size:13px}.k-z button{min-width:44px;height:36px;font-variant-numeric:tabular-nums;opacity:.8}#cam .k-z [aria-pressed=true]{opacity:1;color:#f0d89c;font-weight:600}.k-h{bottom:auto;top:12px;padding:5px 4px 5px 6px;gap:8px}.k-h canvas{width:30px;height:38px;border-radius:5px}.k-h button{width:38px;height:38px;display:grid;place-content:center}.k-h svg{width:16px;height:16px;stroke-width:2}
.k-c{display:flex;align-items:center;justify-content:center;gap:2px;padding:4px 12px 0;min-width:0}.k-c>i{font-style:normal;font-size:20px;opacity:.45;padding-bottom:20px}.k-s{display:grid;justify-items:center;width:132px;font-size:13px;transition:transform .12s}.k-s:active{transform:scale(.95)}.k-s span{display:flex;align-items:center;gap:5px;height:22px}.k-s span::after{content:"";width:5px;height:5px;margin-top:-3px;border:solid currentColor;border-width:0 1.500px 1.500px 0;transform:rotate(45deg);opacity:.55}
.k-q{position:absolute;inset:auto 0 0;z-index:3;background:#1b1916;border-radius:20px 20px 0 0;padding:4px 10px calc(env(safe-area-inset-bottom) + 10px);animation:kq .24s cubic-bezier(.2,.8,.3,1)}@keyframes kq{from{transform:translateY(60%)}}.k-hd{display:flex;align-items:center;justify-content:space-between;height:42px;padding-left:10px;font-size:15px;font-weight:600}.k-hd button{min-width:60px;height:42px;font-size:15px}#cam .k-hd button{color:#f0d89c}
.k-r{display:grid;grid-template-columns:repeat(4,1fr);gap:2px}.k-r button{display:grid;justify-items:center;padding:7px 0 8px;font-size:12px;border-radius:14px}.k-r .k-i,.k-r .k-e{width:min(86%,80px)}.k-r .k-e svg{width:42px;height:42px;padding:11px}.k-r [aria-checked=true]{background:#332f28;font-weight:600}#cam .k-r [aria-checked=true]{color:#f0d89c}
.k-g{padding:0 10px}.k-g label{display:flex;align-items:center;gap:14px;height:50px;font-size:14px}.k-g input{flex:1;min-width:0;accent-color:#e0cfa5;height:36px}.k-o{display:flex;gap:10px;padding:6px 10px 4px}.k-o button{flex:1;height:44px;border-radius:12px;background:#2b2823;font-size:14px}#cam .k-o [aria-pressed=true]{color:#f0d89c}
.k-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;justify-items:center;padding:6px 20px calc(env(safe-area-inset-bottom) + 14px)}.k-b>*{grid-row:1;grid-column:1}.k-b .sh,.k-b .sv{grid-column:2}.k-b .rd{grid-column:3}.k-b .sh{position:relative;width:98px;height:82px;display:grid;place-content:center;border:0;padding:0;border-radius:41px;background:url(cam-1.webp) 75% 100%/500% 400% no-repeat;transition:transform .12s;font-size:22px;font-weight:700}#cam .k-b .sh{color:#5b4e33}.k-b .sh:active{transform:scale(.94)}.k-b .sh:disabled{opacity:.6}.k-b .sh.k-wait{opacity:1}.k-b .sh.k-wait::after{content:"";position:absolute;inset:0 8px;border-radius:50%;border:4px solid #0000;border-top-color:#f0d89c;animation:kr .8s linear infinite}@keyframes kr{to{transform:rotate(1turn)}}
.k-l{width:48px;height:64px;border-radius:8px;background:#fff2 center/cover}.k-b .rd{width:50px;height:50px;display:grid;place-content:center}.k-f{position:absolute;inset:0;z-index:4;background:#fffaf0;display:none}#cam.k-lit .k-f{display:block}.k-u{position:fixed;z-index:2;object-fit:contain;background:#0f0e0c;border-radius:10px;pointer-events:none}
@media(max-height:700px){#cam[open]{grid-template-rows:auto minmax(0,1fr) 92px auto}.k-c .k-i,.k-c .k-e{width:78px}.k-c .k-e svg{width:44px;height:44px;padding:12px}.k-b{padding-top:4px;padding-bottom:calc(env(safe-area-inset-bottom) + 8px)}.k-b .sh{width:86px;height:72px;border-radius:36px}.k-r .k-i,.k-r .k-e{width:min(80%,66px)}.k-r button{padding:4px 0 6px}}
@media(orientation:landscape) and (max-height:520px){#cam[open]{grid-template:minmax(0,1fr)/auto minmax(0,1fr) 124px auto}.k-t{flex-direction:column;padding:12px 4px 12px max(8px,env(safe-area-inset-left))}.k-b{grid-template:1fr auto 1fr/auto;padding:12px max(12px,env(safe-area-inset-right)) 12px 4px}.k-b .sh,.k-b .sv{grid-area:2/1}.k-b .rd{grid-area:3/1}.k-c{flex-direction:column;padding:0}.k-c>i{padding:0}.k-s{width:auto}.k-c .k-i,.k-c .k-e{width:92px}.k-q{inset:0 0 0 auto;width:min(430px,58vw);border-radius:20px 0 0 20px;padding:4px max(10px,env(safe-area-inset-right)) 10px 10px;overflow:auto;animation-name:kx}@keyframes kx{from{transform:translateX(40%)}}}
@media(prefers-reduced-motion:reduce){.k-v.sn .k-p,.k-q{animation:none}}`;
// 相機和配件的圖都在 cam-1.webp，5 欄 4 列：先是相機（照 FILMS 的順序）、再來配件、最後是快門。自己用 3D 做的，不是照著哪一台真的相機
const cell=i=>`<i class="k-i" style="background-position:${i%5*25}% ${(i/5|0)*100/3}%"></i>`,icon=f=>cell(FILMS.indexOf(f)),aico=a=>a.id?cell(11+ACC.indexOf(a)):'<i class="k-e"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></i>';
const I={x:'<path d="M5 5l14 14M19 5L5 19"/>',rot:'<path d="M12.500 5.500a7.300 7.300 0 1 1-7.100 5.600M12.500 2.500v6l-4-3z"/>',dice:'<path d="M4 7.500h3.200l8.600 9H20M4 16.500h3.200l2.800-3M13.200 10.200l2.600-2.700H20M17.800 5L20.300 7.500 17.800 10M17.800 14l2.500 2.500-2.500 2.500"/>',adj:'<path d="M4.500 7h8M17.500 7h2M4.500 17h2M11.500 17h8"/><circle cx="15" cy="7" r="2.400"/><circle cx="9" cy="17" r="2.400"/>',timer:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.800M9.500 2.800h5"/>',lit:'<path d="M13 2.800L5.500 13.500h5.700l-1 7.700L18 10.500h-6z"/>',flip:'<path d="M4.500 11a7.600 7.600 0 0 1 13-4.200l2 2M19.500 13a7.600 7.600 0 0 1-13 4.200l-2-2M19.800 4.500v4.300h-4.300M4.200 19.500v-4.300h4.300"/>'},sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
// stamp：1 橫的、2 直的、0 不印。以前存的 true、false 也看得懂
let cfg={film:'day',stamp:1,timer:0,face:'environment',grid:false};try{cfg={...cfg,...JSON.parse(localStorage.getItem('trip-cam'))}}catch(x){}cfg.stamp=+cfg.stamp||0;
const keep=()=>{try{localStorage.setItem('trip-cam',JSON.stringify({film:cfg.film,stamp:cfg.stamp,timer:cfg.timer,face:cfg.face,grid:cfg.grid}))}catch(x){}};
const wait=t=>new Promise(r=>setTimeout(r,t)),p2=v=>String(v).padStart(2,'0'),today=()=>{const n=new Date();return`${n.getFullYear()}-${p2(n.getMonth()+1)}-${p2(n.getDate())}`},clock=()=>{const n=new Date();return p2(n.getHours())+':'+p2(n.getMinutes())},btn=(k,l,h,c='')=>`<button type="button" data-k="${k}" aria-label="${l}"${c}>${h}</button>`;
// 照片讀成畫布，可以轉 90 度
const readPic=async(b,n)=>{const i=new Image,u=URL.createObjectURL(b);try{i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight,m=Math.min(1,n/Math.max(w,h)),c=sheet(Math.round(w*m),Math.round(h*m)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}};
const turn=p=>{const c=sheet(p.height,p.width),x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(p,0,0);return c};
// 手機拍出來的照片，方向和左右不一定和畫面一樣。拿按快門那一刻的畫面 f 來比，轉到最像的
const like=(p,f)=>{const n=20,t=(c,r,m)=>{const s=sheet(n,n),x=s.getContext('2d',{willReadFrequently:true}),a=[];x.translate(n/2,n/2);if(m)x.scale(-1,1);x.rotate(r*Math.PI/2);x.drawImage(c,-n/2,-n/2,n,n);const d=x.getImageData(0,0,n,n).data;let u=0,z=0;for(let i=0;i<d.length;i+=4){const v=d[i]+d[i+1]*2+d[i+2];a.push(v);u+=v/n/n}for(let i=0;i<a.length;i++){a[i]-=u;z+=a[i]*a[i]}z=Math.sqrt(z)||1;return a.map(v=>v/z)},b=t(f,0,0),same=p.width>p.height===f.width>f.height;let w=null;
 for(const r of same?[0,2]:[1,3])for(const m of[0,1]){let s=(r===0||r===1)&&!m?.08:0;t(p,r,m).forEach((v,i)=>s+=v*b[i]);if(!w||s>w.s)w={s,r,m}}for(let i=0;i<w.r;i++)p=turn(p);if(w.m){const c=sheet(p.width,p.height),x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(p,0,0);p=c}return p};
// o.still：替一張現成的照片套底片 {blob,date,time}。o.save(照片,底片)：存一張，回傳縮圖網址。o.look()：點縮圖，o.pick()：改用手機的相機拍，o.end()：關掉以後
const open=async o=>{const D=document.getElementById('cam');if(!document.getElementById('cam-css')){const s=document.createElement('style');s.id='cam-css';s.textContent=CSS;document.head.append(s)}
 const still=o.still;Object.assign(cfg,{acc:'',ev:0,tmp:0});
 D.innerHTML=`<div class="k-t">${btn('x','關閉',sv('x'),' class="k-on"')}<span></span>${still?btn('rot','轉 90 度',sv('rot'),' class="k-on"')+btn('dice','換一種漏光和灰塵',sv('dice'),' class="k-on"'):btn('timer','倒數自拍','')+btn('lit','閃光',sv('lit'),' hidden')}${btn('adj','曝光和色溫',sv('adj'))}${btn('stamp','印上日期','<span></span>')}</div>
 <div class="k-v"><video playsinline muted autoplay></video><div class="k-p"><canvas></canvas><canvas class="k-d"></canvas><div class="k-z" hidden></div><div class="k-h" hidden></div></div><b class="k-n" hidden></b><div class="k-m" hidden></div></div><div class="k-c"></div>
 <div class="k-b">${still?'<button type="button" class="sv" data-k="keep">存成新的一張</button>':`<button type="button" class="k-l" data-k="last" aria-label="看剛剛拍的" hidden></button><button type="button" class="sh" data-k="shoot" aria-label="拍照" disabled></button><button type="button" class="rd" data-k="flip" aria-label="前後鏡頭">${sv('flip')}</button>`}</div><div class="k-q" hidden></div><i class="k-f"></i>`;
 const q=s=>D.querySelector(s),cv=q('canvas'),dv=q('.k-d'),paperE=q('.k-p'),vd=q('video'),view=q('.k-v'),msg=q('.k-m'),num=q('.k-n'),hint=q('.k-h'),zoomE=q('.k-z'),panE=q('.k-q'),shutter=q('[data-k=shoot]'),last=q('[data-k=last]');
 let L=null,st=null,ic=null,cap=null,on=true,raf=0,busy=false,seed=Math.random(),tl=0,sc=.8,av=33,cnt=0,was='',pan='',one=null,pic=null,ar=0,out=null,rq=0,zm=1,wide=null,uw=false,lit=false,pk=null,lv=2;vd.muted=true;
 const film=()=>FILMS.find(f=>f.id===cfg.film)||FILMS[0],half=()=>film().frame==='half',acc=()=>{const a=ACC.find(a=>a.id===cfg.acc)||ACC[0];return a.id==='two'&&half()?ACC[0]:a},dbl=()=>acc().id==='two',two=()=>half()||dbl();
 const front=()=>!still&&cfg.face==='user',land=()=>still?ar>1:innerWidth>innerHeight,src=()=>still?pic&&[pic,pic.width,pic.height]:vd.videoWidth?[vd,vd.videoWidth,vd.videoHeight]:null,dpr=()=>Math.min(3,devicePixelRatio||1);
 const opt=()=>{const a=acc();return{mirror:front(),zoom:zm,lens:a.lens||0,star:a.star||0,gel:a.gel||0,ev:cfg.ev,tmp:cfg.tmp,two:one&&dbl()?1:0}},txt=()=>({date:cfg.stamp?(still?still.date:today()):'',side:cfg.stamp===2,time:still?still.time:clock()});
 const say=(t,b)=>{msg.hidden=!t;msg.innerHTML=t?`<p>${t}</p>${b?btn('pick',b,b):''}`:''};
 const place=g=>{const a=g.W/g.H,vw=Math.max(1,Math.min(view.clientWidth-(land()?0:16),view.clientHeight*a));paperE.className='k-p'+(film().frame?' k-fr':'')+(cfg.grid&&!still?' k-gr':'');paperE.style.width=vw+'px';paperE.style.height=vw/a+'px';return vw/g.W};
 // 拍的時候：半格只看現在這一格
 const paint=()=>{const s=src();if(!L||busy||!s||still)return;const f=film(),hf=half(),ld=land(),G=geo(f,ld),g=hf?{W:G.b[0][2],H:G.b[0][3],b:[[0,0,G.b[0][2],G.b[0][3]]]}:G,B=g.b[0],m=opt(),t=txt(),d=dpr(),key=[view.clientWidth,view.clientHeight,ld,f.id,cfg.acc,cfg.ev,cfg.tmp,cfg.grid,t.date,t.side,f.tape?t.time:'',!!one].join();
  if(key!==was){was=key;const k=place(g),z=k*d,x=dv.getContext('2d');cv.style.left=B[0]*k+'px';cv.style.top=B[1]*k+'px';cv.style.width=B[2]*k+'px';cv.style.height=B[3]*k+'px';dv.width=Math.round(g.W*z);dv.height=Math.round(g.H*z);x.setTransform(z,0,0,z,0,0);if(!hf)paper(x,f,g);x.clearRect(...B);if(!hf||one)mark(x,f,g,t,z);if(m.two){L.load(one,one.width,one.height);L.hold(B[2],B[3],{...m,mirror:false,zoom:1})}}
  const k=paperE.clientWidth/g.W*d*sc;L.load(...s);L.draw(f,Math.max(2,Math.round(B[2]*k)),Math.max(2,Math.round(B[3]*k)),{...m,live:1,seed:(tl%9973)/9973})};
 // 手機跑不動就把取景畫面畫小一點
 const loop=t=>{if(!on||still)return;const d=t-tl;if(d>28){if(d<500){av=av*.92+d*.08;if(++cnt>24&&av>50&&sc>.42){sc*=.8;cnt=0;av=33}}tl=t;paint()}raf=requestAnimationFrame(loop)};
 // 套現成的照片：畫面上的就是會存下來的
 const redo=()=>{if(!still){was='';return}if(rq)return;rq=requestAnimationFrame(()=>{rq=0;const s=src();if(!on||!L||!s)return;const f=film(),g=geo(f,land(),ar);out=develop(L,cv,f,g,opt(),{one:two()?one:null,src:s,seed,...txt()});place(g);cv.hidden=true;dv.width=g.W;dv.height=g.H;dv.getContext('2d').drawImage(out,0,0)})};
 const bar=()=>{const s=q('[data-k=stamp]'),t=q('[data-k=timer]'),b=q('[data-k=lit]'),k=q('[data-k=keep]');s.firstChild.textContent=short(still?still.date:today());s.setAttribute('aria-pressed',!!cfg.stamp);s.classList.toggle('k-side',cfg.stamp===2);q('[data-k=adj]').setAttribute('aria-pressed',pan==='adj'||!!(cfg.ev||cfg.tmp));
  if(t){t.innerHTML=cfg.timer?cfg.timer+' 秒':sv('timer');t.setAttribute('aria-pressed',!!cfg.timer)}if(b)b.setAttribute('aria-pressed',lit);if(shutter)shutter.textContent=two()?(one?'2':'1'):'';if(k)k.textContent=two()&&!one?'選另一張':'存成新的一張';
  zoomE.hidden=!!still||!st;zoomE.innerHTML=[...(wide&&!front()?[.5]:[]),1,2].map(z=>{const y=z===.5?uw:!uw&&(z===1?zm<2:zm>=2),t=z===.5?'.5':y&&zm!==z?zm.toFixed(1):z;return`<button type="button" data-z="${z}" aria-label="${z} 倍" aria-pressed="${y}">${t}${y?'×':''}</button>`}).join('');
  const h=two()&&one;hint.hidden=!h;if(h){hint.innerHTML=`<span>${still?(half()?'兩張都選好了':'兩張疊好了'):half()?(land()?'再拍下面那張':'再拍右邊那張'):'再拍一張疊上去'}</span>${btn('again','第一張不要了',sv('x'))}`;const c=sheet(60,76),x=c.getContext('2d'),r=Math.max(60/one.width,76/one.height);x.drawImage(one,(60-one.width*r)/2,(76-one.height*r)/2,one.width*r,one.height*r);hint.prepend(c)}};
 const slots=()=>{const f=film(),a=acc();q('.k-c').innerHTML=`<button type="button" class="k-s" data-k="film" aria-label="換相機，現在是${f.n}">${icon(f)}<span>${f.n}</span></button><i>+</i><button type="button" class="k-s" data-k="acc" aria-label="${a.id?`換配件，現在是${a.n}`:'加配件'}">${aico(a)}<span>${a.id?a.n:'配件'}</span></button>`};
 // 從下面滑上來的選單，畫面還看得到，可以一台一台試
 const panel=()=>{panE.hidden=!pan;if(!pan){panE.innerHTML='';return}const h=`<div class="k-hd">${{film:'相機',acc:'配件',adj:'調整'}[pan]}${btn('back','收起來','完成')}</div>`;
  if(pan==='adj')panE.innerHTML=`${h}<div class="k-g"><label>曝光<input type="range" min="-1.500" max="1.500" step=".1" value="${cfg.ev}" data-r="ev"></label><label>色溫<input type="range" min="-1" max="1" step=".05" value="${cfg.tmp}" data-r="tmp"></label></div><div class="k-o">${btn('zero','歸零','歸零')}${still?'':btn('grid','格線','格線',` aria-pressed="${cfg.grid}"`)}</div>`;
  else{panE.innerHTML=`${h}<div class="k-r" role="radiogroup" aria-label="${pan==='film'?'選相機':'選配件'}">${(pan==='film'?FILMS:ACC.filter(a=>!(a.id==='two'&&half()))).map(x=>`<button type="button" role="radio" data-${pan}="${x.id}">${(pan==='film'?icon:aico)(x)}${x.n}</button>`).join('')}</div>`;here()}};
 const here=()=>{const v=(pan==='film'?film():acc()).id;panE.querySelectorAll('.k-r button').forEach(x=>x.setAttribute('aria-checked',x.dataset[pan]===v))};
 const all=()=>{bar();slots();if(pan==='film'||pan==='acc')here();else panel();redo()};
 const stop=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=ic=cap=null;vd.srcObject=null};
 // 後鏡頭有真的閃光燈就用它，沒有就一直開著補光；前鏡頭讓螢幕變白
 const bulb=()=>!!(ic&&cap&&cap.fillLightMode&&[...cap.fillLightMode].includes('flash'));
 const torch=async()=>{const t=st&&st.getVideoTracks()[0],c=t&&t.getCapabilities?t.getCapabilities():{},b=q('[data-k=lit]');b.hidden=!front()&&!c.torch&&!bulb();if(c.torch&&!front())try{await t.applyConstraints({advanced:[{torch:lit&&!bulb()}]})}catch(x){if(!bulb())lit=false}if(on)bar()};
 const start=async()=>{stop();say('');shutter.disabled=true;const md=navigator.mediaDevices;if(!md||!md.getUserMedia)return say('這支手機不能在這裡開相機','用手機的相機拍');
  try{const v={width:{ideal:1920},height:{ideal:1440}};if(uw&&!front())v.deviceId={exact:wide};else v.facingMode={ideal:cfg.face};const s=await md.getUserMedia({audio:false,video:v});if(!on)return s.getTracks().forEach(t=>t.stop());st=s;vd.srcObject=s;await vd.play().catch(()=>{});for(let i=0;i<60&&!vd.videoWidth;i++)await wait(50);if(!on||st!==s)return;if(!vd.videoWidth)throw new Error('video');
   // 有超廣角的話可以切到 0.5 倍，魚眼會自動用它
   if(wide===null&&!front()){const l=await md.enumerateDevices().catch(()=>[]),w=l.find(d=>d.kind==='videoinput'&&/ultra.?wide|超廣角|超广角/i.test(d.label)&&!/front|前置/i.test(d.label));wide=w?w.deviceId:'';if(!on||st!==s)return}
   const t=s.getVideoTracks()[0];t.onended=()=>{if(on&&st===s&&!document.hidden)start()};if(typeof ImageCapture==='function'&&ImageCapture.prototype.takePhoto)try{ic=new ImageCapture(t);ic.getPhotoCapabilities().then(c=>{if(on&&st===s){cap=c;torch()}}).catch(()=>{})}catch(x){ic=null}
   shutter.disabled=false;torch();if(!raf)raf=requestAnimationFrame(loop)}
  catch(x){if(!on)return;stop();if(uw){uw=false;wide='';return start()}bar();say(x&&(x.name==='NotAllowedError'||x.name==='SecurityError')?'相機沒有打開。把 app 滑掉再開一次，跳出來問的時候按「允許」。還是不行，就到 iPhone「設定」的 Safari 把「相機」改成「允許」':'相機打不開','用手機的相機拍')}};
 // 按快門：iOS 18.4 以後可以真的拍一張完整的照片，比影片的一格清楚很多。拍不成或太慢，就用按下去那一刻的畫面
 const snap=async()=>{const v=sheet(vd.videoWidth,vd.videoHeight);v.getContext('2d').drawImage(vd,0,0);const m=cap&&cap.fillLightMode?[...cap.fillLightMode]:[],W=cap&&cap.imageWidth&&cap.imageWidth.max,H=cap&&cap.imageHeight&&cap.imageHeight.max;let c=v;
  while(ic&&lv>0){const a=ic,z={},t0=Date.now();if(!front()&&m.includes(lit?'flash':'off'))z.fillLightMode=lit?'flash':'off';if(lv>1&&W>2e3&&H>1400){z.imageWidth=Math.min(W,4032);z.imageHeight=Math.min(H,3024)}
   try{const b=await Promise.race([a.takePhoto(z),wait(6e3).then(()=>{throw new Error('slow')})]),p=await readPic(b,3072);if(Date.now()-t0>2500&&lv>1)lv=1;if(Math.max(p.width,p.height)>=Math.max(v.width,v.height)*.9)c=like(p,v);break}catch(x){lv--;if(!on||ic!==a)break}}
  // 拍完如果畫面停住了，把鏡頭重開
  setTimeout(()=>{const t=st&&st.getVideoTracks()[0];if(on&&t&&!document.hidden&&!busy&&(t.readyState!=='live'||t.muted))start()},1800);return[c,c.width,c.height]};
 const first=s=>{const[,,w,h]=geo(film(),land()).b[0];L.load(...s);L.raw(w,h,{mirror:front(),zoom:zm});one=sheet(w,h);one.getContext('2d').drawImage(cv,0,0);was='';bar()};
 const make=async s=>{busy=true;try{const f=film(),ld=land(),g=geo(f,ld,ar),m=opt(),t={one:two()?one:null,src:s,seed:still?seed:Math.random(),...txt()},n=negative(L,cv,g,m,t,ld,ar),a=still?out:develop(L,cv,f,g,m,t);return await Promise.all([jpg(a,.86),jpg(n,.88)])}finally{busy=false;was=''}};
 // 洗好的先給你看一眼，再縮到左下角
 const pop=u=>{const i=new Image,a=paperE.getBoundingClientRect(),end=()=>{i.remove();if(on)last.style.backgroundImage=`url(${u})`};i.src=u;i.className='k-u';i.alt='';Object.assign(i.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});i.decode().then(()=>{if(!on)return;const b=last.getBoundingClientRect();D.append(i);if(!i.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return setTimeout(end,600);i.animate([{transform:'none',offset:0},{transform:'none',offset:.6,easing:'cubic-bezier(.5,0,.15,1)'},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${b.height/a.height})`,offset:1}],1100).onfinish=end}).catch(end)};
 const shoot=async()=>{if(shutter.disabled||!st||busy)return;shutter.disabled=true;try{for(let i=cfg.timer;i>0&&on;i--){num.hidden=false;num.textContent=i;await wait(1000)}num.hidden=true;if(!on||!st)return;if(lit&&front()){D.classList.add('k-lit');await wait(420);if(!on||!st)return}view.classList.remove('sn');void view.offsetWidth;view.classList.add('sn');shutter.classList.add('k-wait');const s=await snap();D.classList.remove('k-lit');if(!on)return;
   if(two()&&!one)first(s);else{const[a,n]=await make(s);one=null;if(!on)return void o.save(a,n);bar();const u=await o.save(a,n);if(on){last.hidden=false;pop(u)}}}
  catch(x){if(on){say('這張沒有拍成功，再按一次');setTimeout(()=>on&&st&&say(''),1800)}}D.classList.remove('k-lit');num.hidden=true;shutter.classList.remove('k-wait');if(on)shutter.disabled=!st};
 // 選第二張照片
 const more=()=>{pk=document.createElement('input');pk.type='file';pk.accept='image/*';pk.onchange=async()=>{const f=pk.files[0];if(!f)return;try{const c=await readPic(f,2560);if(!on)return;one=pic;pic=c;all()}catch(x){say('這張照片打不開，換一張試試');setTimeout(()=>on&&say(''),1800)}};pk.click()};
 const again=()=>{if(still&&one)pic=one;one=null;was=''},shut=()=>{pan='';panel();bar()};
 const vis=()=>{if(!on||still)return;if(document.hidden)stop();else start()},size=()=>{was='';if(still)redo();else bar()};
 const end=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);cancelAnimationFrame(rq);stop();document.removeEventListener('visibilitychange',vis);removeEventListener('resize',size);if(L)L.end();D.onclick=D.onclose=D.oninput=null;D.classList.remove('k-lit');D.innerHTML='';if(D.open)D.close();o.end&&o.end()};
 let p0=0,z0=1;const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 view.addEventListener('touchstart',e=>{if(e.touches.length===2&&!still){p0=gap(e);z0=zm}},{passive:true});view.addEventListener('touchmove',e=>{if(e.touches.length===2&&p0&&!still){zm=Math.min(5,Math.max(1,z0*gap(e)/p0));if(Math.abs(zm-2)<.05)zm=2;bar()}},{passive:true});view.addEventListener('touchend',()=>p0=0,{passive:true});
 D.onclose=end;D.oninput=e=>{const r=e.target.dataset.r;if(r){cfg[r]=+e.target.value;redo();bar()}};
 D.onclick=async v=>{const b=v.target.closest('button'),d=b?b.dataset:{},k=d.k;
  if(!b){if(pan&&!v.target.closest('.k-q'))shut();return}
  if('film'in d){const h=half();cfg.film=d.film;if(h!==half())again();keep();all()}
  else if('acc'in d){const t=dbl(),f=acc().lens===1;cfg.acc=d.acc;if(t!==dbl())again();all();const g=acc().lens===1;if(f!==g&&!still&&st){const w=g&&!!wide&&!front();if(w!==uw){uw=w;zm=1;start()}}}
  else if(d.z){const z=+d.z,w=z===.5;zm=w?1:z;if(w!==uw){uw=w;start()}bar()}
  else if(k==='x')end();else if(k==='film'||k==='acc'||k==='adj'){pan=pan===k?'':k;panel();bar()}else if(k==='back')shut();
  else if(k==='zero'){cfg.ev=cfg.tmp=0;all()}else if(k==='grid'){cfg.grid=!cfg.grid;keep();all()}
  else if(k==='stamp'){cfg.stamp=(cfg.stamp+1)%3;keep();bar();redo()}else if(k==='timer'){cfg.timer={0:3,3:10}[cfg.timer]||0;keep();bar()}else if(k==='lit'){lit=!lit;torch()}
  else if(k==='flip'){cfg.face=cfg.face==='user'?'environment':'user';uw=!front()&&!!wide&&acc().lens===1;zm=1;lit=false;was='';keep();start()}
  else if(k==='rot'){if(pic){pic=turn(pic);if(!one)ar=Math.min(2,Math.max(.5,pic.width/pic.height));redo()}}else if(k==='dice'){seed=Math.random();redo()}else if(k==='again'){again();all()}
  else if(k==='shoot')shoot();else if(k==='last')o.look&&o.look();else if(k==='pick'){end();o.pick&&o.pick()}
  else if(k==='keep'){if(two()&&!one)return more();if(!out||busy)return;b.disabled=true;try{const[a,n]=await make(src());b.textContent='存好了';await o.save(a,n);end()}catch(x){b.disabled=false;b.textContent='再按一次'}}};
 if(!D.open)D.showModal();bar();slots();
 try{L=lab(cv)}catch(x){return say('這支手機不能套底片')}
 addEventListener('resize',size);document.addEventListener('visibilitychange',vis);
 if(still){pic=await readPic(still.blob,2560);if(!on)return;ar=Math.min(2,Math.max(.5,pic.width/pic.height));all()}else await start()};
window.Film={FILMS,ACC,open,lab,develop,negative,geo,like};
})();
