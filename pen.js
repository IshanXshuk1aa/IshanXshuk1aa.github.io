// Turned surfaces, curved nib and studio reflections. Coordinates start at the point.
export function penModel(canvas) {
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,failIfMajorPerformanceCaveat:true})
 if(!gl) return
 const program=gl.createProgram()
 function shader(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,source)
   gl.compileShader(s)
   if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos,normal;
 attribute float kind;
 varying vec3 n,p;
 varying float surface;
 uniform vec2 tilt;
 void main(){
   float a=tilt.x,b=tilt.y;
   mat3 rotation=mat3(cos(b),0.,sin(b),0.,1.,0.,-sin(b),0.,cos(b))
    *mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));
   vec3 v=rotation*pos;
   n=rotation*normal;
   surface=kind;
   p=pos;
   gl_Position=vec4(v.x/1400.-1.,-v.y/120.,-v.z/900.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 n,p;
 varying float surface;
 uniform sampler2D engraving;
 float band(float t,float x,float w){
   float q=(t-x)/w;
   return exp(-q*q);
 }
 void main(){
   vec3 N=normalize(n);
   float x=p.x;
   float t=N.y+N.x*.18+sin(x*.006)*.022;
   float light=.32+.61*band(t,-.22,.45)+.33*band(t,.86,.1)
     +.35*band(t,-.82,.11)-.27*band(t,.41,.15)-.24*band(t,-.59,.12);
   float streak=band(t,-.4,.084)+.23*band(t,-.29,.13)+.42*band(t,-.84,.018)
     +.18*band(t,.75,.028)+.32*band(t,.92,.023);
   float glow=band(x,340.,150.)+.82*band(x,970.,230.)+.2;
   float fresnel=pow(1.-max(0.,N.z),3.);
   vec3 color;
   if(surface<.5){
     vec3 enamel=vec3(.018,.03,.095)+vec3(.027,.088,.285)*band(t,-.28,.55);
     color=enamel+vec3(.61,.7,.8)*streak*glow*.89+vec3(.41,.51,.72)*fresnel*.7;
     color+=.055*band(t,.67,.22);
     color*=.54+.46*abs(N.z)+.16*band(t,-.38,.19);
     if (x<260.) color*=.28;
   } else {
     float gold=light+streak*.72+.09*sin(19.*t)+.12*fresnel;
     gold+=sin(N.x*15.)*.19+.16*band(t,.04,.105);
     gold*=1.-.47*abs(N.x);
     color=vec3(1.26,.91,.44)*gold+vec3(.06,.19,.44)*smoothstep(.73,1.12,gold);
     if(surface>1.5){
       vec2 uv=vec2(p.x/300.,.5+p.y/200.);
       float art=texture2D(engraving,uv).r;
       float bevel=texture2D(engraving,uv+vec2(.004,.007)).r;
       color*=.22+art*.78;
       color+=max(0.,art-bevel)*.58;
       if(length(p.xy-vec2(120.,0))<8.|| (abs(p.y)<1.65&&x<120.))color=vec3(.03,.02,.018);
       color*=1.-.8*smoothstep(234.,267.,x);
     }
   }
   gl_FragColor=vec4(color,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const vertices=[],indices=[],sides=64
 function ring(first,x,r,slope,kind,angle=Math.PI,offset=0) {
   for(let j=0;j<=sides;j++){
     let a=(2*j/sides-1)*angle,y=Math.sin(a),z=Math.cos(a)
     let i=vertices.length/7
     vertices.push(x,y*r,z*r+offset,-slope,y,z,kind)
     if(!first&&j)indices.push(i-sides-2,i-sides-1,i,i,i-1,i-sides-2)
   }
 }
 function turn(kind,profile){
   profile.forEach(([x,r],i)=>{
     const [a,b]=profile[i-1]||profile[i],[u,v]=profile[i+1]||profile[i]
     ring(!i,x,r,(v-b)/(u-a),kind)
   })
 }
 // Feed, nib shoulders and grip.
 turn(0,[[62,1],[118,24],[175,38],[255,53],[295,51]])
 for(let x=0;x<=285;x+=3){
    const width=x<150?3+.17*x+.00205*x*x:75-(x-150)*.175
    ring(!x,x,94,.19,2,Math.asin(width/94),-94+Math.min(x*.34,55))
 }
 turn(0,[[250,1],[251,59],[255,68],[265,72],[282,73],[315,67],[365,64],[436,65],[530,72],[590,80],[614,80],[620,71]])
 function trim(x,w,r){
   turn(1,[[x,r-9],[x+1,r-2],[x+3,r],[x+w-3,r],[x+w-1,r-2],[x+w,r-8]])
 }
 trim(260,15,74)
 trim(279,7,73)
 trim(580,8,81)
 trim(593,23,83)
 turn(0,[[610,70],[616,82],[624,84],[641,84],[649,91],[658,95],[745,98],[970,101],[1340,101],[1530,98],[1650,95],[1660,93],[1672,90],[1680,93],[1686,103],[1710,107],[2350,104],[2640,94],[2680,88],[2700,77],[2715,65],[2726,42],[2730,1]])
 trim(635,11,89)
 trim(657,9,97)
 trim(681,38,100)
 trim(731,9,100)
 trim(1649,16,96)
 trim(1695,45,110)
 trim(1756,11,109)
 trim(2670,14,93)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 for(const [name,size,o] of [['pos',3,0],['normal',3,12],['kind',1,24]]){
   const loc=gl.getAttribLocation(program,name)
   gl.enableVertexAttribArray(loc)
   gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,o)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 const stamp=document.createElement('canvas')
 stamp.width=1024
 stamp.height=512
 const ctx=stamp.getContext('2d')
 ctx.scale(1024/300,512/200)
 ctx.fillStyle='white'
 ctx.fillRect(0,0,300,200)
 ctx.translate(0,100)
 for(let side of [-1,1]){
   ctx.save()
   ctx.scale(1,side)
   ctx.lineWidth=2.3
   ctx.stroke(new Path2D('M42 11 Q112 33 151 69 L272 44 M89 24 Q120 32 153 62 L237 46 M109 19 Q125 32 150 28 C171 23 181 53 193 41 C204 31 184 28 190 40 M145 40 C123 23 178 38 163 51 C155 59 141 45 153 43 M157 5 L198 28 L242 4 M245 15 Q201 45 219 43 Q244 38 243 26 M186 2 L201 14 L215 2'))
   ctx.restore()
 }
 ctx.lineWidth=2.6
 for (const r of [10,15]){
   ctx.beginPath()
   ctx.arc(120,0,r,0,2*Math.PI)
   ctx.stroke()
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stamp)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.enable(gl.DEPTH_TEST)
 const tilt=gl.getUniformLocation(program,'tilt')
 return (roll=-.11,pitch=.22)=>{
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform2f(tilt,roll,pitch)
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}
