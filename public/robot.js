const {cos,sin,abs,min,max,PI,hypot}=Math
// Local frames store the origin and the three basis vectors in world space.
const world=[0,0,0,1,0,0,0,1,0,0,0,1]
function move(m,x,y,z=0){
 return [m[0]+m[3]*x+m[6]*y+m[9]*z,m[1]+m[4]*x+m[7]*y+m[10]*z,m[2]+m[5]*x+m[8]*y+m[11]*z,...m.slice(3)]
}
function turn(m,ax=0,ay=0,az=0){
 const n=m.slice()
 function rot(i,j,a){if(!a)return
  for(let k=0;k<3;k++){let x=n[i+k],y=n[j+k];n[i+k]=x*cos(a)+y*sin(a);n[j+k]=y*cos(a)-x*sin(a)}
 }
 rot(3,9,-ay);rot(6,9,ax);rot(3,6,az)
 return n
}
function gpu(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,src){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 compile(gl.VERTEX_SHADER,`attribute vec3 p;uniform mat3 axes;uniform vec3 pos,size;uniform float roundness;varying vec3 norm;varying vec3 local;
 void main(){
  vec3 a=max(abs(p),vec3(0.000001));
  local=sign(p)*pow(a,vec3(roundness));
  norm=axes*(sign(p)*pow(a,vec3(2.-roundness))/size);
  vec3 point=axes*(local*size)+pos;
  gl_Position=vec4(point.x/320.,-point.y/275.,-point.z/650.,1.);
 }`)
 compile(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 norm;varying vec3 local;uniform vec3 tint;uniform float finish;
 void main(){
  vec3 n=normalize(norm);
  vec3 l=normalize(vec3(-.62,-.95,.73));
  float d=dot(n,l)*.5+.5;
  float rim=pow(1.-max(n.z,0.),2.);
  vec3 reflection=reflect(vec3(0.,0.,-1.),n);
  float spot=pow(max(0.,dot(reflection,l)),24.);
  float spec=pow(max(0.,dot(reflection,normalize(vec3(.95,-.45,.3)))),38.);
  vec3 light=tint*mix(vec3(.31,.36,.49),vec3(1.1,1.08,1.05),smoothstep(.12,.95,d));
  light+=vec3(.93,.95,1.)*spot*.41+vec3(.63,.78,.99)*spec*.52;
  light+=rim*mix(vec3(.97,.62,.31),vec3(.42,.7,1.),smoothstep(-.7,.6,n.x))*.84;
  light+=vec3(.26,.13,.04)*pow(max(n.y,0.),5.);
  if(finish==1.){
   light=tint+vec3(.04,.063,.105)*smoothstep(.26,-.8,local.y)+vec3(.18,.22,.28)*rim;
   light+=vec3(.10,.13,.15)*spot+vec3(.022,.03,.04)*smoothstep(.0,.035,-local.y-.18-.35*local.x);
  }
  if(finish==2.)light=tint*1.04+vec3(.16,.12,.02)*pow(max(0.,n.z),4.);
  gl_FragColor=vec4(light,1.);
 }`.replace('smoothstep(.26,-.8,local.y)','(1.-smoothstep(-.8,.26,local.y))'))
 gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const uniforms=Object.fromEntries(['axes','pos','size','tint','roundness','finish'].map(k=>[k,gl.getUniformLocation(program,k)]))
 const attr=gl.getAttribLocation(program,'p')
 gl.enableVertexAttribArray(attr)
 const mesh=(w,h)=>{
  const points=[],idx=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const v=PI*(j/h-.5),u=2*PI*i/w
   points.push(cos(u)*cos(v),sin(v),sin(u)*cos(v))
   const k=(w+1)*j+i
   if(j<h&&i<w)idx.push(k,k+1,k+w+1,k+w+1,k+1,k+w+2)
  }
  const vb=gl.createBuffer(),ib=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
  return {vb,ib,count:idx.length}
 }
 const fine=mesh(64,40),coarse=mesh(24,16)
 const colors=new Map()
 return {
  begin(){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},
  part(m,size,color,r,finish){
   const {vb,ib,count}=max(...size)>70?fine:coarse
   gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
   if(!colors.has(color))colors.set(color,color.slice(1).match(/../g).map(c=>parseInt(c,16)/255))
   gl.uniformMatrix3fv(uniforms.axes,false,m.slice(3))
   gl.uniform3fv(uniforms.pos,m.slice(0,3));gl.uniform3fv(uniforms.size,size)
   gl.uniform3fv(uniforms.tint,colors.get(color));gl.uniform1f(uniforms.roundness,r);gl.uniform1f(uniforms.finish,finish)
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  },
  end(){},
  dispose(){for(const mesh of [fine,coarse]){gl.deleteBuffer(mesh.ib);gl.deleteBuffer(mesh.vb)}gl.deleteProgram(program)}
 }
}
function software(canvas){
 const ctx=canvas.getContext('2d'),shapes=[]
 return {
  begin(){shapes.length=0;ctx.setTransform(canvas.width/640,0,0,canvas.height/550,canvas.width/2,canvas.height/2);ctx.clearRect(-320,-275,640,550)},
  part(m,s,c,r,f){shapes.push({m,s,c,r,f})},
  end(){
   shapes.sort((a,b)=>a.m[2]-b.m[2])
   for(const {m,s:[x,y,z],c,r,f} of shapes){
    const w=hypot(x*m[3],x*m[4],z*m[5]),h=hypot(y*m[6],y*m[7],z*m[8])
    ctx.save();ctx.translate(m[0],m[1]);ctx.rotate(Math.atan2(-m[6],m[7]));ctx.scale(w,h)
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-1,-1,2,2,min(1,r*1.31));ctx.fill()
    if(f===0){
     let g=ctx.createRadialGradient(-.41,-.5,.02,-.1,-.2,1.3)
     g.addColorStop(0,'#ffffffab');g.addColorStop(.39,'#ffffff05');g.addColorStop(.87,'#151a37a1');g.addColorStop(1,'#abc3dc')
     ctx.fillStyle=g;ctx.fill()
    }else if(f===2){ctx.shadowBlur=8;ctx.shadowColor=c;ctx.fill()}
    ctx.restore()
   }
  },dispose(){}
 }
}
function robot(figure,h){
 const canvas=figure.querySelector('canvas'),button=figure.querySelector('button'),bubble=figure.querySelector('output')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const engine=gpu(canvas)||software(canvas)
 const white='#f1f4ff',dark='#293445',rubber='#131c2e',orange=h.metal||'#ffb744'
 let x=0,y=0,tx=0,ty=0,angle=0,spin=0,drag=null,latest=-1e4,waveAt=-1e4,frame,last=0,onscreen=false,first=true,timer
 const part=(frame,x,y,z,a,b,c,ink=white,r=1,f=0,rot=0)=>engine.part(turn(move(frame,x,y,z),0,0,rot),[a,b,c],ink,r,f)
 function draw(t,w,b){
  const base=turn(move(world,0,5*sin(t*1.8),0),0,angle+x*.32,sin(t)*.017)
  const head=turn(move(base,0,-73,0),-y*.32,x*.32,x*.043+w*.065)
  // The arm pivots at the shoulder, elbow and wrist independently.
  for(const s of [-1,1]){
   const wave=s===1?w:0
   const shoulder=turn(move(base,s*77,64,0),0,0,-s*(.38+.04*cos(t)+wave*1.01))
   part(shoulder,0,0,0,25,25,25,dark)
   part(shoulder,0,36,0,20,32,20,white,.6)
   part(shoulder,0,54,0,20.5,4,20.5,orange,.62)
   const elbow=turn(move(shoulder,0,74,0),.21+wave*.33,0,-s*(.06+wave*(.98+.25*sin(t*8))))
   part(elbow,0,0,0,18,19,18,dark)
   part(elbow,0,37,0,22,25,21,white,.62)
   part(elbow,0,55,0,21,4,21,orange,.58)
   const hand=turn(move(elbow,0,84,4),0,0,-s*wave*.38*sin(t*8))
   part(hand,0,-17,0,14,14,14,dark)
   part(hand,0,2,0,25,24,16,white,.78)
   part(hand,0,2,14,15,15,5,dark,.78)
   part(hand,0,2,19,7,7,2,orange,.95,2)
   for(const j of [-1,0,1])part(hand,j*16,30-abs(j)*3,1,7.4,14,8,white,.8,0,-j*.1)
   part(hand,s*25,-2,1,8,16,9,white,.8,0,-s*.59)
  }
  part(base,0,101,0,85,83,72,white,.78)
  part(base,0,178,0,50,10,45,dark,.75)
  part(base,0,187,0,38,4,35,orange,.8,2)
  part(base,0,102,70,47,28,9,rubber,.56)
  for(const j of [-1,1])for(const d of [-1,1])part(base,j*26,102+d*5,80,2,8,2,orange,.68,2,j*d*.79)
  part(base,0,102,81,2,15,2,orange,.7,2,.29)
  for(const i of [-1,1]){
   part(head,i*139,2,0,26,48,42,dark,.67)
   part(head,i*151,2,0,21,39,35,orange,.7)
   part(head,i*167,2,0,8,28,25,white,.8)
  }
  const antenna=turn(move(head,-80,-83,-20),0,0,-.39+.05*sin(t*3))
  part(antenna,0,-26,0,5,33,5,dark,.7)
  part(antenna,0,-57,0,14,14,14,orange,.95,2)
  part(head,0,0,0,145,108,105,white,.71)
  part(head,0,4,63,128,87,58,dark,.68)
  part(head,0,4,71,125,83,56,'#0a1220',.68,1)
  for(const side of [-1,1]){
   const xx=side*48+x*11,yy=-2+y*10
   part(head,xx,yy,126,12,3+(1-b)*25,4,orange,.78,2)
   part(head,xx-1,yy-2,129,6,2+(1-b)*19,2,'#ffe19f',.79,2)
  }
  for(let j=-8;j<=8;j++)part(head,j*1.94,43-(j/8)**2*(6+w*5),126,2.7,2.7,2.7,orange,.95,2)
 }
 function start(){cancelAnimationFrame(frame);if(onscreen)frame=requestAnimationFrame(tick)}
 function tick(ms){
  if(!onscreen)return
  let a=(ms-waveAt)/2400,wave=a>=0&&a<1?min(1,6*a,6*(1-a)):0
  if(!reduce.matches||wave||drag||abs(spin)+abs(angle)>.02)frame=requestAnimationFrame(tick)
  if(ms-last<25&&!reduce.matches)return
  const dt=min(60,ms-last);last=ms
  const t=reduce.matches?0:ms/1000
  const idle=ms-latest>3400,speed=reduce.matches?1:1-Math.exp(-dt*.011)
  x+=((idle?-.18+.33*sin(.9*t):tx)-x)*speed
  y+=((idle?.16*sin(.73*t):ty)-y)*speed
  if(!drag)spin*=.9
  angle+=(spin-angle)*.17
  let blink=reduce.matches?0:max(0,1-abs(t%4.8-2.4)/.16,1-abs(t%9.1-5.1)/.11)
  engine.begin();draw(t,wave*wave*(3-2*wave),blink);engine.end()
 }
 function greet(){
  waveAt=performance.now();start()
  clearTimeout(timer)
  const words=Array.from((h.greeting||'Hello!').slice(0,52))
  let n=reduce.matches?words.length:0
  bubble.hidden=false;bubble.className='saying';bubble.setAttribute('aria-label',words.join(''))
  function type(){
   bubble.firstElementChild.textContent=words.slice(0,++n).join('')
   if(n<words.length)timer=setTimeout(type,words[n-1]==='!'?240:66)
   else{bubble.className='said';timer=setTimeout(()=>{bubble.hidden=true},2850)}
  }
  type()
 }
 const follow=e=>{
  if(!onscreen)return
  const r=canvas.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height*.37
  tx=dx/hypot(dx,135);ty=dy/hypot(dy,135);latest=performance.now()
  if(drag){spin=(e.clientX-drag.x)*.017;if(abs(spin)>.1)drag.moved=true}
  if(reduce.matches)start()
 }
 canvas.onpointerdown=e=>{drag={x:e.clientX};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointerup=()=>{if(drag&&!drag.moved)greet();drag=null}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();greet()}}
 button.onclick=greet
 const size=new ResizeObserver(()=>{
  canvas.width=min(1240,Math.round(canvas.clientWidth*min(2,devicePixelRatio||1)))
  canvas.height=Math.round(canvas.width*550/640);start()
 })
 const obs=new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;if(first&&onscreen&&!reduce.matches){first=false;waveAt=performance.now()}start()})
 size.observe(canvas);obs.observe(canvas)
 window.addEventListener('pointermove',follow,{passive:true})
 return ()=>{clearTimeout(timer);cancelAnimationFrame(frame);size.disconnect();obs.disconnect();engine.dispose();window.removeEventListener('pointermove',follow)}
}
export {robot}
