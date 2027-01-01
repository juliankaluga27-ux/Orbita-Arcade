// A small WebGL renderer for the 3D games. It draws on its own canvas, which each game copies to the screen.
// Axes: x right, y up, z forward. Yaw turns from z towards x.
var world3d=null
function open3d(){
  if(world3d&&!world3d.gl.isContextLost())return world3d
  var canvas=document.createElement('canvas'),gl=null,o={tint:[1,1,1]}
  try{gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'})||canvas.getContext('experimental-webgl')}catch(ignore){}
  if(!gl)return null
  function shader(kind,text){var s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  var program=gl.createProgram()
  gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 p,n,k;attribute float g;uniform mat4 m,v;varying vec3 P,N,K;varying float G;void main(){vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m[0].xyz,m[1].xyz,m[2].xyz)*n;K=k;G=g;gl_Position=v*w;}'))
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 P,N,K;varying float G;uniform vec3 eye,fog,sun,tint,ahead;uniform vec4 set;uniform float cone,alpha;void main(){vec3 n=normalize(N),to=eye-P;float d=length(to);to/=d;if(dot(n,to)<0.)n=-n;float l=set.x+set.y*max(0.,dot(n,sun));if(set.w>0.){float a=max(0.,1.-d/set.w);a*=a;if(cone>0.)a*=smoothstep(cone-.12,cone+.08,dot(-to,ahead));l+=a*(.35+.9*max(0.,dot(n,to)));}vec3 q=K*tint*mix(l,1.,G);float f=clamp((d-set.z*.35)/(set.z*.65),0.,1.);gl_FragColor=vec4(mix(q,fog,f*f),alpha);}'))
  gl.linkProgram(program)
  gl.useProgram(program)
  var at={},un={}
  ;['p','n','k','g'].forEach(function(q){at[q]=gl.getAttribLocation(program,q);gl.enableVertexAttribArray(at[q])})
  ;['m','v','eye','fog','sun','tint','ahead','set','cone','alpha'].forEach(function(q){un[q]=gl.getUniformLocation(program,q)})
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  var view=null,cam=null,owned=[]
  o.gl=gl
  o.canvas=canvas
  // Meshes of the previous game are freed when the next one starts.
  o.clean=function(){owned.forEach(function(m){gl.deleteBuffer(m.b)});owned=[]}
  o.mesh=function(solid){
    var m={b:gl.createBuffer(),n:solid.v.length/10}
    gl.bindBuffer(gl.ARRAY_BUFFER,m.b)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(solid.v),gl.STATIC_DRAW)
    owned.push(m)
    return m
  }
  o.free=function(m){gl.deleteBuffer(m.b);owned=owned.filter(function(q){return q!==m})}
  // look: x,y,z,yaw,pitch,roll,fov,far,fog [r,g,b],light,sunlight,sun [x,y,z],lamp range,cone
  o.begin=function(look,w,h){
    if(canvas.width!=w||canvas.height!=h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h)
    gl.clearColor(look.fog[0],look.fog[1],look.fog[2],1)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    var a=look.yaw||0,b=look.pitch||0,r=look.roll||0,cb=cos(b),fw=[sin(a)*cb,sin(b),cos(a)*cb]
    var rt=[cos(a),0,-sin(a)],up=[-sin(a)*sin(b),cb,-cos(a)*sin(b)]
    if(r){var q=rt.map(function(v,i){return v*cos(r)+up[i]*sin(r)});up=up.map(function(v,i){return v*cos(r)-rt[i]*sin(r)});rt=q}
    var f=1/M.tan((look.fov||1.1)/2),asp=w/h,n=look.near||.15,z=look.far||400,A1=(z+n)/(z-n),B1=-2*z*n/(z-n),e=[look.x,look.y,look.z]
    function dotp(u){return u[0]*e[0]+u[1]*e[1]+u[2]*e[2]}
    var X=asp>1?f/asp:f,Y=asp>1?f:f*asp,dr=-dotp(rt),du=-dotp(up),df=-dotp(fw)
    view=[rt[0]*X,up[0]*Y,fw[0]*A1,fw[0],rt[1]*X,up[1]*Y,fw[1]*A1,fw[1],rt[2]*X,up[2]*Y,fw[2]*A1,fw[2],dr*X,du*Y,df*A1+B1,df]
    cam={w:w,h:h}
    gl.uniformMatrix4fv(un.v,false,new Float32Array(view))
    gl.uniform3fv(un.eye,e)
    gl.uniform3fv(un.fog,look.fog)
    var s=look.sun||[.4,.8,-.3],l=M.sqrt(s[0]*s[0]+s[1]*s[1]+s[2]*s[2])
    gl.uniform3f(un.sun,s[0]/l,s[1]/l,s[2]/l)
    gl.uniform3fv(un.ahead,fw)
    gl.uniform4f(un.set,look.light===undefined?.55:look.light,look.sunlight===undefined?.6:look.sunlight,z,look.lamp||0)
    gl.uniform1f(un.cone,look.cone||0)
    o.alpha(1)
  }
  o.alpha=function(v){gl.uniform1f(un.alpha,v);if(v<1){gl.enable(gl.BLEND);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
  o.draw=function(mesh,x,y,z,yaw,pitch,roll,size,tint){
    var a=yaw||0,b=pitch||0,r=roll||0,s=size||1,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cr=cos(r),sr=sin(r)
    // right, up and forward of the body, the same way as for the camera
    var R0=[ca,0,-sa],U0=[-sa*sb,cb,-ca*sb],W0=[sa*cb,sb,ca*cb],m=[]
    for(var i=0;i<3;i++)m[i]=(R0[i]*cr+U0[i]*sr)*s
    m[3]=0
    for(i=0;i<3;i++)m[4+i]=(U0[i]*cr-R0[i]*sr)*s
    m[7]=0
    for(i=0;i<3;i++)m[8+i]=W0[i]*s
    m[11]=0;m[12]=x;m[13]=y;m[14]=z;m[15]=1
    gl.uniformMatrix4fv(un.m,false,new Float32Array(m))
    gl.uniform3fv(un.tint,tint||o.tint)
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b)
    gl.vertexAttribPointer(at.p,3,gl.FLOAT,false,40,0)
    gl.vertexAttribPointer(at.n,3,gl.FLOAT,false,40,12)
    gl.vertexAttribPointer(at.k,3,gl.FLOAT,false,40,24)
    gl.vertexAttribPointer(at.g,1,gl.FLOAT,false,40,36)
    gl.drawArrays(gl.TRIANGLES,0,mesh.n)
  }
  // Where a point lands on the picture, or null behind the camera. Coordinates run from -1 to 1.
  o.spot=function(x,y,z){
    var v=view,w=v[3]*x+v[7]*y+v[11]*z+v[15]
    return [(v[0]*x+v[4]*y+v[8]*z+v[12])/A(w),-(v[1]*x+v[5]*y+v[9]*z+v[13])/A(w),w]
  }
  world3d=o
  return o
}
// The part of the screen that shows the 3D picture: wide when held sideways, square when upright.
function frame3d(){return portrait?{x:128,y:78,w:768,h:688}:{x:0,y:72,w:1024,h:696}}
function show3d(o){
  var f=frame3d()
  c.drawImage(o.canvas,f.x,f.y,f.w,f.h)
}
function size3d(){var f=frame3d(),k=economy()?.6:1;return [R(f.w*k),R(f.h*k)]}
function rgb(s){return [parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255]}
// Collects triangles: position, normal, colour, own light.
function Solid(){this.v=[]}
Solid.prototype.tri=function(a,b,d,k,g){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=M.sqrt(nx*nx+ny*ny+nz*nz)||1,v=this.v
  ;[a,b,d].forEach(function(q){v.push(q[0],q[1],q[2],nx/l,ny/l,nz/l,k[0],k[1],k[2],g||0)})
  return this
}
Solid.prototype.quad=function(a,b,d,e,k,g){if(typeof k=='string')k=rgb(k);this.tri(a,b,d,k,g);return this.tri(a,d,e,k,g)}
// A box from its centre and sizes; top narrows the upper face.
Solid.prototype.box=function(x,y,z,w,h,d,k,g,top){
  var t=top===undefined?1:top,X=w/2,Y=h/2,Z=d/2
  function p(i,j,l){var s=j>0?t:1;return [x+i*X*s,y+j*Y,z+l*Z*s]}
  if(typeof k=='string')k=rgb(k)
  this.quad(p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),k,g).quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),k,g)
  this.quad(p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1),k,g).quad(p(1,-1,-1),p(1,-1,1),p(1,1,1),p(1,1,-1),k,g)
  return this.quad(p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),k,g).quad(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),k,g)
}
Solid.prototype.cone=function(x,y,z,r,h,k,n,r2){
  if(typeof k=='string')k=rgb(k)
  r2=r2||0
  for(var i=0;i<n;i++){
    var a=i/n*TA,b=(i+1)/n*TA
    this.quad([x+cos(a)*r,y,z+sin(a)*r],[x+cos(b)*r,y,z+sin(b)*r],[x+cos(b)*r2,y+h,z+sin(b)*r2],[x+cos(a)*r2,y+h,z+sin(a)*r2],k)
    if(r2)this.tri([x,y+h,z],[x+cos(a)*r2,y+h,z+sin(a)*r2],[x+cos(b)*r2,y+h,z+sin(b)*r2],k)
  }
  return this
}
// paint(x,y,z) gives the colour for a direction.
Solid.prototype.ball=function(x,y,z,r,n,paint,g){
  function p(i,j){var a=i/n*TA,b=(j/(n/2)-.5)*PI;return [cos(a)*cos(b),sin(b),sin(a)*cos(b)]}
  for(var j=0;j<n/2;j++)for(var i=0;i<n;i++){
    var q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],m=q[0].map(function(v,t){return (v+q[2][t])/2}),k=typeof paint=='function'?paint(m[0],m[1],m[2]):paint
    q=q.map(function(v){return [x+v[0]*r,y+v[1]*r,z+v[2]*r]})
    this.quad(q[0],q[1],q[2],q[3],k,g)
  }
  return this
}
// A round stick for the left thumb. Returns what the game reads: x and y from -1 to 1.
function thumbStick(){
  var s={x:0,y:0,id:null,cx:0,cy:0}
  s.down=function(k,x,y){s.id=k;s.cx=x;s.cy=y;s.x=s.y=0}
  s.move=function(k,x,y){if(k!==s.id)return false;var u=(x-s.cx)/70,v=(y-s.cy)/70,l=M.max(1,dist(u,v));s.x=u/l;s.y=v/l;return true}
  s.up=function(k){if(k!==s.id)return false;s.id=null;s.x=s.y=0;return true}
  s.draw=function(x,y){var on=s.id!==null;if(on){x=s.cx;y=s.cy}dot(x,y,70,'rgba(255,255,255,.13)');dot(x+s.x*44,y+s.y*44,32,on?'rgba(85,239,209,.75)':'rgba(255,255,255,.35)')}
  return s
}
