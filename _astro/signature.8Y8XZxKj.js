function e(e,t,n){let r=document.createElement(`canvas`);r.width=r.height=256;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=[],o=0;for(let t of e){i.clearRect(0,0,256,256),i.fillStyle=`#fff`,i.strokeStyle=`#fff`,t.draw(i,256);let e=i.getImageData(0,0,256,256).data,n=[];for(let t=0;t<256;t++)for(let r=0;r<256;r++)e[(t*256+r)*4+3]>110&&n.push(r,t);n.length>0&&(a.push({pts:n,z:t.z,depth:t.depth,weight:t.weight}),o+=t.weight)}let s=new Float32Array(t*3),c=t-n,l=0;for(let e=0;e<a.length;e++){let t=a[e],n=e===a.length-1?c-l:Math.round(t.weight/o*c),r=t.pts.length/2;for(let e=0;e<n&&l<c;e++,l++){let e=Math.floor(Math.random()*r)*2;s[l*3]=((t.pts[e]+Math.random())/256-.5)*2,s[l*3+1]=-((t.pts[e+1]+Math.random())/256-.5)*2,s[l*3+2]=t.z+(Math.random()-.5)*t.depth}}for(let e=c;e<t;e++){let t=Math.random()*Math.PI*2,n=1.08+Math.random()*.42,r=(Math.random()-.5)*.55;s[e*3]=Math.cos(t)*n,s[e*3+1]=Math.sin(t)*n*.38+r,s[e*3+2]=Math.sin(t)*n*.82}return s}function t(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}function n(n,r){let i=new Float32Array(n*3);for(let e=0;e<n;e++){let t=e%3,a=Math.random(),o=a*Math.PI*3.4+t*Math.PI*2/3+(Math.random()-.5)*.9,s=(.18+a**.72*1.15)*(e>=n-r?1.25:1);i[e*3]=Math.cos(o)*s*1.15,i[e*3+1]=(Math.random()-.5)*.95*(1.1-a*.45)+Math.sin(o*2)*.14,i[e*3+2]=Math.sin(o)*s*.95}return[i,e([{z:0,depth:.36,weight:.85,draw:(e,t)=>{e.font=`700 ${t*.88}px Onest, Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(`М`,t*.48,t*.53)}},{z:.28,depth:.14,weight:.15,draw:(e,t)=>{e.beginPath(),e.arc(t*.85,t*.78,t*.068,0,Math.PI*2),e.fill(),e.lineWidth=t*.012,e.beginPath(),e.arc(t*.48,t*.52,t*.44,0,Math.PI*2),e.stroke()}}],n,r),e([{z:-.06,depth:.14,weight:.52,draw:(e,n)=>{e.lineWidth=n*.022,t(e,n*.29,n*.06,n*.42,n*.88,n*.065),e.stroke(),t(e,n*.43,n*.095,n*.14,n*.026,n*.013),e.fill()}},{z:.12,depth:.06,weight:.32,draw:(e,n)=>{t(e,n*.34,n*.16,n*.32,n*.25,n*.024),e.fill();for(let r=0;r<3;r++)t(e,n*.34,n*(.46+r*.055),n*(.31-r*.07),n*.02,n*.01),e.fill()}},{z:.26,depth:.05,weight:.16,draw:(e,n)=>{t(e,n*.34,n*.67,n*.32,n*.072,n*.036),e.fill(),t(e,n*.34,n*.79,n*.145,n*.09,n*.018),e.fill(),t(e,n*.515,n*.79,n*.145,n*.09,n*.018),e.fill()}}],n,r),e([{z:-.08,depth:.1,weight:.44,draw:(e,n)=>{e.lineWidth=n*.016,t(e,n*.04,n*.16,n*.92,n*.66,n*.032),e.stroke(),e.beginPath(),e.moveTo(n*.04,n*.24),e.lineTo(n*.96,n*.24),e.stroke();for(let t=0;t<3;t++)e.beginPath(),e.arc(n*(.085+t*.032),n*.2,n*.011,0,Math.PI*2),e.fill()}},{z:.12,depth:.06,weight:.3,draw:(e,n)=>{e.font=`700 ${n*.115}px Onest, Arial, sans-serif`,e.textBaseline=`alphabetic`,e.fillText(`Ваш сайт`,n*.09,n*.43);for(let r=0;r<2;r++)t(e,n*.09,n*(.48+r*.045),n*(.36-r*.1),n*.02,n*.01),e.fill()}},{z:.28,depth:.08,weight:.26,draw:(e,n)=>{t(e,n*.09,n*.6,n*.19,n*.065,n*.032),e.fill(),t(e,n*.54,n*.29,n*.37,n*.46,n*.026),e.fill()}}],n,r)]}async function r(e){let t=e.querySelector(`canvas`);if(!t)return;let r=t.getContext(`webgl`,{antialias:!1,alpha:!0,premultipliedAlpha:!1,powerPreference:`high-performance`});if(!r){e.classList.add(`no-webgl`);return}try{await document.fonts.load(`700 100px Onest`)}catch{}let i=matchMedia(`(prefers-reduced-motion: reduce)`),a=()=>i.matches||document.documentElement.classList.contains(`motion-off`),o=matchMedia(`(max-width: 800px)`).matches,s=o?10500:28e3,c=Math.round(s*.12),[l,u,d,f]=n(s,c),p=(e,t)=>{let n=r.createShader(e);if(r.shaderSource(n,t),r.compileShader(n),!r.getShaderParameter(n,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(n)||`shader`);return n},m=r.createProgram();if(r.attachShader(m,p(r.VERTEX_SHADER,`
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
  float force = smoothstep(0.28, 0.0, dist) * uForce;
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
}`)),r.attachShader(m,p(r.FRAGMENT_SHADER,`
precision highp float;
varying float vGlow; varying float vRand; varying float vDepth; varying float vRole;
uniform float uStage;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float core = smoothstep(0.5, 0.0, r);
  float soft = pow(core, mix(1.25, 1.8, vDepth));

  vec3 ember = vec3(1.0, 0.42, 0.24);
  vec3 gold = vec3(1.0, 0.78, 0.58);
  vec3 ivory = vec3(0.96, 0.95, 0.92);

  vec3 col = mix(ivory, mix(gold, ember, vRand), clamp(uStage * 0.45 + vRand * 0.55, 0.0, 1.0));
  col = mix(col, vec3(1.0, 0.54, 0.32), clamp(vGlow * 0.9, 0.0, 1.0));
  // Искры на орбите теплее и деликатнее
  col = mix(col, ember, vRole * 0.55);

  float alpha = soft * mix(0.92, 0.42, vRole) * (1.0 - vDepth * 0.28) * (0.85 + vGlow * 0.55);
  gl_FragColor = vec4(col, alpha);
}`)),r.linkProgram(m),!r.getProgramParameter(m,r.LINK_STATUS)){e.classList.add(`no-webgl`);return}r.useProgram(m);let h=(e,t,n)=>{let i=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);let a=r.getAttribLocation(m,e);r.enableVertexAttribArray(a),r.vertexAttribPointer(a,n,r.FLOAT,!1,0,0)};h(`a0`,l,3),h(`a1`,u,3),h(`a2`,d,3),h(`a3`,f,3);let g=new Float32Array(s),_=new Float32Array(s);for(let e=0;e<s;e++)g[e]=Math.random(),_[e]=+(e>=s-c);h(`aRand`,g,1),h(`aRole`,_,1);let v=e=>r.getUniformLocation(m,e),y={stage:v(`uStage`),time:v(`uTime`),aspect:v(`uAspect`),px:v(`uPx`),mouse:v(`uMouse`),rot:v(`uRot`),offset:v(`uOffset`),pulse:v(`uPulse`),pulseT:v(`uPulseT`),scale:v(`uScale`),force:v(`uForce`)};r.enable(r.BLEND),r.blendFunc(r.SRC_ALPHA,r.ONE);let b=0,x=0,S=1,C=()=>{S=Math.min(devicePixelRatio||1,o?1.5:2),b=t.clientWidth,x=t.clientHeight,t.width=Math.round(b*S),t.height=Math.round(x*S),r.viewport(0,0,t.width,t.height)};C(),new ResizeObserver(C).observe(t);let w={x:9,y:9,tx:9,ty:9},T={x:0,y:0,tx:0,ty:0},E={x:.3,y:0,t:-10},D=e=>{let n=t.getBoundingClientRect();return{x:(e.clientX-n.left)/n.width*2-1,y:-((e.clientY-n.top)/n.height*2-1)}},O=!1;e.addEventListener(`pointermove`,e=>{O=!0;let t=D(e);w.tx=t.x,w.ty=t.y,T.tx=t.x*.42,T.ty=-t.y*.24}),e.addEventListener(`pointerleave`,()=>{O=!1,T.tx=0,T.ty=0}),e.addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&(O=!1)}),e.addEventListener(`pointerdown`,e=>{let t=D(e);E={x:t.x,y:t.y,t:N}});let k=[...e.querySelectorAll(`[data-stage]`)],A=e.querySelector(`[data-sig-bar]`),j=0,M=-1,N=0,P=performance.now(),F=!1,I=!1;k.forEach((t,n)=>{t.addEventListener(`click`,()=>{let t=e.getBoundingClientRect(),r=Math.max(1,t.height-innerHeight),i=window.scrollY+t.top,s=n===0?.02:n===3?.94:n/3.35+.04;window.scrollTo({top:i+r*s,behavior:a()?`auto`:`smooth`}),E={x:o?0:.35,y:0,t:N}})});let L=()=>{let t=e.getBoundingClientRect(),n=t.height-innerHeight,r=n>0?Math.min(1,Math.max(0,-t.top/n)):0;return{p:r,s:Math.min(3,r*3.5)}},R=e=>{if(!F)return;let t=Math.min(.05,(e-P)/1e3);P=e;let n=a();N+=n?0:t;let{p:i,s:c}=L();if(j=n?Math.round(c):j+(c-j)*Math.min(1,t*5.2),!O){let e=o?0:.45,t=o?.38:0;w.tx=e+Math.cos(N*.52)*.34,w.ty=t+Math.sin(N*.82)*.28}w.x+=(w.tx-w.x)*Math.min(1,t*8),w.y+=(w.ty-w.y)*Math.min(1,t*8),T.x+=(T.tx-T.x)*Math.min(1,t*3.2),T.y+=(T.ty-T.y)*Math.min(1,t*3.2);let l=Math.min(3,Math.round(j));l!==M&&(M=l,k.forEach((e,t)=>e.classList.toggle(`is-active`,t===l)),E={x:o?0:.35,y:0,t:N}),A?.style.setProperty(`--p`,String(i));let u=b/Math.max(1,x),d=o?[0,.48]:[.52*Math.min(u,2),0],f=o?.54:.98;r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.uniform1f(y.stage,j),r.uniform1f(y.time,N),r.uniform1f(y.aspect,u),r.uniform1f(y.px,S*(o?1.7:1.6)),r.uniform2f(y.mouse,w.x,w.y),r.uniform2f(y.rot,n?0:T.x,n?0:T.y),r.uniform2f(y.offset,d[0],d[1]),r.uniform2f(y.pulse,E.x,E.y),r.uniform1f(y.pulseT,E.t),r.uniform1f(y.scale,f),r.uniform1f(y.force,n?0:O?1.1:.48),r.drawArrays(r.POINTS,0,s),requestAnimationFrame(R)},z=()=>{F||!I||document.hidden||(F=!0,P=performance.now(),requestAnimationFrame(R))},B=()=>{F=!1};new IntersectionObserver(([e])=>{I=e.isIntersecting,I?z():B()},{rootMargin:`250px`}).observe(e),document.addEventListener(`visibilitychange`,()=>document.hidden?B():z()),e.classList.add(`is-ready`)}export{r as mountSignature};