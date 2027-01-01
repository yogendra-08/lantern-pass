import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const $=id=>document.getElementById(id),V=T.Vector3,{sin,cos,min,max,abs,sign}=Math;
const LEN=4200,rx=s=>60*sin(s/170)+25*sin(s/63),ry=s=>40*(1-s/LEN)+5*sin(s/240)+4,slope=s=>(rx(s+1)-rx(s-1))/2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function height(s,d){const a=abs(d),y=ry(s);if(a<10)return y-.15;const e=a-10,n=sin(s*.047+d*.09)*sin(s*.013-d*.05);
return d<0?y+min(e*.9,38)+n*min(e,14):max(-6,y-e*.8+n*min(e*.3,6))}
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new T.Scene();S.fog=new T.FogExp2(0xb98289,.0034);
const cam=new T.PerspectiveCamera(65,1,.3,2000);
const sky=new T.Mesh(new T.SphereGeometry(1200,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 p;void main(){float h=max(p.y,0.);vec3 c=mix(vec3(.6,.25,.22),vec3(.03,.07,.2),pow(h,.45));float s=max(dot(p,normalize(vec3(.5,.18,-1.))),0.);c+=vec3(1.,.55,.2)*(pow(s,900.)*4.+pow(s,12.)*.35);gl_FragColor=vec4(c,1.);}'}));S.add(sky);
S.add(new T.HemisphereLight(0x8fa6e0,0x3a2a20,1.3));const sun=new T.DirectionalLight(0xffb070,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:300});sun.shadow.bias=-.0005;S.add(sun,sun.target);
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
function mesh(g,m,x=0,y=0,z=0,p=S){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const speckle=(base,n)=>g=>{g.fillStyle=base;g.fillRect(0,0,512,512);for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},.09)`;g.fillRect(rnd()*512,rnd()*512,2,2)}};
const asphalt=canvasTex(512,512,g=>{speckle('#383b42',14000)(g);g.fillStyle='#e8e2d0';g.fillRect(16,0,7,512);g.fillRect(489,0,7,512);g.fillStyle='#f0b93c';g.fillRect(252,0,8,280)});
function ribbon(cols,point,color,material){const p=[],c=[],uv=[],ix=[],n=cols.length,rows=(LEN+400)/4;
for(let i=0;i<=rows;i++){const s=i*4-200;cols.forEach((d,j)=>{const y=point(s,d);p.push(rx(s)+d,y,-s);uv.push(j/(n-1),s/12);const k=color(s,d,y);c.push(k.r,k.g,k.b);if(i<rows&&j<n-1){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n)}})}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=mesh(g,material);m.castShadow=false;return m}
const grass=new T.Color(0x3d5a34),rock=new T.Color(0x77675f),sand=new T.Color(0x9a8260),white=new T.Color(1,1,1),tmp=new T.Color();
const ground=canvasTex(512,512,speckle('#ddd',30000));ground.repeat.set(12,1);
ribbon([-140,-100,-75,-55,-42,-32,-24,-18,-13,-10,-7,0,7,10,13,18,24,32,42,55,75,100,140],height,(s,d,y)=>tmp.copy(y<0?sand:grass).lerp(rock,max(0,min(1,(abs(d)-24)/30+sin(s*.11+d*.3)*.25))).multiplyScalar(.85+rnd()*.3),mat(0xffffff,{vertexColors:true,map:ground}));
ribbon([-6.5,6.5],s=>ry(s),()=>white,mat(0xffffff,{map:asphalt,roughness:.45,metalness:.15}));
const water=mesh(new T.PlaneGeometry(3000,LEN+2000),mat(0x243d5c,{roughness:.12,metalness:.7}),0,-2,-LEN/2);water.rotation.x=-Math.PI/2;
const dummy=new T.Object3D();
function scatter(g,m,n,place){const o=new T.InstancedMesh(g,m,n);o.castShadow=o.receiveShadow=true;for(let i=0;i<n;i++){dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);place(i);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)}S.add(o)}
const trees=[...Array(2600)].map(()=>{const s=rnd()*LEN,d=(rnd()<.65?-1:1)*(12+rnd()*65);return{s,d,h:.6+rnd()}}).filter(t=>height(t.s,t.d)>0);
for(const[g,c,off]of[[new T.CylinderGeometry(.3,.4,3,6),0x4a3222,1.5],[new T.ConeGeometry(2.4,5,8),0x1f4030,4.5],[new T.ConeGeometry(1.7,4,8),0x2b5239,6.8]])scatter(g,mat(c),trees.length,i=>{const{s,d,h}=trees[i];dummy.position.set(rx(s)+d,height(s,d)+off*h,-s);dummy.scale.setScalar(h)});
scatter(new T.DodecahedronGeometry(1),mat(0x6d625e,{flatShading:true}),700,()=>{const s=rnd()*LEN,d=-(10+rnd()*25);dummy.position.set(rx(s)+d,height(s,d),-s);dummy.rotation.set(rnd()*6,rnd()*6,0);dummy.scale.setScalar(.4+rnd()*1.8)});
const along=(s,d,y)=>{dummy.position.set(rx(s)+d,ry(s)+y,-s);dummy.rotation.y=-Math.atan(slope(s))};
scatter(new T.BoxGeometry(.15,.35,4.3),mat(0xb9bcc4,{metalness:.8,roughness:.35}),(LEN+200)/4,i=>along(i*4,7.6,.8));
scatter(new T.BoxGeometry(.2,1,.2),mat(0x555560),(LEN+200)/4,i=>along(i*4,7.7,.4));
scatter(new T.CylinderGeometry(.1,.14,5),mat(0x25252c),105,i=>along(i*40,-8,2.5));
scatter(new T.SphereGeometry(.4),mat(0xffd9a0,{emissive:0xffaa44,emissiveIntensity:4}),105,i=>along(i*40,-8,5.2));
const house=i=>({s:(i<20?1500:3100)+(i%20)*14,d:i%2?14:-14});
for(const[g,m,y]of[[new T.BoxGeometry(7,6,8),mat(0xd9a47c),2.5],[new T.ConeGeometry(6.2,3,4),mat(0x8b3a2c),7],[new T.BoxGeometry(7.1,1.1,1.4),mat(0xffd38a,{emissive:0xff9c3a,emissiveIntensity:2}),3]])scatter(g,m,40,i=>{const{s,d}=house(i);along(s,d,y);if(g.type=='ConeGeometry')dummy.rotation.y+=Math.PI/4});
scatter(new T.BoxGeometry(20,.3,14),mat(0x8a7a6a),40,i=>{const{s,d}=house(i);along(s,d*1.6,-.4)});
for(const t of[800,2400,3600])for(let s=t;s<t+120;s+=4){const a=mesh(new T.CylinderGeometry(9,9,4.6,20,1,true,-Math.PI/2,Math.PI),mat(0x70625c,{side:T.DoubleSide}),rx(s),ry(s),-s);a.rotation.set(-Math.PI/2,0,-Math.atan(slope(s)));if(!(s%16)){const l=mesh(new T.BoxGeometry(2,.2,.5),mat(0xffc080,{emissive:0xffa040,emissiveIntensity:3}),rx(s),ry(s)+8.5,-s)}}
const lh=LEN+40;mesh(new T.CylinderGeometry(3,5,30,16),mat(0xf1e9da),rx(lh)+18,ry(lh)+15,-lh);mesh(new T.SphereGeometry(3.4),mat(0xffe2a0,{emissive:0xffc050,emissiveIntensity:5}),rx(lh)+18,ry(lh)+32,-lh);
const paint=new T.MeshPhysicalMaterial({color:0xb51f2e,metalness:.55,roughness:.28,clearcoat:1}),glass=mat(0x101824,{metalness:.9,roughness:.08}),tail=mat(0x550000,{emissive:0xff1010,emissiveIntensity:1});
function car(body){const c=new T.Group();
const side=(pts,w,m)=>{const sh=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(sh,{depth:w,bevelSize:.12,bevelThickness:.15,bevelSegments:3});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);mesh(g,m,0,0,0,c)};
side([[-2.1,.4],[2.15,.4],[2.25,.65],[1.9,.85],[.7,1],[-1.5,1.05],[-2.15,.95]],1.7,body);side([[-1.35,1.05],[.65,1.05],[0,1.5],[-.8,1.52]],1.35,glass);
mesh(new T.BoxGeometry(1.4,.08,.75),body,0,1.64,.4,c);mesh(new T.BoxGeometry(1.8,.08,.35),body,0,1.22,1.98,c);
c.wheels=[];for(const x of[-.95,.95])for(const z of[-1.4,1.35]){const w=new T.Group(),spin=new T.Group();w.position.set(x,.42,z);const t=mesh(new T.CylinderGeometry(.42,.42,.34,24),mat(0x0c0c0e),0,0,0,spin);t.rotation.z=Math.PI/2;for(let i=0;i<3;i++)mesh(new T.BoxGeometry(.37,.55,.07),mat(0xd5d8de,{metalness:1,roughness:.25}),0,0,0,spin).rotation.x=i*Math.PI/3;w.add(spin);c.add(w);c.wheels.push({w,spin,front:z<0})}
for(const x of[-.6,.6]){mesh(new T.BoxGeometry(.42,.12,.08),mat(0xffffff,{emissive:0xfff0c0,emissiveIntensity:3}),x,.7,-2.33,c);mesh(new T.BoxGeometry(.5,.1,.08),tail,x,.88,2.29,c)}
S.add(c);return c}
const me=car(paint);const beam=new T.SpotLight(0xffe6bb,250,70,.5,.6,1.7);beam.position.set(0,1,-2);beam.target.position.set(0,0,-20);me.add(beam,beam.target);
const traffic=[...Array(16)].map((_,i)=>({m:car(mat([0x2f6f8f,0xd9d2c0,0x49634a,0xd08a2a][i%4],{metalness:.5,roughness:.35})),s0:220+i*250,dir:i%2?1:-1}));
const lanterns=[...Array(60)].map((_,i)=>{const s=90+i*68;return{s,d:sin(i*2.3)*4,m:mesh(new T.OctahedronGeometry(.6),mat(0xffc050,{emissive:0xff9a20,emissiveIntensity:3}))}});
const gates=[700,1400,2100,2800,3500,LEN];for(const s of gates){const m=mat(0x70ffd0,{emissive:0x30d0a0,emissiveIntensity:2});for(const d of[-7,7])mesh(new T.BoxGeometry(.4,7,.4),m,rx(s)+d,ry(s)+3.5,-s);mesh(new T.BoxGeometry(14.4,.5,.4),m,rx(s),ry(s)+7,-s)}
const comp=new EffectComposer(R);comp.addPass(new RenderPass(S,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(512,512),.55,.5,.9));comp.addPass(new OutputPass());
const resize=()=>{R.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=resize;resize();
let ac,eng,engG,skid,master,muted=false;
function audio(){if(ac)return ac.resume();ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);
const gain=(v,to=master)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},lp=ac.createBiquadFilter();engG=gain(0);lp.frequency.value=600;lp.connect(engG);eng=ac.createOscillator();eng.type='sawtooth';eng.connect(lp);eng.start();
const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
const noise=(f,v)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=gain(v);n.buffer=buf;n.loop=true;b.type='bandpass';b.frequency.value=f;n.connect(b).connect(g);n.start();return g};noise(300,.04);skid=noise(1800,0);
for(const f of[110,164.8,220,261.6]){const o=ac.createOscillator();o.frequency.value=f;o.connect(gain(.018));o.start()}}
function beep(f,dur=.3,type='sine'){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(g).connect(master);o.start();o.stop(ac.currentTime+dur)}
const keys={};let state='menu',P,view=0;
function reset(){P={x:rx(10)+3,z:-10,h:-Math.atan(slope(10)),vf:0,vl:0,steer:0,time:60,t:0,score:0,hp:100,gate:0,hit:0};lanterns.forEach(l=>l.m.visible=true);cam.position.set(P.x,ry(10)+5,P.z+10)}
function menu(st,msg,btn){state=st;$('menu').style.display='grid';$('msg').textContent=msg;$('go').textContent=btn;if(ac){engG.gain.value=0;ac.suspend()}}
function play(){if(state!='pause')reset();state='play';$('menu').style.display='none';audio();$('go').blur()}
$('go').onclick=play;$('col').oninput=e=>paint.color.set(e.target.value);
function press(k){if(k=='escape'||k=='p'){if(state=='play')menu('pause','Paused','Resume');else if(state=='pause')play()}if(k=='r'&&state!='menu'){state='over';play()}if(k=='c')view=(view+1)%3;if(k=='m'&&master)master.gain.value=(muted=!muted)?0:1}
const map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
onkeydown=e=>{const k=e.key.toLowerCase();if(k==' '||map[k])e.preventDefault();keys[map[k]||k]=1;if(!e.repeat)press(k)};onkeyup=e=>{const k=e.key.toLowerCase();keys[map[k]||k]=0};onblur=()=>{for(const k in keys)keys[k]=0;if(state=='play')press('p')};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.onpointerdown=()=>{keys[k]=1;press(k)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=0}
const end=m=>{const best=max(P.score|0,+localStorage.lp||0);localStorage.lp=best;menu('over',`${m} Score ${P.score|0}. Best ${best}.`,'Drive again')};
function damage(n){if(P.hit>0)return;P.hit=1;P.hp-=n;beep(70,.4,'square')}
function step(dt){const gp=navigator.getGamepads?.()[0],ax=gp&&abs(gp.axes[0])>.12?gp.axes[0]:0;
const gas=keys.w||gp?.buttons[7].value||0,brake=keys.s||gp?.buttons[6].value||0,hand=keys[' ']||gp?.buttons[0].pressed;
P.t+=dt;P.time-=dt;P.hit-=dt;
P.steer+=(((keys.a?1:0)-(keys.d?1:0)-ax)-P.steer)*min(1,dt*7);
let s=-P.z;const off=abs(P.x-rx(s))>6.5;
P.vf+=(gas*19*max(0,1-P.vf/62)-brake*(P.vf>0?30:8)-P.vf*(off?.7:.06)-(hand?sign(P.vf)*9:0)-(ry(s+2)-ry(s-2))/4*9)*dt;P.vf=max(P.vf,-10);
const yaw=P.steer*2*min(1,abs(P.vf)/10)/(1+abs(P.vf)/48)*sign(P.vf)*(hand?1.5:1);P.h+=yaw*dt;
P.vl+=yaw*P.vf*dt*(hand?.6:.12);P.vl*=Math.exp(-(hand?1.6:off?3:8)*dt);
P.x+=(-sin(P.h)*P.vf+cos(P.h)*P.vl)*dt;P.z+=(-cos(P.h)*P.vf-sin(P.h)*P.vl)*dt;
s=-P.z;const d=P.x-rx(s);
if(abs(d)>6.6){const impact=abs(P.vf*sin(P.h+Math.atan(slope(s))));P.x=rx(s)+sign(d)*6.6;P.h+=(-Math.atan(slope(s))-P.h)*min(1,dt*5);P.vf*=1-dt*1.2;P.vl=0;if(impact>9)damage(impact*.6)}
if(s<0){P.z=0;P.vf=0}
for(const t of traffic){const q=t.m.position;if(abs(q.z-P.z)<4&&abs(q.x-P.x)<2){damage(20);P.vf*=.4;P.x+=sign(P.x-q.x||1)*1.2}}
for(const l of lanterns)if(l.m.visible&&abs(l.s-s)<2.5&&abs(rx(l.s)+l.d-P.x)<2){l.m.visible=false;P.score+=250;beep(880)}
P.score+=max(0,P.vf)*dt*(1+(abs(P.vl)>3?3:0));
if(s>=gates[P.gate]){P.gate++;if(P.gate==gates.length){P.score+=P.time*100+P.hp*20;return end('You reached the lighthouse.')}P.time+=25;beep(523,.6);beep(784,.8)}
if(P.hp<=0)end('The car is wrecked.');else if(P.time<=0)end('Dusk ran out.')}
let last=performance.now(),acc=0,clock=0;const look=new V();reset();
R.setAnimationLoop(now=>{const dt=min(.1,(now-last)/1000);last=now;
if(state!='pause'){clock+=dt;for(const t of traffic){const s=((t.s0+t.dir*clock*14)%LEN+LEN)%LEN;t.m.position.set(rx(s)+t.dir*3,ry(s),-s);t.m.rotation.y=-Math.atan(slope(s))+(t.dir<0?Math.PI:0);for(const w of t.m.wheels)w.spin.rotation.x-=dt*33}}
if(state=='play'){acc+=dt;while(acc>1/120&&state=='play'){step(1/120);acc-=1/120}}
const s=-P.z,y=ry(s);me.position.set(P.x,y,P.z);me.rotation.set((ry(s+2)-ry(s-2))/4,P.h,P.steer*P.vf*.0012,'YXZ');
for(const w of me.wheels){w.spin.rotation.x-=P.vf*dt/.42;if(w.front)w.w.rotation.y=P.steer*.45}
tail.emissiveIntensity=keys.s?5:1;for(const l of lanterns){l.m.position.set(rx(l.s)+l.d,ry(l.s)+1.3+sin(clock*3+l.s)*.2,-l.s);l.m.rotation.y=clock*2}
const[back,up]=[[8,3.2],[14,6],[.1,1.75]][view],f=new V(-sin(P.h),0,-cos(P.h));
const want=new V(P.x,y+up,P.z).addScaledVector(f,-back);view==2?cam.position.copy(want):cam.position.lerp(want,1-Math.exp(-7*dt));
if(state=='menu')cam.position.set(P.x+sin(clock*.2)*9,y+3,P.z+cos(clock*.2)*9);
look.set(P.x,y+1.3,P.z).addScaledVector(f,state=='menu'?0:9);cam.lookAt(look);cam.fov=65+abs(P.vf)*.3;cam.updateProjectionMatrix();
sky.position.copy(cam.position);sun.position.set(P.x+40,y+35,P.z-60);sun.target.position.copy(me.position);
if(ac&&state=='play'){const gear=min(5,abs(P.vf)/12|0);eng.frequency.value=45+(abs(P.vf)-gear*12)*7+gear*6;engG.gain.value=.09;skid.gain.value=abs(P.vl)>2.5?.15:0}
$('l').innerHTML=`Time ${max(0,P.time).toFixed(1)}<br>Condition ${max(0,P.hp)|0}%`;$('r').innerHTML=`Score ${P.score|0}<br>${max(0,(LEN-s)/1000).toFixed(2)} km to go`;$('spd').textContent=(abs(P.vf)*3.6|0)+' km/h';
comp.render()});
window.game={get p(){return P},get state(){return state}};
