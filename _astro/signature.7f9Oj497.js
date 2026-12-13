function e(e,t,n){let r=document.createElement(`canvas`);r.width=r.height=256;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=[],o=0;for(let t of e){i.clearRect(0,0,256,256),i.fillStyle=`#fff`,i.strokeStyle=`#fff`,t.draw(i,256);let e=i.getImageData(0,0,256,256).data,n=[];for(let t=0;t<256;t++)for(let r=0;r<256;r++)e[(t*256+r)*4+3]>110&&n.push(r,t);n.length>0&&(a.push({pts:n,z:t.z,depth:t.depth,weight:t.weight}),o+=t.weight)}let s=new Float32Array(t*3),c=t-n,l=0;for(let e=0;e<a.length;e++){let t=a[e],n=e===a.length-1?c-l:Math.round(t.weight/o*c),r=t.pts.length/2;for(let e=0;e<n&&l<c;e++,l++){let e=Math.floor(Math.random()*r)*2;s[l*3]=((t.pts[e]+Math.random())/256-.5)*2,s[l*3+1]=-((t.pts[e+1]+Math.random())/256-.5)*2,s[l*3+2]=t.z+(Math.random()-.5)*t.depth}}for(let e=c;e<t;e++){let t=Math.random()*Math.PI*2,n=1.08+Math.random()*.42,r=(Math.random()-.5)*.55;s[e*3]=Math.cos(t)*n,s[e*3+1]=Math.sin(t)*n*.38+r,s[e*3+2]=Math.sin(t)*n*.82}return s}function t(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}function n(n,r){let i=new Float32Array(n*3);for(let e=0;e<n;e++){let t=e%3,a=Math.random(),o=a*Math.PI*3.4+t*Math.PI*2/3+(Math.random()-.5)*.9,s=(.18+a**.72*1.15)*(e>=n-r?1.25:1);i[e*3]=Math.cos(o)*s*1.15,i[e*3+1]=(Math.random()-.5)*.95*(1.1-a*.45)+Math.sin(o*2)*.14,i[e*3+2]=Math.sin(o)*s*.95}return[i,e([{z:0,depth:.36,weight:.85,draw:(e,t)=>{e.font=`700 ${t*.88}px Onest, Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(`М`,t*.48,t*.53)}},{z:.28,depth:.14,weight:.15,draw:(e,t)=>{e.beginPath(),e.arc(t*.85,t*.78,t*.068,0,Math.PI*2),e.fill(),e.lineWidth=t*.012,e.beginPath(),e.arc(t*.48,t*.52,t*.44,0,Math.PI*2),e.stroke()}}],n,r),e([{z:-.06,depth:.14,weight:.52,draw:(e,n)=>{e.lineWidth=n*.022,t(e,n*.29,n*.06,n*.42,n*.88,n*.065),e.stroke(),t(e,n*.43,n*.095,n*.14,n*.026,n*.013),e.fill()}},{z:.12,depth:.06,weight:.32,draw:(e,n)=>{t(e,n*.34,n*.16,n*.32,n*.25,n*.024),e.fill();for(let r=0;r<3;r++)t(e,n*.34,n*(.46+r*.055),n*(.31-r*.07),n*.02,n*.01),e.fill()}},{z:.26,depth:.05,weight:.16,draw:(e,n)=>{t(e,n*.34,n*.67,n*.32,n*.072,n*.036),e.fill(),t(e,n*.34,n*.79,n*.145,n*.09,n*.018),e.fill(),t(e,n*.515,n*.79,n*.145,n*.09,n*.018),e.fill()}}],n,r),e([{z:-.08,depth:.1,weight:.44,draw:(e,n)=>{e.lineWidth=n*.016,t(e,n*.04,n*.16,n*.92,n*.66,n*.032),e.stroke(),e.beginPath(),e.moveTo(n*.04,n*.24),e.lineTo(n*.96,n*.24),e.stroke();for(let t=0;t<3;t++)e.beginPath(),e.arc(n*(.085+t*.032),n*.2,n*.011,0,Math.PI*2),e.fill()}},{z:.12,depth:.06,weight:.3,draw:(e,n)=>{e.font=`700 ${n*.097}px Onest, Arial, sans-serif`,e.textBaseline=`alphabetic`,e.fillText(document.documentElement.lang===`en`?`Your site`:`Ваш сайт`,n*.09,n*.43);for(let r=0;r<2;r++)t(e,n*.09,n*(.48+r*.045),n*(.36-r*.1),n*.02,n*.01),e.fill()}},{z:.28,depth:.08,weight:.26,draw:(e,n)=>{t(e,n*.09,n*.6,n*.19,n*.065,n*.032),e.fill(),t(e,n*.54,n*.29,n*.37,n*.46,n*.026),e.fill()}}],n,r)]}async function r(e){let t=e.querySelector(`canvas`);if(!t)return;let r=t.getContext(`webgl`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,powerPreference:`low-power`});if(!r){e.classList.add(`no-webgl`);return}try{await document.fonts.load(`700 100px Onest`)}catch{}let i=()=>document.documentElement.classList.contains(`motion-off`),a=matchMedia(`(max-width: 800px)`).matches,o=a?2600:11800,s=Math.round(o*.12),[c,l,u,d]=n(o,s),f=(e,t)=>{let n=r.createShader(e);if(r.shaderSource(n,t),r.compileShader(n),!r.getShaderParameter(n,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(n)||`shader`);return n},p=r.createProgram();if(r.attachShader(p,f(r.VERTEX_SHADER,`
precision highp float;
attribute vec3 a0; attribute vec3 a1; attribute vec3 a2; attribute vec3 a3;
attribute float aRand; attribute float aRole;
uniform float uStage, uTime, uAspect, uPx, uPulseT, uScale, uForce;
uniform vec2 uMouse, uRot, uOffset, uPulse;
varying float vGlow; varying float vRand; varying float vDepth; varying float vRole;

float w(float x, float r){ float d = r * 0.36; return smoothstep(d, d + 0.64, clamp(x, 0.0, 1.0)); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
vec3 rotX(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
vec3 rotZ(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }

void main(){
  vRand = aRand;
  vRole = aRole;
  vec3 p = mix(a0, a1, w(uStage, aRand));
  p = mix(p, a2, w(uStage - 1.0, aRand));
  p = mix(p, a3, w(uStage - 2.0, aRand));

  float tr = sin(3.1415926 * fract(uStage));
  float t = uTime * 0.7 + aRand * 6.28318;

  // Вихревой curl-переход при морфинге между стадиями
  p = rotZ(p, tr * (0.28 + aRand * 0.35) * (aRand > 0.5 ? 1.0 : -1.0));
  p += vec3(
    sin(t + p.y * 3.4),
    cos(t * 0.85 + p.x * 3.2),
    sin(t * 1.15 + p.z * 2.5)
  ) * (0.011 + tr * 0.11 * aRand + aRole * 0.025);

  // Орбитальное вращение для фоновых искр (aRole == 1.0)
  float chaos = 1.0 - clamp(uStage, 0.0, 1.0);
  float orbit = aRole * uTime * (0.22 + aRand * 0.18);
  p = rotY(p, uRot.x + chaos * uTime * 0.18 + orbit + sin(uTime * 0.35) * 0.08);
  p = rotX(p, uRot.y + cos(uTime * 0.28) * 0.05);

  p *= uScale;
  p.xy += uOffset;

  float z = p.z + 3.25;
  vDepth = clamp((z - 2.2) / 2.2, 0.0, 1.0);
  vec2 ndc = vec2(p.x / uAspect, p.y) * (2.65 / z);

  // Магнитное вихревое отталкивание от курсора
  vec2 d = ndc - uMouse; d.x *= uAspect;
  float dist = length(d);
  float force = (1.0 - smoothstep(0.0, 0.28, dist)) * uForce;
  vec2 dir = normalize(d + 1e-5);
  vec2 tang = vec2(-dir.y, dir.x);
  ndc += (dir * 0.12 + tang * 0.045) * force * vec2(1.0 / uAspect, 1.0);

  // Импульсная энергетическая волна от клика / смены этапа
  float age = uTime - uPulseT;
  vec2 dp = ndc - uPulse; dp.x *= uAspect;
  float ring = exp(-pow((length(dp) - age * 1.55) * 8.0, 2.0)) * exp(-age * 1.4) * step(0.0, age);
  ndc += normalize(dp + 1e-5) * ring * 0.1 * vec2(1.0 / uAspect, 1.0);

  vGlow = force + ring * 1.25 + tr * 0.48;
  gl_Position = vec4(ndc, 0.0, 1.0);
  float baseSize = mix(1.9 + aRand * 1.9, 1.2 + aRand * 1.3, aRole);
  gl_PointSize = uPx * (baseSize + vGlow * 2.2) * (3.25 / z);
}`)),r.attachShader(p,f(r.FRAGMENT_SHADER,`
precision highp float;
varying float vGlow; varying float vRand; varying float vDepth; varying float vRole;
uniform float uStage;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float core = 1.0 - smoothstep(0.0, 0.5, r);
  float soft = pow(core, mix(1.25, 1.8, vDepth));

  vec3 ember = vec3(0.35, 0.69, 1.0);
  vec3 gold = vec3(0.78, 0.91, 1.0);
  vec3 ivory = vec3(0.96, 0.95, 0.92);

  vec3 col = mix(ivory, mix(gold, ember, vRand), clamp(uStage * 0.45 + vRand * 0.55, 0.0, 1.0));
  col = mix(col, vec3(0.58, 0.85, 1.0), clamp(vGlow * 0.9, 0.0, 1.0));
  // Искры на орбите теплее и деликатнее
  col = mix(col, ember, vRole * 0.55);

  float alpha = soft * mix(0.92, 0.42, vRole) * (1.0 - vDepth * 0.28) * (0.85 + vGlow * 0.55);
  gl_FragColor = vec4(col, alpha);
}`)),r.linkProgram(p),!r.getProgramParameter(p,r.LINK_STATUS)){e.classList.add(`no-webgl`);return}r.useProgram(p);let m=(e,t,n)=>{let i=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);let a=r.getAttribLocation(p,e);r.enableVertexAttribArray(a),r.vertexAttribPointer(a,n,r.FLOAT,!1,0,0)};m(`a0`,c,3),m(`a1`,l,3),m(`a2`,u,3),m(`a3`,d,3);let h=new Float32Array(o),g=new Float32Array(o);for(let e=0;e<o;e++)h[e]=Math.random(),g[e]=+(e>=o-s);m(`aRand`,h,1),m(`aRole`,g,1);let _=e=>r.getUniformLocation(p,e),v={stage:_(`uStage`),time:_(`uTime`),aspect:_(`uAspect`),px:_(`uPx`),mouse:_(`uMouse`),rot:_(`uRot`),offset:_(`uOffset`),pulse:_(`uPulse`),pulseT:_(`uPulseT`),scale:_(`uScale`),force:_(`uForce`)};r.enable(r.BLEND),r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);let y=0,b=0,x=1,S=()=>{x=Math.min(devicePixelRatio||1,a?1.5:2),y=t.clientWidth,b=t.clientHeight,t.width=Math.round(y*x),t.height=Math.round(b*x),r.viewport(0,0,t.width,t.height)};S(),new ResizeObserver(S).observe(t);let C={x:9,y:9,tx:9,ty:9},w={x:0,y:0,tx:0,ty:0},T={x:.3,y:0,t:-10},E=e=>{let n=t.getBoundingClientRect();return{x:(e.clientX-n.left)/n.width*2-1,y:-((e.clientY-n.top)/n.height*2-1)}},D=!1;e.addEventListener(`pointermove`,e=>{D=!0;let t=E(e);C.tx=t.x,C.ty=t.y,w.tx=Math.max(-1,Math.min(1,t.x))*.28,w.ty=-Math.max(-1,Math.min(1,t.y))*.16}),e.addEventListener(`pointerleave`,()=>{D=!1,w.tx=0,w.ty=0}),e.addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&(D=!1)}),e.addEventListener(`pointerdown`,e=>{let t=E(e);T={x:t.x,y:t.y,t:M}});let O=[...e.querySelectorAll(`[data-stage]`)],k=e.querySelector(`[data-sig-bar]`),A=0,j=-1,M=0,N=performance.now(),P=!1,F=!1,I=-1;O.forEach((e,t)=>{e.addEventListener(`pointerenter`,e=>{e.pointerType===`mouse`&&(I=t)}),e.addEventListener(`pointerleave`,()=>{I=-1})});let L=()=>{let t=e.getBoundingClientRect(),n=Math.min(1,Math.max(0,(innerHeight*.72-t.top)/Math.max(1,t.height*.9)));return{p:n,s:I>=0?I:Math.round(n*3)}},R=e=>{if(!P||i())return;if(e-N<30){z=requestAnimationFrame(R);return}let t=Math.min(.05,(e-N)/1e3);N=e;let n=i();M+=n?0:t;let{p:s,s:c}=L();A=n||j<0?Math.round(c):A+(c-A)*Math.min(1,t*6.7),D||(C.tx=0+Math.cos(M*.52)*.34,C.ty=0+Math.sin(M*.82)*.28),C.x+=(C.tx-C.x)*Math.min(1,t*8),C.y+=(C.ty-C.y)*Math.min(1,t*8),w.x+=(w.tx-w.x)*Math.min(1,t*3.2),w.y+=(w.ty-w.y)*Math.min(1,t*3.2);let l=Math.min(3,Math.round(A));l!==j&&(j=l,O.forEach((e,t)=>e.classList.toggle(`is-active`,t===l)),T={x:a?0:.35,y:0,t:M}),k?.style.setProperty(`--p`,String(s));let u=y/Math.max(1,b),d=[0,0],f=a?1.02:.95;r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.uniform1f(v.stage,A),r.uniform1f(v.time,M),r.uniform1f(v.aspect,u),r.uniform1f(v.px,x*Math.max(.65,Math.min(1.16,b/370))),r.uniform2f(v.mouse,C.x,C.y),r.uniform2f(v.rot,n?0:w.x,n?0:w.y),r.uniform2f(v.offset,d[0],d[1]),r.uniform2f(v.pulse,T.x,T.y),r.uniform1f(v.pulseT,T.t),r.uniform1f(v.scale,f),r.uniform1f(v.force,n?0:D?.82:.08),r.drawArrays(r.POINTS,0,o),z=requestAnimationFrame(R)},z=0,B=()=>{P||!F||document.hidden||i()||(P=!0,N=performance.now(),z=requestAnimationFrame(R))},V=()=>{P=!1,cancelAnimationFrame(z)};new IntersectionObserver(([e])=>{F=e.isIntersecting,F?B():V()},{rootMargin:`90px`}).observe(t),document.addEventListener(`visibilitychange`,()=>document.hidden?V():B()),document.addEventListener(`mark:motion`,()=>i()?V():B()),t.addEventListener(`webglcontextlost`,()=>{V(),e.classList.remove(`is-ready`)}),e.classList.add(`is-ready`),S()}export{r as mountSignature};