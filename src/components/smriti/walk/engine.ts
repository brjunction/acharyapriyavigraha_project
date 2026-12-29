/** The walk through the house. The building and its light come from the model (public/smriti/house); pictures, panels and
    belongings are hung by the same list that serves the other views. Model x, y, z = scene x, z, -y. */
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { NORMAL, type Hung, type RoomId, type Side } from "../model";
import { PLACE } from "./hang";
import LIGHT from "./light.json";
import { drawFilm, drawPanel } from "./draw";
import { floorAt, free, nearest, roomAt, STAND, way } from "./nav";

type Hooks = { onRoom: (r: RoomId | null) => void; onPick: (id: string) => void; onHover: (id: string | null, x: number, y: number) => void; onProgress: (p: number) => void; onReady: () => void; onMove: (x: number, y: number, yaw: number) => void; onFirstMove: () => void; onLost: () => void; onTour: (on: boolean) => void; onLock: (on: boolean) => void; onWalkOn: () => void; /** a thing one stands before and looks at */ onNear: (id: string | null) => void };
// AgX with its "medium high contrast" look, the same the pictures of the house were made with
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", `vec3 CustomToneMapping( vec3 color ) {
  const mat3 I = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859);
  const mat3 O = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405);
  color = LINEAR_SRGB_TO_LINEAR_REC2020 * (color * toneMappingExposure);
  color = clamp((log2(max(I * color, 1e-10)) + 12.47393) / 16.5, 0., 1.); color = agxDefaultContrastApprox(color);
  color = pow(max(color, 0.), vec3(1.28)); float l = dot(color, vec3(.2126, .7152, .0722)); color = l + 1.16 * (color - l);
  color = O * color; color = pow(max(vec3(0.), color), vec3(2.2)); return clamp(LINEAR_REC2020_TO_LINEAR_SRGB * color, 0., 1.); }`);

const DIR = "/smriti/house/", EYE = 1.6;
const V = (x: number, y: number, z: number) => new T.Vector3(x, z, -y);
const TILE: Record<string, [string, number, number]> = { // texture, metres it covers, roughness
  plaster: ["plaster", 4, 0.9], well: ["plaster", 4, 0.9], ceil: ["plaster", 4, 0.9], stone: ["stone", 2.5, 0.75], sand: ["sand", 4, 0.9], roof: ["sand", 4, 0.9], marble: ["marble", 4, 0.3], darkstone: ["darkstone", 4, 0.25], paving: ["paving", 4.8, 0.9],
  teakfloor: ["teak", 3, 0.45], wood: ["wood", 1.6, 0.5], beam: ["wood", 1.6, 0.6], clay: ["clay", 4, 0.95], deep: ["deep", 4, 0.95], niche: ["clay", 2, 0.95], cloth: ["cloth", 0.5, 1], white: ["white", 4, 0.4], wine: ["wine", 4, 0.85], peacock: ["wine", 4, 0.85], carpet: ["cloth", 0.5, 1], cushion: ["cloth", 0.5, 1], lawn: ["lawn", 5, 1], leaves: ["leaves", 0.8, 0.9], mari: ["mari", 0.5, 0.9],
};
const TINT: Record<string, [number, number, number]> = {
  peacock: [0.13, 1.9, 2.9], carpet: [0.38, 0.28, 0.82], petal: [0.78, 0.3, 0.42], pad: [0.05, 0.14, 0.04], black: [0.012, 0.011, 0.011], steel: [0.55, 0.55, 0.56], teal: [0, 0.17, 0.21], glass: [0.75, 0.8, 0.8], paper: [0.8, 0.72, 0.56], ink: [0.1, 0.075, 0.06], bamboo: [0.3, 0.125, 0.04], leather: [0.13, 0.055, 0.035], peach: [0.8, 0.4, 0.22], beads: [0.42, 0.22, 0.1], red: [0.42, 0.03, 0.025], pen: [0.02, 0.06, 0.22], bulb: [0.95, 0.9, 0.8],
  bk1: [0.17, 0.03, 0.02], bk2: [0.02, 0.036, 0.058], bk3: [0.27, 0.12, 0.035], bk4: [0.026, 0.052, 0.034], bk5: [0.36, 0.27, 0.17],
  lawn: [7.5, 7.6, 4.2], leaves: [5, 5.2, 3.2], mari: [3, 2.4, 1.6], ceil: [0.95, 0.92, 0.86], roof: [0.7, 0.72, 0.8], cushion: [1.75, 3.2, 2.2], niche: [1.45, 2.4, 2.8], inlay: [0.1, 0.045, 0.025], rose: [0.4, 0.15, 0.085], brass: [0.75, 0.46, 0.16], clip: [0.75, 0.46, 0.16], silk: [0.86, 0.47, 0.24], brassdull: [0.42, 0.26, 0.1], gold: [0.95, 0.62, 0.2], soil: [0.05, 0.03, 0.02], stem: [0.1, 0.06, 0.03], flag: [0.55, 0.03, 0.02] };
/** The small things on the plinths: lit by the room as it is reflected, not by the baked light. */
const SMALL = new Set(["black", "steel", "bamboo", "beads", "pen", "leather", "glass", "clip", "bulb", "silk"]);
const POLISHED = new Set(["marble", "darkstone", "teakfloor", "inlay", "rose", "brassdull"]);
/** How wide the eye opens in each room. */
const EYES: Record<string, number> = { out: 1.3, places: 1.35, portraits: 3, belongings: 2.7, writing: 2.3, listening: 2.7, remembrance: 2.5, samadhi: 2.7 };
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

const ORDER: RoomId[] = ["portraits", "places", "belongings", "writing", "listening", "remembrance", "samadhi"];

export class Walk {
  private r: T.WebGLRenderer; private scene = new T.Scene(); private cam = new T.PerspectiveCamera(58, 1, 0.08, 700); private clock = new T.Clock(); private raf = 0; private dead = false;
  private x = STAND.gate[0]; private y = STAND.gate[1]; private yaw = 0; private pitch = 0; private vyaw = 0; private vpitch = 0; private h = floorAt(this.x, this.y);
  private things: { mesh: T.Object3D; h: Hung; load: () => void; loaded: boolean }[] = []; private solid: T.Mesh[] = []; private flames: T.Sprite[] = []; private room: RoomId | null = null; private keys = new Set<string>(); private stick = { x: 0, y: 0 }; private vel = { f: 0, s: 0 }; private locked = false; private fast = false; private freed = false; private lookedAt = 0; private aimed: string | null = null;
  private go: { p: [number, number][]; len: number; t: number; dur: number; end: { yaw: number; pitch: number }; y0: number; p0: number; done?: () => void } | null = null; private turn: { t: number; dur: number; a: number; b: number; c: number; d: number } | null = null;
  private mirror: { rt: T.WebGLRenderTarget; cam: T.PerspectiveCamera; mat: T.Matrix4; on: boolean }; private uni = { tRefl: { value: null as T.Texture | null }, uRefl: { value: new T.Matrix4() }, uMirror: { value: 0 }, uLevel: { value: 0 }, uTime: { value: 0 } };
  private tex = new T.TextureLoader(); private tiles: Record<string, T.Texture> = {}; private shadowTex!: T.Texture; private ring: T.Mesh; private shift = 0; private shiftTo = 0; private slow = 0; private frames = 0; private touched = false; private last = 0; private still: boolean;
  private ro: ResizeObserver; private off: (() => void)[] = []; private tourAt = 0; touring = false;

  constructor(private el: HTMLElement, private hung: Hung[], private on: Hooks, start: RoomId | null) {
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches; const small = matchMedia("(pointer: coarse)").matches;
    this.r = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.toneMapping = T.CustomToneMapping; this.r.toneMappingExposure = 1.75; el.appendChild(this.r.domElement);
    this.r.domElement.className = "block h-full w-full touch-none"; this.r.domElement.setAttribute("aria-hidden", "true"); this.r.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.on.onLost(); });
    this.mirror = { rt: new T.WebGLRenderTarget(16, 16, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, type: T.HalfFloatType }), cam: new T.PerspectiveCamera(), mat: new T.Matrix4(), on: !small }; this.uni.tRefl.value = this.mirror.rt.texture;
    (window as any).__w = this; //PEEK
    if (start) this.place(start); else this.place("gate");
    this.ring = new T.Mesh(new T.RingGeometry(0.2, 0.25, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff3dd", transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false })); this.ring.visible = false; this.scene.add(this.ring);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size(); this.listen(); this.load().catch((e) => { console.error(e); this.on.onLost(); });
  }
  private place(id: RoomId | "gate") { const [x, y, lx, ly, lz] = STAND[id]; this.x = x; this.y = y; this.h = floorAt(x, y); const a = this.aim(x, y, lx, ly, lz); this.yaw = a.yaw; this.pitch = a.pitch; }
  /** yaw 0 looks north; positive turns to the left. */
  private aim(x: number, y: number, tx: number, ty: number, tz: number) { return { yaw: Math.atan2(-(tx - x), ty - y), pitch: Math.atan2(tz - (floorAt(x, y) + EYE), Math.hypot(tx - x, ty - y)) }; }

  private async load() {
    const zones = ["hall", "court", "samadhi", "west", "east", "ext"]; let done = 0; const total = zones.length * 2 + 14; const tick = () => { if (!this.dead) this.on.onProgress(++done / total); };
    const image = (u: string, srgb = true) => this.tex.loadAsync(u).then((t) => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; tick(); return t; });
    const names = [...new Set(Object.values(TILE).map((t) => t[0]))]; const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); this.shadowTex = this.blob();
    const [, geo, lm] = await Promise.all([
      Promise.all(names.map(async (n) => { const t = await image(`${DIR}t-${n}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; this.tiles[n] = t; })),
      Promise.all(zones.map((z) => loader.loadAsync(`${DIR}${z}.glb`).then((g) => { tick(); return g.scene; }))),
      Promise.all(zones.map((z) => image(`${DIR}light-${z}.webp`).then((t) => { t.flipY = false; t.anisotropy = 4; return t; }))),
    ]); if (this.dead) return;
    zones.forEach((z, i) => { geo[i].traverse((o) => { const m = o as T.Mesh; if (!m.isMesh) return; const name = (m.material as T.Material).name; m.material = this.material(name, lm[i], (LIGHT as Record<string, number>)[z]); m.updateMatrixWorld(); m.matrixAutoUpdate = false; m.userData.mat = name; if (name !== "leaf") this.solid.push(m); }); this.scene.add(geo[i]); });
    this.sky(); this.trees(); this.hedges(); this.glass(); this.lamps(); this.hangAll(); this.scene.updateMatrixWorld(true);
    // what metal and wood reflect: the hall itself, seen once from its middle
    const cube = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); const cc = new T.CubeCamera(0.1, 200, cube); cc.position.copy(V(0, -30, 2)); this.scene.add(cc); cc.update(this.r, this.scene); this.scene.remove(cc);
    const pm = new T.PMREMGenerator(this.r); this.scene.environment = pm.fromCubemap(cube.texture).texture; pm.dispose(); cube.dispose();
    this.enter(); this.expose(9); this.clock.start(); this.loop(); this.on.onReady();
  }
  private material(name: string, lightMap: T.Texture | null, k: number): T.Material {
    if (name === "glow") return new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.75, 1.5) });
    if (name === "water") return this.water();
    if (name === "glass") return new T.MeshBasicMaterial({ color: "#f3ead9", transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide });
    if (name === "leaf") return new T.MeshStandardMaterial({ color: new T.Color(0.4, 0.68, 0.18), side: T.DoubleSide, roughness: 0.8, envMapIntensity: 1.6 });
    const metal = name === "clip" || name === "steel" || name === "brass" || name === "gold" || name === "brassdull"; const tile = TILE[name]; const c = TINT[name] || [1, 1, 1]; const bare = name === "lawn" || name === "leaves" || name === "mari" || name === "stem" || name === "flag" || SMALL.has(name);
    const m = new T.MeshStandardMaterial({ color: new T.Color(...c), roughness: tile?.[2] ?? (metal ? 0.3 : POLISHED.has(name) ? 0.3 : 0.8), metalness: metal ? 0.85 : 0, envMapIntensity: name === "steel" || name === "clip" ? 2.4 : name === "bamboo" ? 1.8 : metal ? 1.3 : bare ? 1.2 : 0, side: name === "flag" ? T.DoubleSide : T.FrontSide });
    if (!bare) { m.lightMap = lightMap; m.lightMapIntensity = Math.PI * k * (metal ? 3 : 1); }
    const shiny = POLISHED.has(name);
    if (SMALL.has(name)) { m.customProgramCacheKey = () => "small"; m.onBeforeCompile = (s) => { // the lamp above the case
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <opaque_fragment>", `{ vec3 v = normalize(cameraPosition - vWp), l = normalize(vec3(0., 1., 0.) + v * .55), n = normalize(vWn); float d = max(0., dot(n, l)); outgoingLight += (diffuse * (.05 + .42 * d * d) + vec3(.16) * pow(max(0., dot(n, normalize(l + v))), 40.) * (1. - roughness)) * vec3(1., .9, .74); }\n#include <opaque_fragment>`); }; return m; }
    if (tile || shiny) { m.customProgramCacheKey = () => `${tile ? 1 : 0}${shiny ? 1 : 0}`; m.onBeforeCompile = (s) => {
      if (tile) { s.uniforms.tTile = { value: this.tiles[tile[0]] }; s.uniforms.uTile = { value: 1 / tile[1] }; } if (shiny) Object.assign(s.uniforms, this.uni);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn; ${shiny ? "uniform mat4 uRefl; varying vec4 vRefl;" : ""}`).replace("#include <project_vertex>", `#include <project_vertex>\nvec4 wq = modelMatrix * vec4(transformed, 1.); vWp = wq.xyz; vWn = mat3(modelMatrix) * objectNormal; ${shiny ? "vRefl = uRefl * wq;" : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn; ${tile ? "uniform sampler2D tTile; uniform float uTile;" : ""} ${shiny ? "uniform sampler2D tRefl; uniform float uMirror, uLevel; varying vec4 vRefl;" : ""}`);
      if (tile) s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `vec3 an = abs(vWn); vec2 tuv = an.y > an.x && an.y > an.z ? vec2(vWp.x, -vWp.z) : an.x > an.z ? vec2(-vWp.z, vWp.y) : vec2(vWp.x, vWp.y); diffuseColor.rgb *= textureGrad(tTile, tuv * uTile, dFdx(vWp.x + vWp.z) * vec2(uTile), dFdy(vWp.y + vWp.z) * vec2(uTile)).rgb;`.replace(/textureGrad\(.*?\)\.rgb/, "texture2D(tTile, tuv * uTile).rgb"));
      if (shiny) s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `{ float up = step(.9, normalize(vWn).y) * step(abs(vWp.y - uLevel), .05); float f = pow(1. - abs(dot(normalize(vViewPosition), normal)), 3.); vec2 ruv = vRefl.xy / vRefl.w; vec3 rc = texture2D(tRefl, ruv, 1.6).rgb; outgoingLight = mix(outgoingLight, rc, up * uMirror * (.055 + .5 * f)); }\n#include <opaque_fragment>`);
    }; }
    return m;
  }
  /** Still water: the sky and the pillars in it, a little moved by the air. */
  private water() {
    return new T.ShaderMaterial({ uniforms: this.uni, vertexShader: "uniform mat4 uRefl; varying vec4 vR; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vR = uRefl * w; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform sampler2D tRefl; uniform float uMirror, uLevel, uTime; varying vec4 vR; varying vec3 vW;
        void main(){ vec3 v = normalize(cameraPosition - vW); vec2 q = vW.xz; vec2 n = vec2(sin(q.x * 3.1 + uTime * .8) + sin((q.x + q.y) * 5.3 - uTime * 1.1) * .6, sin(q.y * 3.7 - uTime * .7) + sin((q.y - q.x) * 4.9 + uTime * .9) * .6) * .006;
        float f = .16 + .84 * pow(1. - max(0., v.y), 3.); vec3 sky = vec3(.62, .70, .74); float on = uMirror * step(abs(vW.y - uLevel), .08); vec3 r = mix(sky, texture2D(tRefl, vR.xy / vR.w + n, 1.).rgb, on);
        vec3 c = mix(vec3(.030, .085, .078), r, f); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
  }
  /** Glass over the things on the plinths. */
  private glass() {
    const m = new T.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.085, roughness: 0.03, metalness: 0, envMapIntensity: 1.6, depthWrite: false }), e = new T.LineBasicMaterial({ color: "#e9d3ac", transparent: true, opacity: 0.35 });
    for (const c of PLACE.case) if (!c.free) { const H = c.h - 0.09, g = new T.BoxGeometry(0.98, H, 0.98); const o = new T.Mesh(g, m); o.position.copy(V(c.x, c.y, c.z + H / 2)); this.scene.add(o); const l = new T.LineSegments(new T.EdgesGeometry(g), e); l.position.copy(o.position); this.scene.add(l); }
  }
  private blob() { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; g.shadowColor = "rgba(30,10,0,1)"; g.shadowBlur = 22; g.shadowOffsetX = 200; g.fillRect(-200 + 26, 26, 76, 76); return new T.CanvasTexture(c); }
  private sky() {
    const g = new T.SphereGeometry(600, 32, 20); this.scene.add(new T.Mesh(g, new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 d; void main(){ float h = max(0., normalize(d).y); vec3 c = mix(vec3(.957, .894, .784), vec3(.918, .894, .842), smoothstep(0., .16, h)); c = mix(c, vec3(.60, .725, .85), smoothstep(.10, .8, h)); gl_FragColor = vec4(c, 1.); }" })));
    this.scene.fog = new T.Fog("#f1e3ca", 55, 175);
  }
  private hedges() {
    const add = (m: T.Material, w: number, h: number, l: number, x: number, y: number) => { const o = new T.Mesh(new T.BoxGeometry(w, h, l), m); o.position.copy(V(x, y, -0.75 + h / 2)); this.scene.add(o); }; const green = this.material("leaves", null, 0), gold = this.material("mari", null, 0);
    for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) add(green, 1.1, 0.7, 8.6, s * 10.2, -90 + k * 9.8); add(gold, 0.36, 0.3, 48, s * 9.05 + s * 0.35, -70.5); for (let k = 0; k < 2; k++) add(green, 9.4, 0.9, 1, s * (18.2 + k * 10.6), -20.6); }
    // the four beds of the garden court: a low hedge with marigolds inside
    for (const [x, y] of PLACE.trees) { const base = 0.75 + 0.05; const bar = (m: T.Material, w: number, h: number, l: number, dx: number, dy: number) => { const o = new T.Mesh(new T.BoxGeometry(w, h, l), m); o.position.copy(V(x + dx, y + dy, base - 0.75 + h / 2)); this.scene.add(o); }; for (const t of [-1, 1]) { bar(green, 4.5, 0.42, 0.42, 0, t * 2.04); bar(green, 0.42, 0.42, 3.66, t * 2.04, 0); bar(gold, 3.3, 0.24, 0.3, 0, t * 1.62); bar(gold, 0.3, 0.24, 2.9, t * 1.62, 0); } }
  }
  private trees() {
    const far: [number, number, number][] = Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * 6.283 + (i % 3) * 0.04, r = 112 + ((i * 37) % 30); return [Math.sin(a) * r, Math.cos(a) * r - 10, 1.15 + ((i * 13) % 7) / 10]; });
    const put = (u: string, w: number, h: number, at: [number, number, number][], z = -0.8) => this.tex.load(u, (t) => { if (this.dead) return; t.colorSpace = T.SRGBColorSpace; const m = new T.SpriteMaterial({ map: t, alphaTest: 0.35, fog: true, color: new T.Color(0.95, 0.9, 0.8) }); at.forEach(([x, y, s]) => { const o = new T.Sprite(m); o.center.set(0.5, 0.02); o.scale.set(w * s, h * s, 1); o.position.copy(V(x, y, z)); this.scene.add(o); }); });
    put(`${DIR}tree.webp`, 11, 11, [[-42, -30, 1.1], [-52, -20, 1.3], [-60, -6, 1.5], [-48, 22, 1.5], [42, -29, 1.05], [51, -18, 1.3], [61, -8, 1.5], [49, 24, 1.5], [-26, -44, 0.9], [27, -46, 0.95], [-34, -66, 1.1], [36, -68, 1.1], [-22, -92, 1], [24, -95, 1.05], [-26, 46, 1.6], [27, 47, 1.6], ...far]);
    put(`${DIR}palm.webp`, 9, 15, [[-20, -28, 0.85], [-24, -36, 1], [21, -27, 0.85], [25, -37, 1], [-39, -10, 1.05], [40, -8, 1.05], [-15, -60, 0.8], [15, -61, 0.8], [-15, -78, 0.85], [15, -79, 0.85], [-40, 10, 1.1], [41, 11, 1.1]]);
    put(`${DIR}tree.webp`, 5.6, 5.6, PLACE.trees.map(([x, y]) => [x, y, 1]), 0.02);
  }
  private lamps() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 96; const g = c.getContext("2d")!; const halo = g.createRadialGradient(32, 58, 0, 32, 58, 32); halo.addColorStop(0, "rgba(255,190,90,.75)"); halo.addColorStop(1, "rgba(255,150,40,0)"); g.fillStyle = halo; g.fillRect(0, 0, 64, 96); g.fillStyle = "#fff6d8"; g.beginPath(); g.moveTo(32, 28); g.bezierCurveTo(42, 48, 42, 60, 32, 66); g.bezierCurveTo(22, 60, 22, 48, 32, 28); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    for (const p of PLACE.lights) { const s = new T.Sprite(m); s.center.set(0.5, 0.36); s.scale.set(0.1, 0.15, 1); s.position.copy(V(p[0], p[1], p[2])); s.userData.k = Math.random() * 9; this.flames.push(s); this.scene.add(s); }
  }
  /* ------------------------------------------------------------------ what hangs on the walls */
  private hangAll() {
    const wood = new T.MeshStandardMaterial({ color: new T.Color(0.13, 0.055, 0.022), roughness: 0.42, envMapIntensity: 1.1 }), gold = new T.MeshStandardMaterial({ color: new T.Color(0.85, 0.55, 0.2), roughness: 0.32, metalness: 0.9, envMapIntensity: 1.5 });
    const shade = new T.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false, opacity: 0.62, toneMapped: false });
    for (const h of this.hung) {
      const { slot: s, thing: t } = h; const [nx, ny] = NORMAL[s.wall as Side]; const g = new T.Group(); g.position.copy(V(s.x + nx * 0.015, s.y + ny * 0.015, s.z)); g.rotation.y = Math.atan2(nx, -ny); this.scene.add(g);
      const face = new T.MeshBasicMaterial({ color: "#6b4a30", toneMapped: false }); let mesh: T.Mesh; let load: () => void;
      const picture = (url: string, big?: string) => () => this.tex.load(url, (x) => { if (this.dead) return; x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; face.map = x; face.color.set("#f6efe5"); face.needsUpdate = true; if (big) this.tex.load(big, (y) => { y.colorSpace = T.SRGBColorSpace; y.anisotropy = 8; face.map = y; face.needsUpdate = true; }); });
      if (t.kind === "model") { const o = new T.Mesh(new T.BoxGeometry(s.w, s.h, s.w), new T.MeshBasicMaterial({ visible: false })); o.position.set(0, s.h / 2, 0); o.userData.id = t.id; g.position.copy(V(s.x, s.y, s.z)); g.add(o); if (!(s as { free?: number }).free) this.label(g, t.title, s.z < 0.8 ? -0.27 : -0.33); this.things.push({ mesh: o, h, load: () => {}, loaded: true }); continue; }
      if (t.kind === "book") { mesh = new T.Mesh(new T.BoxGeometry(h.w, h.h, 0.045), [wood, wood, wood, wood, face, wood]); mesh.position.set(0, h.h / 2, 0.0); mesh.rotation.x = -0.09; load = picture(t.img!); }
      else if (t.kind === "photo") { const rich = t.at === "altar" || t.at === "speaker" || t.at === "gopal", f = rich ? 0.17 : 0.06 + Math.max(h.w, h.h) * 0.018, d = rich ? 0.09 : 0.06; mesh = new T.Mesh(new T.PlaneGeometry(h.w, h.h), face); mesh.position.z = d * 0.45; g.add(new T.Mesh(this.frame(h.w, h.h, f, d), rich ? gold : wood)); if (!rich) { const lip = new T.Mesh(this.frame(h.w, h.h, 0.018, d * 0.62), gold); lip.position.z = 0.012; g.add(lip); } load = picture(t.img!, t.full !== t.img ? t.full : undefined); this.under(g, h.w + 2 * f, h.h + 2 * f, shade); }
      else if (t.kind === "film" || t.kind === "talks") { mesh = new T.Mesh(new T.PlaneGeometry(s.w, s.h), face); mesh.position.z = 0.05; g.add(new T.Mesh(this.frame(s.w, s.h, 0.05, 0.07), wood)); const show = (im?: HTMLImageElement) => { if (this.dead) return; const x = new T.CanvasTexture(drawFilm(h, im)); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; face.map?.dispose(); face.map = x; face.color.set("#f6efe5"); face.needsUpdate = true; }; load = () => { show(); const im = new Image(); im.onload = () => show(im); im.src = t.kind === "film" ? t.img! : t.full!; }; this.under(g, s.w + 0.1, s.h + 0.1, shade); }
      else { mesh = new T.Mesh(new T.BoxGeometry(s.w, s.h, 0.035), [wood, wood, wood, wood, face, wood]); mesh.position.z = 0.018; load = () => { const x = new T.CanvasTexture(drawPanel(h, s.w > 5 ? 300 : 340)); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; face.map = x; face.color.set("#f3ece2"); face.needsUpdate = true; }; this.under(g, s.w, s.h, shade); }
      mesh.userData.id = t.id; g.add(mesh); this.things.push({ mesh, h, load, loaded: false });
    }
  }
  /** A small brass-edged name plate on the front of a plinth. */
  private label(g: T.Group, title: string, y: number) { const c = document.createElement("canvas"); c.width = 768; c.height = 144; const x = c.getContext("2d")!; x.fillStyle = "#2b1509"; x.fillRect(0, 0, 768, 144); x.strokeStyle = "#c99a55"; x.lineWidth = 5; x.strokeRect(9, 9, 750, 126); x.font = "500 58px Inter, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffe9cb"; x.fillText(title, 384, 75, 690); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(0.72, 0.135), new T.MeshBasicMaterial({ map: t, color: "#d8ccbd", toneMapped: false })); m.position.set(0, y, 0.548); g.add(m); }
  private under(g: T.Group, w: number, h: number, m: T.Material) { const s = new T.Mesh(new T.PlaneGeometry(w * 1.68, h * 1.68), m); s.position.set(0, -0.07, 0.004); s.renderOrder = -1; g.add(s); }
  /** A mitred moulding round a picture. */
  private frame(w: number, h: number, f: number, d: number) {
    const prof: [number, number][] = [[f, 0], [f, d * 0.75], [f * 0.8, d], [f * 0.35, d * 0.86], [f * 0.12, d * 0.6], [0, d * 0.42]]; const pos: number[] = []; const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let k = 0; k < 4; k++) { const [ax, ay] = C[k], [bx, by] = C[(k + 1) % 4]; for (let i = 0; i < prof.length - 1; i++) { const [o0, z0] = prof[i], [o1, z1] = prof[i + 1]; const P = (sx: number, sy: number, o: number, z: number) => [sx * (w / 2 + o), sy * (h / 2 + o), z]; const a = P(ax, ay, o0, z0), b = P(bx, by, o0, z0), c = P(bx, by, o1, z1), e = P(ax, ay, o1, z1); pos.push(...a, ...b, ...c, ...a, ...c, ...e); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }
  /** Pictures come room by room: where one stands first, then the rest. */
  private enter() {
    const r = roomAt(this.x, this.y); if (r !== this.room) { this.room = r; this.on.onRoom(r); }
    const near: Record<string, RoomId[]> = { portraits: ["places"], places: ["portraits", "samadhi"], belongings: ["places"], writing: ["places"], listening: ["places"], remembrance: ["places"], samadhi: ["places"] }; const want = r ? [r, ...near[r]] : ["portraits"];
    for (const t of this.things) if (!t.loaded && want.includes(t.h.thing.room)) { t.loaded = true; t.load(); }
  }
  /* ------------------------------------------------------------------ moving */
  goRoom(id: RoomId, done?: () => void) { const [x, y, lx, ly, lz] = STAND[id]; this.walkTo(x, y, this.aim(x, y, lx, ly, lz), done); this.preload(id); }
  private preload(id: RoomId) { for (const t of this.things) if (!t.loaded && t.h.thing.room === id) { t.loaded = true; t.load(); } }
  /** Stand before a thing, as far away as it needs to be seen whole. */
  goThing(id: string) { this.nearId = id;
    const o = this.things.find((t) => t.h.thing.id === id); if (!o) return; const { slot: s, w, h } = o.h; const [nx, ny] = NORMAL[s.wall as Side]; const model = o.h.thing.kind === "model", H = model ? s.h * 1.9 : h * 1.42, W = (model ? s.w * 1.7 : w * 1.3) * (this.shiftTo ? 1.35 : 1);
    const tan = Math.tan((this.cam.fov * Math.PI) / 360); let d = Math.max(model ? s.w / 2 + 1.1 : 1.7, H / 2 / tan, W / 2 / (tan * this.cam.aspect)); let p: [number, number] = [s.x + nx * d, s.y + ny * d]; while (d > 1.2 && !free(...p)) { d -= 0.1; p = [s.x + nx * d, s.y + ny * d]; } if (!free(...p)) { d = Math.max(1.5, H / 2 / tan); p = nearest(s.x + nx * d, s.y + ny * d); }
    const z = model ? s.z + s.h * 0.35 : o.h.thing.kind === "book" ? s.z + h / 2 : s.z; this.walkTo(p[0], p[1], this.aim(p[0], p[1], s.x, s.y, z)); this.preload(o.h.thing.room);
  }
  private walkTo(x: number, y: number, end?: { yaw: number; pitch: number }, done?: () => void) {
    this.moved(); const p = way([this.x, this.y], [x, y]); let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const a = end || { yaw: this.yaw, pitch: Math.max(-0.12, Math.min(0.1, this.pitch)) };
    if (this.still) { this.x = x; this.y = y; this.h = floorAt(x, y); this.yaw = a.yaw; this.pitch = a.pitch; this.enter(); done?.(); return; }
    if (len < 0.15) { this.turn = { t: 0, dur: 0.8, a: this.yaw, b: this.yaw + wrap(a.yaw - this.yaw), c: this.pitch, d: a.pitch }; this.go = null; done?.(); return; }
    this.turn = null; this.vyaw = this.vpitch = 0; this.go = { p, len, t: 0, dur: Math.max(1.1, Math.min(9, 0.7 + len / 6.2)), end: a, y0: this.yaw, p0: this.pitch, done };
  }
  stop() { this.go = null; this.turn = null; this.tour(false); }
  tour(on: boolean) { if (on === this.touring) return; this.touring = on; this.on.onTour(on); if (on) { const i = this.room ? ORDER.indexOf(this.room) : -1; this.tourAt = i + 1; this.nextStop(); } }
  private nextStop() { const id = ORDER[this.tourAt % ORDER.length]; this.tourAt++; this.goRoom(id, () => { this.last = performance.now(); }); this.last = Infinity; }
  setPanel(px: number) { this.shiftTo = px; }
  private moved() { if (!this.touched) { this.touched = true; this.on.onFirstMove(); } }

  /** Walking like in a game: the mouse turns the head, W A S D walk. Escape gives the mouse back. */
  lock() { this.freed = false; const el = this.r.domElement; if (this.locked || !el.requestPointerLock) return; try { const p = el.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* the browser asks for a moment between two requests */ } }
  unlock() { if (this.locked) document.exitPointerLock(); }
  /** The thumb control of the phone: x to the right, y ahead, each from -1 to 1. */
  setStick(x: number, y: number) { this.stick = { x, y }; if (x || y) { if (this.go || this.touring || this.turn) this.stop(); this.moved(); } }
  /** What stands in the middle of the view. */
  private ahead() { const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(0, 0), this.cam); const hit = ray.intersectObjects(this.things.filter((t) => t.h.thing.room === this.room).map((t) => t.mesh), false)[0]; return hit && hit.distance < 20 ? (hit.object.userData.id as string) : null; }
  private listen() {
    const el = this.r.domElement; let down: { x: number; y: number; yaw: number; pitch: number; t: number; moved: boolean; id: number } | null = null; const ray = new T.Raycaster(); const ndc = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); };
    const pick = (e: PointerEvent) => { ray.setFromCamera(ndc(e), this.cam); const hit = ray.intersectObjects(this.things.filter((t) => t.h.thing.room === this.room).map((t) => t.mesh), false)[0]; return hit && hit.distance < 30 ? hit : null; };
    const floor = (e: PointerEvent, sure: boolean): [number, number] | null => { ray.setFromCamera(ndc(e), this.cam); const d = ray.ray.direction, o = ray.ray.origin; if (d.y > -0.03) return null; const k = (o.y - this.h) / -d.y; if (k > 34) return null; const x = o.x + d.x * k, y = -(o.z + d.z * k); if (!free(x, y)) return null; if (sure) { ray.far = k - 0.15; const block = ray.intersectObjects(this.solid, false).length; ray.far = Infinity; if (block) return null; } return [x, y]; };
    const add = <K extends keyof WindowEventMap>(t: EventTarget, n: K | string, f: (e: any) => void, o?: AddEventListenerOptions) => { t.addEventListener(n, f, o); this.off.push(() => t.removeEventListener(n, f)); };
    add(document, "pointerlockchange", () => { const on = document.pointerLockElement === el; if (on === this.locked) return; this.locked = on; this.keys.clear(); down = null; this.ring.visible = false; this.aimed = null; this.on.onHover(null, 0, 0); if (!on && !this.shiftTo) this.freed = true; this.on.onLock(on); });
    const openAhead = () => { const id = this.ahead(); if (id) this.on.onPick(id); };
    add(el, "pointerdown", (e: PointerEvent) => { if (this.locked) { if (!e.button) openAhead(); return; } if (e.button || down) return; el.setPointerCapture(e.pointerId); down = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, t: performance.now(), moved: false, id: e.pointerId }; this.vyaw = this.vpitch = 0; });
    let lx = 0, ly = 0, hoverAt = 0;
    add(el, "pointermove", (e: PointerEvent) => {
      if (this.locked) { if (Math.abs(e.movementX) < 260 && Math.abs(e.movementY) < 260) { this.yaw -= e.movementX * 0.0021; this.pitch = Math.max(-1, Math.min(1.1, this.pitch - e.movementY * 0.0021)); if (this.go || this.turn || this.touring) this.stop(); } return; }
      if (down && down.id === e.pointerId) { const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.moved && Math.hypot(dx, dy) > 6) { down.moved = true; lx = e.clientX; ly = e.clientY; if (this.touring || this.turn) this.stop(); this.moved(); el.style.cursor = "grabbing"; this.on.onHover(null, 0, 0); this.ring.visible = false; } if (down.moved) { const k = ((this.cam.fov * Math.PI) / 180 / el.clientHeight) * (e.pointerType === "mouse" ? 1.15 : 1.5); this.vyaw = (e.clientX - lx) * k; this.vpitch = (e.clientY - ly) * k; this.yaw += this.vyaw; this.pitch = Math.max(-0.9, Math.min(1.05, this.pitch + this.vpitch)); if (this.go) this.go.end = { yaw: this.yaw, pitch: this.pitch }; lx = e.clientX; ly = e.clientY; } return; }
      if (e.pointerType !== "mouse" || performance.now() - hoverAt < 30 || this.go) return; hoverAt = performance.now(); const hit = pick(e); const b = el.getBoundingClientRect(); this.on.onHover(hit ? hit.object.userData.id : null, e.clientX - b.left, e.clientY - b.top); const f = hit ? null : floor(e, false); this.ring.visible = !!f; if (f) this.ring.position.copy(V(f[0], f[1], floorAt(f[0], f[1]) + 0.012)); el.style.cursor = hit ? "pointer" : f ? "pointer" : "grab";
    });
    const up = (e: PointerEvent) => { if (!down || down.id !== e.pointerId) return; const d = down; down = null; el.style.cursor = "grab"; if (d.moved || e.type === "pointercancel") return; if (this.touring) this.tour(false); const hit = pick(e); if (hit) return this.on.onPick(hit.object.userData.id); const f = floor(e, true); if (f) this.walkTo(f[0], f[1]); };
    add(el, "pointerup", up); add(el, "pointercancel", up); add(el, "pointerleave", () => { this.on.onHover(null, 0, 0); this.ring.visible = false; });
    add(el, "wheel", (e: WheelEvent) => { e.preventDefault(); if (this.go || this.shiftTo) return; const s = -Math.sign(e.deltaY) * Math.min(0.5, Math.abs(e.deltaY) * 0.006); this.slide(-Math.sin(this.yaw) * s, Math.cos(this.yaw) * s); this.moved(); }, { passive: false });
    const K = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"];
    add(window, "keydown", (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null; if (t?.closest?.("input,textarea,[contenteditable=true]") || e.metaKey || e.ctrlKey || e.altKey) return; const wasd = e.code.startsWith("Key");
      if (this.locked && e.code === "KeyE") return openAhead();
      if (!K.includes(e.code) || (this.shiftTo && !wasd)) return; e.preventDefault(); if (this.shiftTo) this.on.onWalkOn();
      this.keys.add(e.code); if (this.go || this.touring) this.stop(); this.moved(); if (wasd && !e.repeat && !this.freed) this.lock();
    });
    add(window, "keyup", (e: KeyboardEvent) => this.keys.delete(e.code)); add(window, "blur", () => { this.keys.clear(); this.stick = { x: 0, y: 0 }; });
    add(window, "keydown", (e: KeyboardEvent) => { this.fast = e.shiftKey; }); add(window, "keyup", (e: KeyboardEvent) => { this.fast = e.shiftKey; });
  }
  /** One step, sliding along walls instead of stopping at them. */
  private slide(dx: number, dy: number) { if (free(this.x + dx, this.y + dy)) { this.x += dx; this.y += dy; } else if (free(this.x + dx, this.y)) this.x += dx; else if (free(this.x, this.y + dy)) this.y += dy; }

  /** What one stands before: close, and in the middle of the view. */
  private before = 0; private nearId: string | null = null;
  private near() {
    const now = performance.now(); if (now - this.before < 160 || this.go || this.touring || this.shiftTo) return; this.before = now; let id = this.ahead();
    if (id) { const h = this.things.find((t) => t.h.thing.id === id)!.h; const d = Math.hypot(h.slot.x - this.x, h.slot.y - this.y); if (d > 1.6 + Math.max(h.w, h.h) * 1.15) id = null; }
    if (id !== this.nearId) { this.nearId = id; this.on.onNear(id); }
  }
  private step(dt: number) {
    const g = this.go;
    if (g) {
      g.t = Math.min(1, g.t + dt / g.dur); const at = (s: number): [number, number] => { let d = Math.max(0, Math.min(g.len, s)); for (let i = 1; i < g.p.length; i++) { const l = Math.hypot(g.p[i][0] - g.p[i - 1][0], g.p[i][1] - g.p[i - 1][1]); if (d <= l || i === g.p.length - 1) { const k = l ? Math.min(1, d / l) : 1; return [g.p[i - 1][0] + (g.p[i][0] - g.p[i - 1][0]) * k, g.p[i - 1][1] + (g.p[i][1] - g.p[i - 1][1]) * k]; } d -= l; } return g.p[g.p.length - 1]; };
      const s = ease(g.t) * g.len; let sx = 0, sy = 0; for (let i = -2; i <= 2; i++) { const q = at(s + i * 0.22 * Math.min(1, s / 0.5, (g.len - s) / 0.5)); sx += q[0] / 5; sy += q[1] / 5; } this.x = sx; this.y = sy;
      const [ax, ay] = at(s + 2.2); const head = Math.hypot(ax - sx, ay - sy) > 0.25 ? Math.atan2(-(ax - sx), ay - sy) : g.end.yaw; const tail = Math.max(0, Math.min(1, (g.t - 0.5) / 0.45)); const w = tail * tail * (3 - 2 * tail); const short = g.len < 3.2; const want = short ? g.end.yaw : head + wrap(g.end.yaw - head) * w; const k = 1 - Math.exp(-dt * (short ? 4 : 3.6 + w * 4)); this.yaw += wrap(want - this.yaw) * k; this.pitch += (g.end.pitch * Math.max(w, short ? 1 : 0) - this.pitch) * k;
      if (g.t >= 1) { this.go = null; this.turn = { t: 0, dur: 0.5, a: this.yaw, b: this.yaw + wrap(g.end.yaw - this.yaw), c: this.pitch, d: g.end.pitch }; g.done?.(); }
    } else {
      const f = (this.keys.has("ArrowUp") || this.keys.has("KeyW") ? 1 : 0) - (this.keys.has("ArrowDown") || this.keys.has("KeyS") ? 1 : 0), side = (this.keys.has("KeyD") ? 1 : 0) - (this.keys.has("KeyA") ? 1 : 0), t = (this.keys.has("ArrowLeft") ? 1 : 0) - (this.keys.has("ArrowRight") ? 1 : 0);
      // a step begins and ends softly; two directions at once are not faster than one
      const j = this.stick, n = Math.max(1, Math.hypot(f, side)), pace = this.fast ? 7 : 3.9; const wf = (f / n) * pace + j.y * 3.7, ws = (side / n) * pace * 0.85 + j.x * 1.5, k = 1 - Math.exp(-dt * (f || side || j.x || j.y ? 9 : 12)); this.vel.f += (wf - this.vel.f) * k; this.vel.s += (ws - this.vel.s) * k;
      if (Math.abs(this.vel.f) + Math.abs(this.vel.s) > 0.01) { const a = this.vel.f * dt, b = this.vel.s * dt; this.slide(-Math.sin(this.yaw) * a + Math.cos(this.yaw) * b, Math.cos(this.yaw) * a + Math.sin(this.yaw) * b); }
      this.yaw += t * 1.5 * dt - j.x * Math.abs(j.x) * 1.25 * dt;
      if (Math.abs(this.vyaw) > 1e-5 || Math.abs(this.vpitch) > 1e-5) { const k = Math.exp(-dt * 6); this.vyaw *= k; this.vpitch *= k; this.yaw += this.vyaw * 0.6; this.pitch = Math.max(-0.9, Math.min(1.05, this.pitch + this.vpitch * 0.6)); }
    }
    if (this.turn) { const u = this.turn; u.t = Math.min(1, u.t + dt / u.dur); const k = ease(u.t); this.yaw = u.a + (u.b - u.a) * k; this.pitch = u.c + (u.d - u.c) * k; if (u.t >= 1) this.turn = null; }
    if (this.touring && !this.go) { const w = (performance.now() - this.last) / 1000; if (w > 0 && w < 9) this.yaw += Math.sin((w / 9) * Math.PI * 2) * 0.16 * dt; if (w >= 9) this.nextStop(); }
    this.h += (floorAt(this.x, this.y) - this.h) * (1 - Math.exp(-dt * 9)); this.shift += (this.shiftTo - this.shift) * (1 - Math.exp(-dt * 7)); this.expose(dt); if (this.locked && performance.now() - this.lookedAt > 90) { this.lookedAt = performance.now(); const id = this.ahead(); if (id !== this.aimed) { this.aimed = id; this.on.onHover(id, this.el.clientWidth / 2, this.el.clientHeight / 2); } } this.near(); this.enter(); this.on.onMove(this.x, this.y, this.yaw);
  }
  /** The eye gets used to the sun and to the shade. */
  private expose(dt: number) { const want = EYES[this.room || "out"]; this.r.toneMappingExposure += (want - this.r.toneMappingExposure) * (1 - Math.exp(-dt * 2.2)); }
  private size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 0.8 ? 70 : w / h < 1.2 ? 64 : 56; this.cam.updateProjectionMatrix(); const k = Math.min(1, 900 / w); this.mirror.rt.setSize(Math.round(w * k), Math.round(h * k)); }
  private reflect() {
    const m = this.mirror; const L = this.y < -52 ? -0.87 : Math.abs(this.x) < 12.9 && Math.abs(this.y) < 12.9 ? -0.3 : 0; this.uni.uLevel.value = L; this.uni.uTime.value = this.still ? 0 : this.clock.elapsedTime; this.uni.uMirror.value = m.on ? 1 : 0; if (!m.on) return; const c = this.cam, v = m.cam; const p = c.getWorldPosition(new T.Vector3()), f = new T.Vector3(0, 0, -1).applyQuaternion(c.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion);
    v.position.set(p.x, 2 * L - p.y, p.z); v.up.set(u.x, -u.y, u.z).multiplyScalar(-1); v.up.set(-u.x, u.y, -u.z); v.lookAt(p.x + f.x, 2 * L - (p.y + f.y), p.z + f.z); v.projectionMatrix.copy(c.projectionMatrix); v.updateMatrixWorld(); v.matrixWorldInverse.copy(v.matrixWorld).invert();
    this.uni.uRefl.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // nothing below the floor may show in it
    const pl = new T.Plane(new T.Vector3(0, 1, 0), 0.002 - L).applyMatrix4(v.matrixWorldInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = v.projectionMatrix.elements, q = new T.Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1 - 0.0002; e[14] = cp.w;
    const tm = this.r.toneMapping; this.uni.uMirror.value = 0; this.r.toneMapping = T.NoToneMapping; const ring = this.ring.visible; this.ring.visible = false; this.r.setRenderTarget(m.rt); this.r.clear(); this.r.render(this.scene, v); this.r.setRenderTarget(null); this.r.toneMapping = tm; this.ring.visible = ring; this.uni.uMirror.value = 1;
  }
  private loop = () => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.loop); const raw = this.clock.getDelta(), dt = Math.min(0.12, raw); this.step(dt); const now = this.clock.elapsedTime;
    this.cam.position.copy(V(this.x, this.y, this.h + EYE)); this.cam.rotation.set(this.pitch, this.yaw, 0, "YXZ"); const w = this.el.clientWidth, h = this.el.clientHeight; if (Math.abs(this.shift) > 0.5) this.shift > 0 ? this.cam.setViewOffset(w, h, this.shift / 2, 0, w, h) : this.cam.setViewOffset(w, h, 0, -this.shift / 2, w, h); else if (this.cam.view) this.cam.clearViewOffset(); this.cam.updateMatrixWorld();
    for (const s of this.flames) { const k = s.userData.k; const f = this.still ? 1 : 0.92 + 0.09 * Math.sin(now * 7 + k) + 0.05 * Math.sin(now * 17.3 + k * 3); s.scale.set(0.1 * (2 - f), 0.15 * f, 1); }
    this.reflect(); this.r.render(this.scene, this.cam);
    // an older machine gets fewer pixels rather than a slow walk
    if (++this.frames > 40) { this.slow = this.slow * 0.95 + raw * 0.05; if (this.frames > 110 && this.slow > 0.032) { if (this.mirror.on) this.mirror.on = false; else if (this.r.getPixelRatio() > 1) { this.r.setPixelRatio(Math.max(1, this.r.getPixelRatio() - 0.5)); this.size(); } this.frames = 41; this.slow = 0.016; } }
  };
  destroy() { this.dead = true; this.unlock(); cancelAnimationFrame(this.raf); this.ro.disconnect(); this.off.forEach((f) => f()); this.scene.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose?.(); const ms = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; ms.forEach((x) => { const s = x as T.MeshStandardMaterial; s.map?.dispose(); s.lightMap?.dispose(); x.dispose(); }); }); Object.values(this.tiles).forEach((t) => t.dispose()); this.mirror.rt.dispose(); this.r.dispose(); this.r.domElement.remove(); }
}
