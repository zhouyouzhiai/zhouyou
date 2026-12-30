'use strict';
// Orthographic mini scene. +Y is up, +Z points towards the viewer.
const pointerCat=(()=>{
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI,hypot}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const canvas=document.createElement('canvas');
 canvas.id='pointerCat';canvas.setAttribute('aria-hidden','true');
 const ink=[.125,.119,.17],coat=[.16,.155,.205],paw=[.205,.196,.252],mint=[.56,.872,.702],
       gold=[1,.815,.295],dark=[.045,.036,.07],white=[1,1,.98];
 function renderer(){
  canvas.width=canvas.height=384;
  const g=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true});
  if(!g)return null;
  const program=g.createProgram();
  function shader(type,src){
   const sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(program,sh);g.deleteShader(sh)
  }
  shader(g.VERTEX_SHADER,`
   attribute vec3 point;
   uniform vec3 origin,scale;
   uniform mat3 basis;
   uniform float taper;
   varying vec3 normal;
   void main(){
    vec3 p=point;
    p.xz*=1.-taper*(p.y+.3);
    vec3 q=basis*(scale*p)+origin;
    gl_Position=vec4(q.x/72.,(q.y*.90-q.z*.436-19.)/72.,-(q.z*.90+q.y*.436)/120.,1.);
    normal=basis*((point+vec3(0.,taper*.36,0.))/scale);
   }`);
  shader(g.FRAGMENT_SHADER,`
   precision mediump float;
   uniform vec3 color;
   varying vec3 normal;
   void main(){
    vec3 n=normalize(normal);
    float k=dot(n,vec3(-.47,.79,.39));
    float rim=pow(1.-max(0.,dot(n,vec3(0.,.436,.9))),3.);
    vec3 shaded=color*(.8+.21*k+.11*smoothstep(-.12,.04,k));
    gl_FragColor=vec4(shaded+vec3(.14,.18,.23)*rim,1.);
   }`);
  g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error('Cat WebGL program');
  g.useProgram(program);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);
  const loc=k=>g.getUniformLocation(program,k);
  const origin=loc('origin'),scale=loc('scale'),basis=loc('basis'),color=loc('color'),taper=loc('taper');
  const vertices=[],idx=[],n=24,m=16;
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const a=PI*i/m-PI/2,b=2*PI*j/n;
   vertices.push(cos(a)*sin(b),sin(a),cos(a)*cos(b));
   const k=i*(n+1)+j;
   if(i<m&&j<n)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
  }
  function buffer(target,values){
   g.bindBuffer(target,g.createBuffer());g.bufferData(target,values,g.STATIC_DRAW)
  }
  buffer(g.ARRAY_BUFFER,new Float32Array(vertices));buffer(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));
  const point=g.getAttribLocation(program,'point');
  g.enableVertexAttribArray(point);g.vertexAttribPointer(point,3,g.FLOAT,false,0,0);
  function part(pos,size,mat,tint,tip=0){
   g.uniform3fv(origin,pos);g.uniform3fv(scale,size);g.uniformMatrix3fv(basis,false,mat);
   g.uniform3fv(color,tint);g.uniform1f(taper,tip);g.drawElements(g.TRIANGLES,idx.length,g.UNSIGNED_SHORT,0)
  }
  // Local axes of the trunk and the independently articulated head.
  function axes(yaw,pitch=0,roll=0){
   const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch),r=cos(roll),t=sin(roll);
   return [c*r-s*v*t,u*t,-s*r-c*v*t,-c*t-s*v*r,u*r,s*t-c*v*r,s*u,v,c*u]
  }
  const at=([a,b,c],m,x,y,z)=>[a+x*m[0]+y*m[3]+z*m[6],b+x*m[1]+y*m[4]+z*m[7],c+x*m[2]+y*m[5]+z*m[8]];
  // Roll the entire skeleton around the trunk, keeping head and paws attached.
  function rolled(m,a){
   if(!a)return m;
   const c=cos(a),s=sin(a);
   for(let i=0;i<9;i+=3){
    const x=m[i],y=m[i+1];
    m[i]=c*x-s*y;m[i+1]=s*x+c*y
   }
   return m
  }
  function dozing(time,amount){
   for(let i=0;i<3;i++){
    const t=(time*.45+i/3)%1,k=amount*sin(PI*t)*(.7+.6*t);
    if(k<.08)continue;
    const x=-20-11*t+2*sin(t*6),y=36+30*t;
    for(const s of [-1,1])part([x,y+s*3*k,3],[3.5*k,.85*k,.9],axes(0,0,.1),white);
    part([x,y,3],[4.65*k,.85*k,.9],axes(0,0,.78),white)
   }
  }
  function stars(time,amount){
   for(let i=0;i<3;i++){
    const t=time*5+i*PI*2/3,k=amount*(.94+.23*cos(t));
    const pos=[26*sin(t),39+2*sin(2*t),15*cos(t)];
    const mat=axes(0,.42,.28*sin(time*6+i));
    part(pos,[4*k,1.22*k,1],mat,gold,.1);
    part(pos,[1.2*k,5*k,1],mat,gold,.1)
   }
  }
  return function frame(time,angle,stride,run,sit,tap,gaze,nap,stretch,fall,dizzy,rollOver,hello=0,flip=1){
   g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   const breath=sin(time*2.65)*(.65+.32*nap),lift=run*2.6*sin(stride)**2;
   // Pivot around the cat's local left/right axis while the trunk follows a jump arc.
   const air=clamp((flip-.16)/.64,0,1),tuck=sin(PI*air);
   const crouch=sin(PI*clamp(flip/.16,0,1))+.72*sin(PI*clamp((flip-.8)/.2,0,1));
   const height=24*4*air*(1-air)-3*crouch;
   const pitch=-2*PI*(air-.058*sin(2*PI*air));
   function rig(...a){
    const m=rolled(axes(...a),rollOver);
    if(air>0&&air<1)for(let i=0;i<9;i+=3){
     const z=m[i]*sin(angle)+m[i+2]*cos(angle);
     const dz=z*(cos(pitch)-1)-m[i+1]*sin(pitch);
     m[i]+=dz*sin(angle);m[i+2]+=dz*cos(angle);
     m[i+1]=m[i+1]*cos(pitch)+z*sin(pitch)
    }
    return m
   }
   const body=rig(angle),pivot=16+5*tuck;
   const base=[-pivot*body[3],pivot*(1-body[4])+lift+height,-pivot*body[5]];
   const pt=(...p)=>at(base,body,...p);
   const down=nap+stretch*.55;
   part(pt(0,14-sit-4*nap+stretch*4,0),[11.6,11.8-2*nap,16.5+3*down],body,ink);
   part(pt(0,16+breath-5*down,8),[11,12-2*down,11],body,coat);
   for(const s of [-1,1])for(const front of [-1,1]){
    const phase=stride+(s===front?0:PI),step=run*7*cos(phase),up=run*6*Math.max(0,sin(phase));
    const raised=front===1&&s===(sin(angle)>.05?1:-1)?tap:0;
    const kick=fall*(2+2*sin(time*11+s*front));
    const y=4+up+raised*17-lift*.55+kick+9*tuck+3*crouch;
    const reach=front===1?16*nap+21*stretch:-4*down;
    const z=front*10+step+(front===1?4:9)*sit+raised*11+reach;
    part(pt(s*7,(y+13)/2-2*down,z*.72),[4.2,7-2*down,5+2*raised+Math.abs(reach)*.32],body,ink);
    part(pt(s*(7+2*nap),y,z+1),[4.6,4.2,5.6],body,paw);
    if(raised>.1)part(pt(s*7,y,z+6),[2.65,2.3,1.15],body,mint)
   }
   // Tail curls along the flank at rest, then straightens on waking.
   const curl=nap+.48*fall+.9*tuck;
   for(let k=0;k<=18;k++){
    const f=k/18,r=3.25-.6*f;
    const x=f*(11+sin(time*3-f*2)*8)*(1-curl)+curl*18*sin(f*2.4);
    const y=(15+f*(32-run*17)+sin(f*PI)*2)*(1-curl)+curl*(9-f*5);
    const z=(-12-14*sin(f*2.7)-run*18*f)*(1-curl)+curl*(-13+f*f*29);
    part(pt(x,y,z),[r,r,r],body,ink)
   }
   const tilt=.22-.52*tuck-.15*crouch+.27*hello+.045*sin(time*2.4)+.14*tap-.14*nap+.17*stretch+.08*dizzy;
   const roll=.045*sin(time*1.8)+.21*hello+.13*tap-.16*nap+.2*dizzy*sin(time*10);
   const face=rig(angle+gaze,tilt,roll);
   const head=pt(0,31-3*tuck-2*crouch+breath+sit*2-run*3+tap*2-15*nap-12*stretch,13-sit*6+5*down);
   const hp=(...p)=>at(head,face,...p);
   part(head,[18,15.8,15.6],face,coat);
   const blink=Math.min(1,Math.abs((time+1.4)%3.6-.12)*10)*(1-nap)*(1-.44*hello);
   for(const s of [-1,1]){
    const twitch=.13*hello+.14*Math.max(0,cos(time*3.2+s))**22;
    const ear=rig(angle+gaze,tilt,roll-s*(.42+.13*tap+.25*nap+twitch+.05*sin(time*4+s)));
    part(hp(s*12.5,12.2,0),[8.3,12,5.5],ear,coat,.66);
    part(hp(s*13.5,14.6,3.1),[4.9,7,2.5],ear,mint,.68);
    const eye=rig(angle+gaze+s*.32,tilt,roll);
    if(nap>.86){
     for(const side of [-1,1])part(hp(s*7+side*2.15,-.45,13.85-side*s*1.1),[2.8,.78,.96],rig(angle+gaze+s*.4,tilt,roll+side*.27),gold);
    }else if(dizzy>.32){
     part(hp(s*7,0,13.4),[6.1,6.6,2.2],eye,gold);
     for(let i=0;i<22;i++){
      const a=i*.47-time*6,r=.2+i*.205;
      part(at(hp(s*7,0,13.4),eye,r*cos(a),r*sin(a),2.3),[1,1,.7],eye,dark)
     }
    }else{
     const h=Math.max(.06,blink);
     part(hp(s*7,0,13.3),[6,6.9*h,2.15],eye,gold);
     part(hp(s*6.95,.2,14.25),[4.8,5.65*h,1.95],eye,dark);
     if(blink>.4)part(hp(s*7-1.25,2.4*h,16.05),[1.33,1.4*h,.82],face,white)
    }
   }
   part(hp(0,-4.2,15.1),[1.2,.85,.75],face,[1,.77,.67]);
   if(nap>.85)dozing(time,(nap-.85)/.15);
   if(dizzy>.05)stars(time,dizzy)
  }
 }
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const delta=a=>Math.atan2(sin(a),cos(a));
 let draw,enabled=false,shown=false,raf=0,last=0,idle=0,tapped=-1000,tx=0,ty=0,x=0,y=0,yaw=0,phase=0,pace=0;
 let greeted=-Infinity,side=1,vx=0,vy=0,flipped=-Infinity,flipYaw=0;
 let nap=0,wake=-Infinity,spin=-Infinity,startYaw=0,sign=1;
 // Measure signed changes of heading, ignoring jitter, straight reversals and pauses.
 let path=null;
 function circle(now){
  if(!path||now-path.last>460||now-path.start>4700){
   path={x:tx,y:ty,start:now,last:now,turn:0,total:0,length:0};
   return
  }
  const dx=tx-path.x,dy=ty-path.y,len=hypot(dx,dy);
  if(len<9)return;
  const heading=Math.atan2(dy,dx);
  const turn=path.angle==null?0:delta(heading-path.angle);
  if(Math.abs(turn)>2.25||len>190){path=null;return}
  path.angle=heading;path.x=tx;path.y=ty;path.last=now;
  path.turn+=turn;path.total+=Math.abs(turn);path.length+=len;
  if(Math.abs(path.turn)>4.9*PI&&Math.abs(path.turn)>path.total*.58&&path.length>355){
   spin=now;startYaw=delta(yaw);sign=Math.sign(path.turn);path=null
  }
 }
 function stop(){
  if(mobile)return;
  cancelAnimationFrame(raf);raf=0;shown=false;vx=vy=0;flipped=greeted=-Infinity;nap=0;wake=spin=-Infinity;path=null;
  canvas.classList.remove('visible')
 }
 // The touch companion stays in its own home-page slot. No touch handlers.
 let mobile=false,visible=false,timer=0,started=0;
 function ready(){
  if(draw===undefined){
   try{draw=renderer()}catch{draw=null}
  }
  return !!draw
 }
 const watch=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  schedule()
 });
 function schedule(){
  clearTimeout(timer);
  if(!mobile||!visible||document.hidden||!draw)return;
  if(document.body.matches('.pure,.insideSection,.reading')||document.querySelector('dialog[open],#musicCard.expanded')){
   timer=setTimeout(schedule,320);return
  }
  const time=performance.now()/1000,t=(time-started)%26;
  const pulse=(start,duration)=>sin(PI*clamp((t-start)/duration,0,1));
  const hold=(a,b,ramp)=>smooth((t-a)/ramp)*smooth((b-t)/ramp);
  const tap=pulse(1.4,.65)+pulse(2.17,.61)+pulse(22.8,.75);
  const sleep=hold(5.2,12.1,1.2);
  const stretch=pulse(11.98,1.38);
  const sit=(hold(.2,5.9,.9)+hold(20.4,25.7,.9))*(1-sleep);
  const steps=hold(14,15.9,.45);
  const dizzy=hold(17,19.3,.46),fall=hold(17.25,19.7,.62);
  const yaw=.34*cos(t*1.2)+4*PI*smooth((t-15.8)/1.58)-.7*sleep;
  const flip=clamp(t-20.5,0,1);
  const pose=flip>0&&flip<1?'flip':sleep>.88?'sleep':stretch>.01?'stretch':dizzy>.2?'dizzy':tap>.1?'wave':steps>.05?'steps':t>15.8&&t<17.4?'spin':'sitting';
  if(canvas.dataset.pose!==pose)canvas.dataset.pose=pose;
  draw(time,yaw,t*13,steps,sit,tap,.2*sin(t*1.9)+.25*sleep,sleep,stretch,fall,dizzy,-1.54*fall,0,flip);
  timer=setTimeout(schedule,sleep>.95?105:steps||t>15.8&&t<19.8?42:58)
 }
 function sync(){
  const desktop=fine.matches&&!prefs.simple;
  document.documentElement.classList.toggle('xiao-pointer',desktop&&prefs.catCursor);
  enabled=desktop&&prefs.catChase&&!reduce.matches;
  const home=document.getElementById('home');
  const standby=!fine.matches&&!prefs.simple&&prefs.catIdle&&!reduce.matches&&home;
  if(standby&&ready()){
   if(mobile&&canvas.parentNode===home)return;
   stop();mobile=true;started=performance.now()/1000;
   canvas.style.cssText='';canvas.className='standby visible';
   home.append(canvas);watch.observe(canvas);
   return
  }
  if(mobile){
   clearTimeout(timer);watch.disconnect();mobile=visible=false;
   canvas.className='';canvas.remove()
  }
  if(!enabled)stop()
 }
 function tick(now){
  raf=0;
  if(!shown||!enabled||document.hidden||document.body.classList.contains('pure')||document.querySelector('dialog[open]'))return stop();
  const flip=clamp((now-flipped)/1000,0,1);
  const rest=(now-idle)/1000,t=Math.min(4,(now-spin)/1000),w=(now-wake)/1000;
  const tumble=t<3.25,asleep=rest>6&&nap>.99&&!tumble;
  const elapsed=(now-last)/1000;
  if(elapsed<(asleep?.098:rest>2&&!tumble?.032:.015)){raf=requestAnimationFrame(tick);return}
  const dt=Math.min(elapsed,.05);last=now;
  if(flip<1){
   canvas.dataset.pose='flip';
   draw(now/1000,flipYaw,phase,0,0,0,0,0,0,0,0,0,0,flip);
   raf=requestAnimationFrame(tick);return
  }
  const dx=tx-x,dy=ty-y,d=hypot(dx,dy)||1;
  const dir=Math.atan2(dx,dy*1.35);
  const stretch=Math.sin(PI*smooth((w-.22)/.55));
  const recovering=1-smooth((t-2.55)/.7);
  const fall=smooth((t-.86)/.5)*recovering;
  const dizzy=smooth((t-.65)/.35)*(1-smooth((t-2.39)/.53));
  const spinProgress=1-(1-clamp(t/1.06,0,1))**1.7;
  const rollOver=sign*(fall*1.53+.23*dizzy*sin(t*12)*(1-fall)+.14*fall*sin(t*7));
  nap=Math.max(0,Math.min(smooth((rest-4.7)/1.15),nap+dt*1.45));
  const rising=1-smooth(w/.38);
  const sleep=nap+rising;
  // Keep the cat solid. When the pointer touches it, look up and take a short side step.
  if(d<43&&now-greeted>1400&&!tumble&&w>.65){
   greeted=now;side=x<innerWidth/2?1:-1
  }
  const hello=sin(PI*smooth((now-greeted)/840));
  const distance=d>93?d-93:Math.min(0,d-69);
  const follow=smooth((w-.48)/.38)*smooth((t-2.99)/.32);
  const speed=clamp(distance*8.4,-260,1600)*follow;
  const smoothing=1-Math.exp(-dt*19);
  vx+=(dx/d*speed+side*hello*92-vx)*smoothing;
  vy+=(dy/d*speed-vy)*smoothing;
  x=clamp(x+vx*dt,61,innerWidth-61);
  y=clamp(y+vy*dt,67,innerHeight-58);
  const target=rest>4.15||w<.68?-.62:rest>1.15?.27*sin(dir):dir;
  if(tumble)yaw=startYaw+(sign*(4*PI+.27)-startYaw)*spinProgress;
  else yaw+=delta(target-yaw)*(1-Math.exp(-dt*11));
  phase+=Math.min(26,Math.abs(speed)*.092)*dt;
  pace+=(Math.min(1,Math.abs(speed)/240)-pace)*(1-Math.exp(-dt*15));
  const sit=smooth((rest-.52)/.58)*(1-sleep);
  const tap=(!tumble&&w>.72)?Math.max(.52*hello,sin(PI*clamp((now-tapped)/430,0,1))):0;
  const gaze=tumble?0:clamp(delta(dir-yaw),-.4,.4)*(1-sleep)*(1-stretch)+.25*sleep;
  const state=tumble?(t<.86?'spinning':t<2.55?'dizzy':'recovering'):w<.78?'stretch':hello>.2?'greet':sleep>.9?'sleep':sleep>0?'lying':sit>.8?'sitting':'following';
  if(canvas.dataset.pose!==state)canvas.dataset.pose=state;
  canvas.style.transform='translate3d('+(x-96).toFixed(2)+'px,'+(y-96).toFixed(2)+'px,0)';
  draw(now/1000,yaw,phase,pace,sit,tap,gaze,sleep,stretch,fall,dizzy,rollOver,hello);
  raf=requestAnimationFrame(tick)
 }
 function move(e){
  if(!enabled)return;
  if(e.button===1||e.buttons===4)return;
  if(e.pointerType!=='mouse'||e.buttons>1||document.body.classList.contains('pure')||
     e.target.closest('input,textarea,select,[contenteditable],dialog,video,iframe,#fly,#musicCard,#puffPet,.prose,header')||document.querySelector('dialog[open]'))return stop();
  if(!ready())return;
  if(!canvas.isConnected)document.body.append(canvas);
  if(shown&&e.type==='pointermove'&&hypot(tx-e.clientX,ty-e.clientY)<2)return;
  tx=e.clientX;ty=e.clientY;idle=performance.now();
  if(nap>.7)wake=idle;
  nap=0;
  if(idle-flipped<1000)return;
  if(idle-spin>3600&&idle-wake>700&&e.type==='pointermove')circle(idle);
  if(e.type==='pointerdown')tapped=idle;
  if(!shown){
   x=tx+(tx<innerWidth*.5?81:-81);y=ty+(ty>100?-59:59);
   yaw=Math.atan2(tx-x,ty-y);pace=0;shown=true;
   last=idle-20;tick(idle);canvas.classList.add('visible')
  }
 }
 function startFlip(e){
  if(!enabled||e.defaultPrevented||document.body.classList.contains('pure')||
     e.target.closest('input,textarea,select,[contenteditable],dialog,video,iframe,#fly,#musicCard,#puffPet,.prose,header')||
     document.querySelector('dialog[open]'))return;
  if(!shown)move({type:'pointermove',pointerType:'mouse',target:e.target,clientX:e.clientX,clientY:e.clientY});
  if(!shown)return;
  if(e.type==='mousedown')e.preventDefault();
  const now=performance.now();
  if(now-flipped<1000||now-spin<3250)return;
  flipped=idle=now;flipYaw=yaw;pace=nap=vx=vy=0;path=null;
  wake=greeted=tapped=-Infinity
 }
 document.addEventListener('mousedown',e=>{
  if(e.button===1&&!e.target.closest('a,button,summary,[role=button]'))startFlip(e)
 });
 // Let the browser scroll normally. Ignore horizontal gestures and pinch-to-zoom.
 document.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX))startFlip(e)
 },{passive:true});
 for(const query of [fine,reduce])query.addEventListener('change',sync);
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerdown',move,{passive:true});
 document.documentElement.addEventListener('pointerleave',stop);
 document.addEventListener('visibilitychange',()=>mobile?schedule():stop());
 window.addEventListener('resize',stop);
 window.addEventListener('blur',stop);
 window.addEventListener('keydown',stop);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();draw=null});
 canvas.addEventListener('webglcontextrestored',()=>{draw=undefined;sync();schedule()});
 return {sync};
})();


