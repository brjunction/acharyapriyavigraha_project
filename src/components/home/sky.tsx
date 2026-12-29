"use client";
/* The living sky of the first screen: clouds that form, billow and drift behind Śrīla Gurudeva, and a bank of cloud before
   his seat. Drawn by the graphics card at a small size; his photograph is not touched. Two canvases, one behind him and one
   before him. Where this cannot run, or movement is not wanted, the still cloud pictures stay (the .hm-cloud layers). */
import { useEffect, useRef } from "react";

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
/* p is measured in heights of his picture: x from its middle, y up from its lower edge. */
const FRAG = `
precision highp float;
uniform vec2 uRes, uMid; uniform float uSize, uT, uOpen, uNear, uWide;
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
/* round heads of cloud: soft cells whose centres wander, so the billows swell and turn */
float puff(vec2 p,float s){ vec2 i=floor(p),f=fract(p); float m=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=h2(i+g+s); o=.5+.34*sin(uT*.16+6.283*o); vec2 r=g+o-f; m+=exp(-5.2*dot(r,r)); } return m; }
/* how the surface of a cloud swells: large, middle and small heads */
float bill(vec2 p,float s){ p+=.10*vec2(vn(p*2.1+s+uT*.04),vn(p*2.1+s+9.-uT*.035)); return puff(p*2.1,s)*.46+puff(p*4.7+4.,s)*.27+puff(p*10.5+8.,s)*.17+puff(p*22.+2.,s)*.10; }
/* a heap of cloud: x = how thick, y = how lit from above. top = its height here, amp = how deep its heads are cut */
vec2 heap(vec2 p,vec2 q,float s,float top,float amp,float soft){
  float b=bill(q,s),h=top-p.y+(b-.6)*amp; float a=smoothstep(0.,soft,h); if(a<.004) return vec2(0.);
  float u=bill(q+vec2(-.045,.075),s),w=bill(q+vec2(-.13,.22),s);
  return vec2(a,clamp(.60+(b-u)*1.55+(b-w)*.62+.30*smoothstep(.22,0.,h),0.,1.)); }
void main(){
  vec2 p=(gl_FragCoord.xy-uMid)/uSize;
  vec3 lit=vec3(1.),shade=vec3(.795,.850,.918);
  float side=smoothstep(-uWide-.34,-uWide+.24,p.x); /* the sky melts into white where the words are */
  if(uNear<.5){
    /* a deep, clear blue behind him, so that he stands out; paler toward the ground */
    vec3 c=mix(vec3(.735,.845,.935),vec3(.415,.620,.820),smoothstep(.10,1.10,p.y));
    c=mix(c,vec3(.80,.89,.96),smoothstep(-.35,-1.25,p.x)*.55);
    /* rays of the sun from above his right hand, turning very slowly */
    vec2 r=p-vec2(-.50,1.75); float an=atan(r.x,-r.y),d=length(r);
    float ray=vn(vec2(an*5.5+uT*.022,1.))*.6+vn(vec2(an*13.-uT*.031,5.))*.4;
    ray=smoothstep(.34,.92,ray)*smoothstep(2.2,.5,d); float sun=exp(-2.6*d);
    c=mix(c,vec3(1.,.985,.94),clamp(ray*.36+sun*.45,0.,.6));
    /* thin high cloud */
    vec2 z=p*vec2(1.1,2.6)+vec2(-uT*.012,0.); float v=vn(z*1.6+3.)*.5+vn(z*3.7+vec2(uT*.02,8.))*.3+vn(z*8.+5.)*.2;
    c=mix(c,vec3(.93,.96,.99),smoothstep(.50,.90,v)*.42);
    /* far heaps, then nearer ones, each drifting at its own pace; they stay low behind him */
    float hold=.13*exp(-9.*p.x*p.x);
    float g=p.x-uT*.011; float t1=.30-hold+.34*(vn(vec2(g*1.5+2.,uT*.010))-.38)+.16*vn(vec2(g*3.6,4.))+.72*uOpen;
    vec2 f=heap(p,vec2(g,p.y)*1.25+3.,3.,t1,.30,.10);
    c=mix(c,mix(shade*vec3(.80,.86,.93),lit*.985,f.y),f.x*.90);
    g=p.x-uT*.023; float t2=.12-hold*.7+.30*(vn(vec2(g*1.7+7.,uT*.013+3.))-.34)+.12*vn(vec2(g*4.2,1.))+.60*uOpen;
    vec2 n=heap(p,vec2(g,p.y)*1.55+17.,11.,t2,.26,.055);
    c=mix(c,mix(shade*vec3(.86,.90,.95),lit,n.y),n.x*.97);
    c=mix(c,vec3(1.),smoothstep(.10,-.03,p.y)*.85);
    gl_FragColor=vec4(mix(vec3(1.),c,side),1.);
  } else {
    float x=abs(p.x),g=p.x-uT*.030;
    vec2 q=vec2(g,p.y)*1.9+31.;
    /* the cloud line rises at both ends of his seat, and stays below his hands and the book */
    float line=.034+.090*smoothstep(.245,.335,x)-.06*smoothstep(.46,.95,x)+.026*(vn(vec2(g*3.,uT*.02))-.5);
    vec2 n=heap(p,q,21.,line,.115,.026);
    float a=n.x*mix(side,1.,smoothstep(.48,.40,x));
    vec3 c=mix(shade+.02,lit,n.y); c=mix(c,vec3(1.),smoothstep(.045,-.05,p.y));
    /* at first the cloud stands before him, then it opens from above */
    vec2 o=heap(p,vec2(g,p.y)*1.35+44.,27.,-.55+2.1*uOpen,.55,.34);
    float m=o.x*smoothstep(1.25,.5,x);
    c=mix(mix(shade+.07,lit,o.y),c,a); float t=max(a,m);
    gl_FragColor=vec4(c*t,t);
  }
}`;

function start(cv: HTMLCanvasElement, near: number) {
  const gl = cv.getContext("webgl", { alpha: near > 0, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;
  const make = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("sky", gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n); const U = { res: u("uRes"), mid: u("uMid"), size: u("uSize"), t: u("uT"), open: u("uOpen"), near: u("uNear"), wide: u("uWide") };
  return {
    size(w: number, h: number, k: number, mid: [number, number], s: number, wide: number) {
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.mid, mid[0] * k, mid[1] * k); gl.uniform1f(U.size, s * k); gl.uniform1f(U.near, near); gl.uniform1f(U.wide, wide);
    },
    draw(t: number, open: number) { gl.uniform1f(U.t, t); gl.uniform1f(U.open, open); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    wait() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); },
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

export function Sky() {
  const far = useRef<HTMLCanvasElement>(null), near = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const a = far.current, b = near.current, sec = a?.parentElement; if (!a || !b || !sec) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const him = sec.querySelector<HTMLImageElement>(".hm-him"), dock = sec.querySelector<HTMLElement>(".hf-dock"); if (!him) return;
    const A = start(a, 0), B = A && start(b, 1); if (!A || !B) return;
    let k = 0.5, raf = 0, seen = true, last = 0, t = 40, open = 0, slow = 0, n = 0, dead = false;
    const fit = () => {
      const s = sec.getBoundingClientRect(), i = him.getBoundingClientRect(); if (!i.height) return;
      const scale = Math.min(k, 760 / s.width), mid: [number, number] = [i.left - s.left + him.offsetWidth / 2, s.height - (i.top - s.top + him.offsetHeight)];
           /* how far left of him the words end, in heights of his picture; on phones the words are below him */
      const w = dock && innerWidth >= 1024 ? (i.left + him.offsetWidth / 2 - dock.getBoundingClientRect().left - dock.offsetWidth) / him.offsetHeight : 2;
      A.size(s.width, s.height, scale, mid, him.offsetHeight, w); B.size(s.width, s.height, Math.min(scale * 1.35, 1), mid, him.offsetHeight, w);
    };
    const paint = () => { const o = open * open * (3 - 2 * open); A.draw(t, o); B.draw(t, o); };
    const loop = (now: number) => {
      if (dead) return; raf = requestAnimationFrame(loop);
      if (now - last < 30) return; /* about thirty pictures a second is enough for clouds */
      const dt = last ? (now - last) / 1000 : 0; last = now; t += dt; open = Math.max(0, open - dt / 2.8);
      /* a slower device gets a smaller picture instead of a stuttering one */
      if (++n > 8 && n < 400 && dt > 0.055 && ++slow > 12) { if (k < 0.2) return lost(); k *= 0.7; slow = 0; fit(); }
      paint();
    };
    const run = () => { cancelAnimationFrame(raf); last = 0; if (seen && !document.hidden) raf = requestAnimationFrame(loop); };
    const lost = () => { dead = true; cancelAnimationFrame(raf); sec.removeAttribute("data-sky"); };
    fit(); const t0 = performance.now(); paint(); A.wait(); B.wait();
    if (performance.now() - t0 > 260) { A.end(); B.end(); return; } /* no graphics card here: the still clouds stay */
    /* the cloud opens before him only while his picture is still arriving; once seen, he is never covered again */
    const came = him.getAnimations?.()[0]; if (came && Number(came.currentTime ?? 9999) < 700 && scrollY < 40) open = 1;
    paint(); sec.dataset.sky = "live"; run();
    const ro = new ResizeObserver(() => { fit(); paint(); }); ro.observe(sec); ro.observe(him);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); io.observe(sec);
    document.addEventListener("visibilitychange", run); a.addEventListener("webglcontextlost", lost); b.addEventListener("webglcontextlost", lost);
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", run); a.removeEventListener("webglcontextlost", lost); b.removeEventListener("webglcontextlost", lost); sec.removeAttribute("data-sky"); };
  }, []);
  return <><canvas ref={far} aria-hidden className="hm-gl -z-10" /><canvas ref={near} aria-hidden className="hm-gl z-[1]" /></>;
}
