import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/*
  The hero's circuit board, drawn entirely in code: no models, no images.
  A graphite board with copper traces floats over a dark glossy floor.
  Each of the four large chips stands for one project on the stage below;
  hovering a chip lifts it and speeds up the light running along its traces.
*/

export interface ChipSpec {
  label: string;
  ref: string;
}

export interface BoardOptions {
  chips: ChipSpec[];
  reducedMotion: boolean;
  lowPower: boolean;
  /** One element per chip; the scene keeps each positioned over its chip. */
  chipTargets: (HTMLElement | null)[];
  fontFamily: string;
}

export interface BoardHandle {
  setPointer(nx: number, ny: number): void;
  setDrag(dx: number, dy: number): void;
  setHover(index: number | null): void;
  resize(): void;
  setActive(active: boolean): void;
  dispose(): void;
}

const COLORS = {
  ground: 0x111214,
  mask: 0x1b1f22,
  maskEdge: 0x2a2f34,
  copper: 0xb87a4b,
  copperHi: 0xffb27a,
  chip: 0x131416,
  silk: "#d9d3c7",
  led: 0xf2b84b,
  tin: 0xc9c3b8,
  gold: 0xd2a44f,
};

const BW = 6.2; // board width (x)
const BD = 3.7; // board depth (z)
const BT = 0.1; // board thickness
const TOP = BT + 0.002;

interface ChipLayout {
  x: number;
  z: number;
  s: number;
}

const CHIP_LAYOUT: ChipLayout[] = [
  { x: -1.85, z: -0.3, s: 1.0 },
  { x: 0.1, z: 0.5, s: 1.15 },
  { x: 1.8, z: -0.5, s: 0.9 },
  { x: -0.15, z: -1.0, s: 0.72 },
];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- occupancy grid, so traces do not run through parts or each other ---------- */

class Occupancy {
  private cell = 0.045;
  private cols = Math.ceil(BW / this.cell);
  private rows = Math.ceil(BD / this.cell);
  private grid = new Uint8Array(this.cols * this.rows);

  private idx(x: number, z: number) {
    const c = Math.floor((x + BW / 2) / this.cell);
    const r = Math.floor((z + BD / 2) / this.cell);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
    return r * this.cols + c;
  }

  rect(x0: number, z0: number, x1: number, z1: number) {
    for (let x = x0; x <= x1; x += this.cell / 2) {
      for (let z = z0; z <= z1; z += this.cell / 2) {
        const i = this.idx(x, z);
        if (i >= 0) this.grid[i] = 1;
      }
    }
  }

  /** How far along a→b is free, as a fraction 0..1. */
  free(ax: number, az: number, bx: number, bz: number, ignoreStart = 0) {
    const len = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(1, Math.ceil(len / (this.cell * 0.5)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (t * len < ignoreStart) continue;
      const x = ax + (bx - ax) * t;
      const z = az + (bz - az) * t;
      if (Math.abs(x) > BW / 2 - 0.14 || Math.abs(z) > BD / 2 - 0.14) return Math.max(0, (i - 1) / steps);
      const id = this.idx(x, z);
      if (id < 0 || this.grid[id]) return Math.max(0, (i - 1) / steps);
    }
    return 1;
  }

  mark(ax: number, az: number, bx: number, bz: number) {
    const len = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(1, Math.ceil(len / (this.cell * 0.5)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const id = this.idx(ax + (bx - ax) * t, az + (bz - az) * t);
      if (id >= 0) this.grid[id] = 1;
    }
  }
}

/* ---------- trace routing ---------- */

interface Trace {
  pts: THREE.Vector2[]; // x, z
  chip: number; // 0..3, or 4 for unowned
  seed: number;
}

function routeTraces(rand: () => number, occ: Occupancy): Trace[] {
  const traces: Trace[] = [];
  const sides = [
    { d: [0, -1], l: [1, 0] },
    { d: [0, 1], l: [1, 0] },
    { d: [1, 0], l: [0, 1] },
    { d: [-1, 0], l: [0, 1] },
  ];

  CHIP_LAYOUT.forEach((c, chip) => {
    const half = c.s / 2;
    const n = Math.max(5, Math.round(c.s * 8));
    const pitch = (c.s * 0.78) / (n - 1);
    const fan = pitch + 0.05;

    sides.forEach((side) => {
      const [dx, dz] = side.d;
      const [lx, lz] = side.l;
      for (let i = 0; i < n; i++) {
        if (rand() < 0.28) continue;
        const lat = (i - (n - 1) / 2) * pitch;
        const ox = c.x + dx * (half + 0.12) + lx * lat;
        const oz = c.z + dz * (half + 0.12) + lz * lat;
        const pts = [new THREE.Vector2(ox, oz)];

        const fanOff = (i - (n - 1) / 2) * (fan - pitch);
        const legs: [number, number, number][] = [
          [dx, dz, 0.08 + rand() * 0.06],
          [dx + Math.sign(fanOff) * lx, dz + Math.sign(fanOff) * lz, Math.abs(fanOff)],
          [dx, dz, 0.3 + rand() * 1.4],
        ];
        if (rand() < 0.55) {
          const turn = rand() < 0.5 ? 1 : -1;
          legs.push([dx + turn * lx, dz + turn * lz, 0.15 + rand() * 0.45]);
          legs.push([dx, dz, 0.4 + rand() * 2.4]);
        } else {
          legs.push([dx, dz, 4]);
        }

        let cx = ox;
        let cz = oz;
        let first = true;
        for (const [ldx, ldz, len] of legs) {
          if (len <= 0.001) continue;
          const norm = Math.hypot(ldx, ldz);
          const nx = cx + (ldx / norm) * len;
          const nz = cz + (ldz / norm) * len;
          const f = occ.free(cx, cz, nx, nz, first ? 0.06 : 0.02);
          first = false;
          const ex = cx + (nx - cx) * f;
          const ez = cz + (nz - cz) * f;
          if (Math.hypot(ex - cx, ez - cz) > 0.02) {
            pts.push(new THREE.Vector2(ex, ez));
            cx = ex;
            cz = ez;
          }
          if (f < 1) break;
        }

        let total = 0;
        for (let k = 1; k < pts.length; k++) total += pts[k].distanceTo(pts[k - 1]);
        if (total < 0.22) continue;
        for (let k = 1; k < pts.length; k++) occ.mark(pts[k - 1].x, pts[k - 1].y, pts[k].x, pts[k].y);
        traces.push({ pts, chip, seed: rand() });
      }
    });
  });

  return traces;
}

function traceGeometry(traces: Trace[], width: number) {
  const pos: number[] = [];
  const dist: number[] = [];
  const chip: number[] = [];
  const seed: number[] = [];
  const hw = width / 2;

  const push = (x: number, z: number, d: number, c: number, s: number) => {
    pos.push(x, 0, z);
    dist.push(d);
    chip.push(c);
    seed.push(s);
  };

  for (const t of traces) {
    let d = 0;
    for (let k = 1; k < t.pts.length; k++) {
      const a = t.pts[k - 1];
      const b = t.pts[k];
      const len = a.distanceTo(b);
      const nx = -(b.y - a.y) / len;
      const nz = (b.x - a.x) / len;
      const d0 = d;
      const d1 = d + len;
      push(a.x + nx * hw, a.y + nz * hw, d0, t.chip, t.seed);
      push(a.x - nx * hw, a.y - nz * hw, d0, t.chip, t.seed);
      push(b.x + nx * hw, b.y + nz * hw, d1, t.chip, t.seed);
      push(a.x - nx * hw, a.y - nz * hw, d0, t.chip, t.seed);
      push(b.x - nx * hw, b.y - nz * hw, d1, t.chip, t.seed);
      push(b.x + nx * hw, b.y + nz * hw, d1, t.chip, t.seed);
      // round the joint so 45° bends read as one continuous trace
      const seg = 8;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        push(b.x, b.y, d1, t.chip, t.seed);
        push(b.x + Math.cos(a1) * hw, b.y + Math.sin(a1) * hw, d1, t.chip, t.seed);
        push(b.x + Math.cos(a0) * hw, b.y + Math.sin(a0) * hw, d1, t.chip, t.seed);
      }
      d = d1;
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aDist", new THREE.Float32BufferAttribute(dist, 1));
  g.setAttribute("aChip", new THREE.Float32BufferAttribute(chip, 1));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.computeVertexNormals();
  // every vertex lies in the board plane, so the normal is straight up
  const normals = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
  return g;
}

const pulseVertex = /* glsl */ `
  attribute float aDist;
  attribute float aChip;
  attribute float aSeed;
  varying float vDist;
  varying float vChip;
  varying float vSeed;
  void main() {
    vDist = aDist;
    vChip = aChip;
    vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const pulseFragment = /* glsl */ `
  uniform float uTime;
  uniform vec4 uLevel;
  uniform vec3 uColor;
  varying float vDist;
  varying float vChip;
  varying float vSeed;
  void main() {
    float level = vChip < 0.5 ? uLevel.x : vChip < 1.5 ? uLevel.y : vChip < 2.5 ? uLevel.z : vChip < 3.5 ? uLevel.w : 0.0;
    float speed = 0.55 + level * 1.1;
    float period = 2.6 - level * 0.9;
    float x = fract((vDist - uTime * speed) / period + vSeed);
    float head = pow(x, 14.0);
    float a = head * (0.55 + level * 1.4) + level * 0.16;
    gl_FragColor = vec4(uColor * a, a);
    #include <colorspace_fragment>
  }
`;

/* ---------- canvas textures ---------- */

function silkscreenTexture(fontFamily: string, maxAniso: number) {
  const W = 2048;
  const H = Math.round((W * BD) / BW);
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  const sx = W / BW;
  const toX = (x: number) => (x + BW / 2) * sx;
  const toY = (z: number) => (z + BD / 2) * sx;

  g.fillStyle = "#1b1f22";
  g.fillRect(0, 0, W, H);

  // faint fibre texture in the mask
  const r = rng(7);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${0.008 + r() * 0.012})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 2, 1);
  }

  g.strokeStyle = COLORS.silk;
  g.fillStyle = COLORS.silk;
  g.globalAlpha = 0.55;
  g.lineWidth = 3;

  // chip courtyards and reference designators
  CHIP_LAYOUT.forEach((c, i) => {
    const h = c.s / 2 + 0.2;
    g.strokeRect(toX(c.x - h), toY(c.z - h), (h * 2) * sx, (h * 2) * sx);
    g.beginPath();
    g.arc(toX(c.x - h + 0.08), toY(c.z - h + 0.08), 7, 0, Math.PI * 2);
    g.fill();
    g.font = `500 ${Math.round(sx * 0.11)}px ${fontFamily}`;
    g.fillText(`U${i + 1}`, toX(c.x - h), toY(c.z - h - 0.06));
  });

  g.font = `500 ${Math.round(sx * 0.1)}px ${fontFamily}`;
  g.fillText("RG-01  REV 2026", toX(-BW / 2 + 0.32), toY(BD / 2 - 0.26));
  g.textAlign = "right";
  g.fillText("REIN GAVINO · PH", toX(BW / 2 - 0.32), toY(BD / 2 - 0.26));
  g.textAlign = "left";
  g.font = `400 ${Math.round(sx * 0.075)}px ${fontFamily}`;
  g.fillText("J1", toX(-1.62), toY(-BD / 2 + 0.36));
  g.fillText("Y1", toX(1.0), toY(0.72));
  g.fillText("C1  C2", toX(2.0), toY(0.42));

  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.repeat.set(1 / BW, 1 / BD);
  tex.offset.set(0.5, 0.5);
  return tex;
}

function chipLabelTexture(label: string, fontFamily: string, maxAniso: number) {
  const S = 512;
  const cv = document.createElement("canvas");
  cv.width = S;
  cv.height = S;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#151618";
  g.fillRect(0, 0, S, S);
  const r = rng(label.length * 31);
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = `rgba(255,255,255,${0.01 + r() * 0.015})`;
    g.fillRect(r() * S, r() * S, 1, 1);
  }
  g.fillStyle = "rgba(217,211,199,0.85)";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const size = label.length > 4 ? 88 : 110;
  g.font = `500 ${size}px ${fontFamily}`;
  g.fillText(label, S / 2, S / 2 - 18);
  g.fillStyle = "rgba(217,211,199,0.45)";
  g.font = `400 34px ${fontFamily}`;
  g.fillText("RG · 2026", S / 2, S / 2 + 70);
  g.beginPath();
  g.arc(64, 64, 18, 0, Math.PI * 2);
  g.fillStyle = "rgba(0,0,0,0.55)";
  g.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/* ---------- the scene ---------- */

export function createBoardScene(canvas: HTMLCanvasElement, opts: BoardOptions): BoardHandle {
  const { reducedMotion, lowPower } = opts;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: lowPower ? "low-power" : "high-performance",
  });
  renderer.setClearColor(COLORS.ground, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const maxDpr = lowPower ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.ground, 10, 22);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const camDir = new THREE.Vector3(0, 0.62, 0.79).normalize();
  const lookAtWide = new THREE.Vector3(0.15, -0.75, 0.2);
  const lookAtTall = new THREE.Vector3(0, -0.2, 0);
  const lookAt = new THREE.Vector3();

  const key = new THREE.DirectionalLight(0xffe0c2, 1.7);
  key.position.set(3, 6, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb4c8, 0.9);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const disposables: { dispose(): void }[] = [envTex, pmrem];
  const track = <T extends { dispose(): void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  /* floor */
  const FLOOR_Y = -0.95;
  let reflector: Reflector | null = null;
  if (!lowPower) {
    reflector = new Reflector(track(new THREE.PlaneGeometry(40, 40)), {
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x8a8a8a,
      clipBias: 0.003,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = FLOOR_Y;
    scene.add(reflector);
  }

  const floorMat = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uGround: { value: new THREE.Color(COLORS.ground) },
        uWarm: { value: new THREE.Color(0x5a3620) },
        uBase: { value: lowPower ? 1.0 : 0.74 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vP;
        void main() {
          vP = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uGround;
        uniform vec3 uWarm;
        uniform float uBase;
        varying vec2 vP;
        void main() {
          float d = length(vP * vec2(1.0, 1.35));
          float pool = 1.0 - smoothstep(0.0, 5.5, d);
          vec3 col = mix(uGround, uWarm, pool * 0.55);
          float shadow = 1.0 - smoothstep(1.4, 3.6, length(vP / vec2(1.55, 1.0))); // taste-skill-ignore
          col *= 1.0 - shadow * 0.55; // taste-skill-ignore
          float a = mix(uBase, 1.0, smoothstep(2.0, 9.0, d));
          gl_FragColor = vec4(col, a);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(40, 40)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y + 0.001;
  scene.add(floor);

  /* rig: everything that floats and tilts */
  const rig = new THREE.Group();
  scene.add(rig);
  const board = new THREE.Group();
  rig.add(board);
  board.position.y = -BT / 2;

  // board slab with rounded corners
  const shape = new THREE.Shape();
  const rc = 0.18;
  shape.moveTo(-BW / 2 + rc, -BD / 2);
  shape.lineTo(BW / 2 - rc, -BD / 2);
  shape.quadraticCurveTo(BW / 2, -BD / 2, BW / 2, -BD / 2 + rc);
  shape.lineTo(BW / 2, BD / 2 - rc);
  shape.quadraticCurveTo(BW / 2, BD / 2, BW / 2 - rc, BD / 2);
  shape.lineTo(-BW / 2 + rc, BD / 2);
  shape.quadraticCurveTo(-BW / 2, BD / 2, -BW / 2, BD / 2 - rc);
  shape.lineTo(-BW / 2, -BD / 2 + rc);
  shape.quadraticCurveTo(-BW / 2, -BD / 2, -BW / 2 + rc, -BD / 2);
  // mounting holes
  const holes: [number, number][] = [
    [-BW / 2 + 0.32, -BD / 2 + 0.32],
    [BW / 2 - 0.32, -BD / 2 + 0.32],
    [-BW / 2 + 0.32, BD / 2 - 0.32],
    [BW / 2 - 0.32, BD / 2 - 0.32],
  ];
  for (const [hx, hz] of holes) {
    const h = new THREE.Path();
    h.absarc(hx, -hz, 0.075, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const slabGeo = track(
    new THREE.ExtrudeGeometry(shape, { depth: BT, bevelEnabled: false, curveSegments: 10 })
  );
  slabGeo.rotateX(-Math.PI / 2);

  const silk = track(silkscreenTexture(opts.fontFamily, maxAniso));
  const maskMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: silk,
      roughness: 0.46,
      metalness: 0.0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.32,
    })
  );
  const edgeMat = track(
    new THREE.MeshStandardMaterial({ color: COLORS.maskEdge, roughness: 0.7, metalness: 0.05 })
  );
  const slab = new THREE.Mesh(slabGeo, [maskMat, edgeMat]);
  board.add(slab);

  const copperMat = track(
    new THREE.MeshStandardMaterial({ color: COLORS.copper, roughness: 0.3, metalness: 1 })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.25, metalness: 1 })
  );
  const tinMat = track(new THREE.MeshStandardMaterial({ color: COLORS.tin, roughness: 0.35, metalness: 1 }));
  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.9 }));

  // hole rings
  const ringGeo = track(new THREE.RingGeometry(0.075, 0.15, 28));
  ringGeo.rotateX(-Math.PI / 2);
  for (const [hx, hz] of holes) {
    const ring = new THREE.Mesh(ringGeo, copperMat);
    ring.position.set(hx, TOP, hz);
    board.add(ring);
  }

  // occupancy: keep traces off parts
  const occ = new Occupancy();
  CHIP_LAYOUT.forEach((c) => {
    const h = c.s / 2 + 0.1;
    occ.rect(c.x - h, c.z - h, c.x + h, c.z + h);
  });
  for (const [hx, hz] of holes) occ.rect(hx - 0.22, hz - 0.22, hx + 0.22, hz + 0.22);
  occ.rect(-1.62, -BD / 2 + 0.1, 1.62, -BD / 2 + 0.34); // header J1
  occ.rect(-1.25, BD / 2 - 0.42, 1.25, BD / 2); // gold fingers
  occ.rect(0.85, 0.62, 1.35, 0.98); // crystal Y1
  occ.rect(1.92, 0.5, 2.62, 1.05); // caps C1 C2
  occ.rect(-BW / 2, BD / 2 - 0.4, -BW / 2 + 1.7, BD / 2); // silkscreen text
  occ.rect(BW / 2 - 1.75, BD / 2 - 0.4, BW / 2, BD / 2);

  // traces
  const traces = routeTraces(rng(2026), occ);
  const tGeo = track(traceGeometry(traces, 0.034));
  const traceMesh = new THREE.Mesh(tGeo, copperMat);
  traceMesh.position.y = TOP;
  board.add(traceMesh);

  const pulseMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: new THREE.Vector4(0, 0, 0, 0) },
        uColor: { value: new THREE.Color(COLORS.copperHi) },
      },
      vertexShader: pulseVertex,
      fragmentShader: pulseFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const pulseMesh = new THREE.Mesh(tGeo, pulseMat);
  pulseMesh.position.y = TOP + 0.002;
  board.add(pulseMesh);

  // vias at the ends of traces
  const viaGeo = track(new THREE.RingGeometry(0.012, 0.034, 14));
  viaGeo.rotateX(-Math.PI / 2);
  const vias = new THREE.InstancedMesh(viaGeo, copperMat, traces.length);
  const m4 = new THREE.Matrix4();
  traces.forEach((t, i) => {
    const e = t.pts[t.pts.length - 1];
    m4.makeTranslation(e.x, TOP + 0.001, e.y);
    vias.setMatrixAt(i, m4);
  });
  board.add(vias);

  // header J1: plastic strip and pins
  const strip = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.09, 0.14)), darkMat);
  strip.position.set(0, TOP + 0.045, -BD / 2 + 0.22);
  board.add(strip);
  const pinGeo = track(new THREE.BoxGeometry(0.025, 0.22, 0.025));
  const headerPins = new THREE.InstancedMesh(pinGeo, goldMat, 24);
  for (let i = 0; i < 24; i++) {
    m4.makeTranslation(-1.5 + i * (3 / 23), TOP + 0.11, -BD / 2 + 0.22);
    headerPins.setMatrixAt(i, m4);
  }
  board.add(headerPins);

  // gold edge fingers
  const fingerGeo = track(new THREE.BoxGeometry(0.07, 0.004, 0.3));
  const fingers = new THREE.InstancedMesh(fingerGeo, goldMat, 20);
  for (let i = 0; i < 20; i++) {
    m4.makeTranslation(-1.1 + i * (2.2 / 19), TOP, BD / 2 - 0.18);
    fingers.setMatrixAt(i, m4);
  }
  board.add(fingers);

  // crystal Y1
  const xtal = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.1, 0.24, 6, 16)), tinMat);
  xtal.rotation.z = Math.PI / 2;
  xtal.scale.set(1, 1, 0.6);
  xtal.position.set(1.1, TOP + 0.07, 0.8);
  board.add(xtal);

  // electrolytic caps C1 C2
  const capGeo = track(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 28));
  const capMat = track(new THREE.MeshStandardMaterial({ color: 0x2c3540, roughness: 0.35, metalness: 0.6 }));
  [2.08, 2.45].forEach((x) => {
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(x, TOP + 0.17, 0.78);
    board.add(cap);
  });

  // small passives scattered along the traces' free spots
  const pr = rng(99);
  const resBody = track(new THREE.BoxGeometry(0.11, 0.04, 0.06));
  const resMat = track(new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.6 }));
  const passives: THREE.Vector2[] = [];
  for (let tries = 0; tries < 400 && passives.length < 26; tries++) {
    const x = (pr() - 0.5) * (BW - 0.8);
    const z = (pr() - 0.5) * (BD - 0.9);
    if (occ.free(x - 0.08, z, x + 0.08, z) < 1) continue;
    if (occ.free(x, z - 0.05, x, z + 0.05) < 1) continue;
    occ.rect(x - 0.08, z - 0.05, x + 0.08, z + 0.05);
    passives.push(new THREE.Vector2(x, z));
  }
  const res = new THREE.InstancedMesh(resBody, resMat, passives.length);
  const caps = new THREE.InstancedMesh(track(new THREE.BoxGeometry(0.03, 0.045, 0.065)), tinMat, passives.length * 2);
  passives.forEach((p, i) => {
    const rot = pr() < 0.5 ? 0 : Math.PI / 2;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    m4.compose(new THREE.Vector3(p.x, TOP + 0.02, p.y), q, new THREE.Vector3(1, 1, 1));
    res.setMatrixAt(i, m4);
    const off = new THREE.Vector3(0.06, 0, 0).applyQuaternion(q);
    m4.compose(new THREE.Vector3(p.x + off.x, TOP + 0.022, p.y + off.z), q, new THREE.Vector3(1, 1, 1));
    caps.setMatrixAt(i * 2, m4);
    m4.compose(new THREE.Vector3(p.x - off.x, TOP + 0.022, p.y - off.z), q, new THREE.Vector3(1, 1, 1));
    caps.setMatrixAt(i * 2 + 1, m4);
  });
  board.add(res, caps);

  /* chips */
  interface ChipObj {
    group: THREE.Group;
    lift: number;
    led: THREE.MeshStandardMaterial;
    labelMat: THREE.MeshStandardMaterial;
    corners: THREE.Vector3[];
  }
  const chipBodyMat = track(
    new THREE.MeshPhysicalMaterial({ color: COLORS.chip, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 })
  );
  const legGeo = track(new THREE.BoxGeometry(0.03, 0.025, 0.12));
  const ledGeo = track(new THREE.BoxGeometry(0.09, 0.05, 0.06));

  const chips: ChipObj[] = CHIP_LAYOUT.map((c, i) => {
    const spec = opts.chips[i];
    const group = new THREE.Group();
    group.position.set(c.x, TOP, c.z);
    board.add(group);

    const H = 0.11;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(c.s, H, c.s)), chipBodyMat);
    body.position.y = H / 2 + 0.02;
    group.add(body);

    const labelMat = track(
      new THREE.MeshStandardMaterial({
        map: track(chipLabelTexture(spec?.label ?? "", opts.fontFamily, maxAniso)),
        roughness: 0.6,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0,
      })
    );
    labelMat.emissiveMap = labelMat.map;
    const top = new THREE.Mesh(track(new THREE.PlaneGeometry(c.s * 0.96, c.s * 0.96)), labelMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = H + 0.021;
    group.add(top);

    // gull-wing legs on all four sides
    const n = Math.max(5, Math.round(c.s * 8));
    const pitch = (c.s * 0.78) / (n - 1);
    const legs = new THREE.InstancedMesh(legGeo, tinMat, n * 4);
    let k = 0;
    for (let s = 0; s < 4; s++) {
      for (let j = 0; j < n; j++) {
        const lat = (j - (n - 1) / 2) * pitch;
        const out = c.s / 2 + 0.05;
        const pos =
          s === 0 ? [lat, -out] : s === 1 ? [lat, out] : s === 2 ? [out, lat] : [-out, lat];
        const rot = s < 2 ? 0 : Math.PI / 2;
        m4.compose(
          new THREE.Vector3(pos[0], 0.025, pos[1]),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot),
          new THREE.Vector3(1, 1, 1)
        );
        legs.setMatrixAt(k++, m4);
      }
    }
    group.add(legs);

    const led = track(
      new THREE.MeshStandardMaterial({
        color: 0x3a2a10,
        emissive: new THREE.Color(COLORS.led),
        emissiveIntensity: 0.05,
        roughness: 0.3,
      })
    );
    const ledMesh = new THREE.Mesh(ledGeo, led);
    ledMesh.position.set(c.s / 2 + 0.2, 0.025, -c.s / 2 - 0.05);
    group.add(ledMesh);

    const h = c.s / 2;
    const corners = [
      new THREE.Vector3(-h, H, -h),
      new THREE.Vector3(h, H, -h),
      new THREE.Vector3(-h, H, h),
      new THREE.Vector3(h, H, h),
      new THREE.Vector3(-h, 0, h),
      new THREE.Vector3(h, 0, h),
    ];
    return { group, lift: 0, led, labelMat, corners };
  });

  // power LED, the one light that blinks
  const powerLed = track(
    new THREE.MeshStandardMaterial({ color: 0x3a2a10, emissive: new THREE.Color(COLORS.led), emissiveIntensity: 1.2 })
  );
  const pwr = new THREE.Mesh(ledGeo, powerLed);
  pwr.position.set(-BW / 2 + 0.75, TOP + 0.025, -BD / 2 + 0.6);
  board.add(pwr);

  /* state */
  let width = 1;
  let height = 1;
  let hover: number | null = null;
  const pointer = new THREE.Vector2();
  const drag = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  const levels = new THREE.Vector4();
  let active = true;
  let raf = 0;
  const timer = new THREE.Timer();
  let time = reducedMotion ? 3.2 : 0;

  function placeCamera() {
    const aspect = width / height;
    camera.aspect = aspect;
    const portrait = aspect < 0.9;
    camera.fov = portrait ? 38 : 30;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    // the board takes about 52% of the width on desktop, nearly all of it on phones
    const share = portrait ? 0.84 : aspect < 1.3 ? 0.66 : 0.47;
    lookAt.copy(portrait ? lookAtTall : lookAtWide);
    const byWidth = BW / 2 / (Math.tan(hfov / 2) * share);
    const byHeight = (BD * 0.9) / 2 / (Math.tan(vfov / 2) * 0.62);
    const dist = THREE.MathUtils.clamp(Math.max(byWidth, byHeight), 6.5, 22);
    camera.position.copy(camDir).multiplyScalar(dist).add(lookAt);
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    if (reflector) {
      const pr = renderer.getPixelRatio();
      reflector.getRenderTarget().setSize(Math.round(width * pr * 0.6), Math.round(height * pr * 0.6));
    }
    placeCamera();
    if (reducedMotion || !active) frame(0);
  }

  const v = new THREE.Vector3();
  function placeTargets() {
    opts.chipTargets.forEach((el, i) => {
      const chip = chips[i];
      if (!el || !chip) return;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const c of chip.corners) {
        v.copy(c);
        chip.group.localToWorld(v);
        v.project(camera);
        const x = (v.x * 0.5 + 0.5) * width;
        const y = (-v.y * 0.5 + 0.5) * height;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      el.style.transform = `translate(${minX.toFixed(1)}px, ${minY.toFixed(1)}px)`;
      el.style.width = `${(maxX - minX).toFixed(1)}px`;
      el.style.height = `${(maxY - minY).toFixed(1)}px`;
    });
  }

  function frame(dt: number) {
    const ease = reducedMotion ? 1 : 1 - Math.pow(0.001, dt);
    if (!reducedMotion) time += dt;

    // tilt toward the pointer (or the drag on touch screens)
    const tx = THREE.MathUtils.clamp(pointer.x + drag.x, -1.4, 1.4);
    const ty = THREE.MathUtils.clamp(pointer.y + drag.y, -1.4, 1.4);
    tilt.x += (tx - tilt.x) * Math.min(1, ease * 2.2);
    tilt.y += (ty - tilt.y) * Math.min(1, ease * 2.2);
    rig.rotation.set(0.1 + tilt.y * 0.16, -0.16 + tilt.x * 0.22, -tilt.x * 0.06, "YXZ");
    rig.position.y = reducedMotion ? 0 : Math.sin(time * 0.8) * 0.06;

    chips.forEach((c, i) => {
      const target = hover === i ? 1 : 0;
      c.lift += (target - c.lift) * Math.min(1, ease * 3);
      c.group.position.y = TOP + c.lift * 0.09;
      c.labelMat.emissiveIntensity = c.lift * 0.35;
      c.led.emissiveIntensity = 0.05 + c.lift * 2.4;
      levels.setComponent(i, c.lift);
    });
    pulseMat.uniforms.uLevel.value.copy(levels);
    pulseMat.uniforms.uTime.value = time;
    powerLed.emissiveIntensity = reducedMotion ? 1.2 : 0.5 + (Math.sin(time * 2.1) > 0.7 ? 1.4 : 0.6);

    renderer.render(scene, camera);
    placeTargets();
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    timer.update();
    frame(Math.min(timer.getDelta(), 0.05));
  }

  function start() {
    if (reducedMotion || raf) return;
    timer.update();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  frame(0);
  start();

  return {
    setPointer(nx, ny) {
      pointer.set(nx, ny);
    },
    setDrag(dx, dy) {
      drag.set(dx, dy);
    },
    setHover(index) {
      hover = index;
      if (reducedMotion) frame(0);
    },
    resize,
    setActive(on) {
      active = on;
      if (on) start();
      else stop();
    },
    dispose() {
      stop();
      reflector?.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
    },
  };
}
