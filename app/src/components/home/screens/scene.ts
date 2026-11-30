import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/*
  The hero: four real project screens floating in a studio over a glossy
  floor. On wide screens they stand in a shallow arc facing the visitor; on
  phones they fan out like a hand of cards. The camera drifts with the
  pointer, a hovered screen slides forward with a sheen across its glass,
  and the others dim so it reads as chosen.
*/

export interface ScreenSpec {
  /** Image URL to use as the screen's texture. */
  src: string;
  /** width / height of the screenshot. */
  aspect: number;
}

export interface SceneColors {
  ground: string;
  warm: string;
  light: boolean;
}

export interface ScreensOptions {
  screens: ScreenSpec[];
  colors: SceneColors;
  reducedMotion: boolean;
  lowPower: boolean;
  /** One element per screen; kept positioned over its screen every frame. */
  targets: (HTMLElement | null)[];
}

export interface ScreensHandle {
  setPointer(nx: number, ny: number): void;
  setDrag(dx: number): void;
  setHover(index: number | null): void;
  /** Which screen is under a point in canvas CSS pixels, nearest first; null if none. */
  pick(x: number, y: number): number | null;
  setColors(c: SceneColors): void;
  resize(): void;
  setActive(active: boolean): void;
  dispose(): void;
}

const FLOOR_Y = 0;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** ShapeGeometry with UVs stretched 0..1 over its bounds, so a texture fills it. */
function screenGeometry(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 12);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
  return g;
}

interface Pose {
  x: number;
  y: number;
  z: number;
  ry: number;
  rz: number;
}

function layout(n: number, portrait: boolean, width: number, heights: number[]): Pose[] {
  const poses: Pose[] = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const lift = Math.max(0, heights[i] / 2 + 0.4 - 1.1);
    if (portrait) {
      poses.push({
        x: k * width * 0.27,
        y: 1.05 - Math.abs(k) * 0.07 + lift,
        z: -Math.abs(k) * 0.3,
        ry: -k * 0.2,
        rz: -k * 0.035,
      });
    } else {
      const R = 7.5;
      const Zc = 6.6;
      const th = k * 0.335;
      poses.push({ x: R * Math.sin(th), y: 1.1 + lift, z: Zc - R * Math.cos(th), ry: -th, rz: 0 });
    }
  }
  return poses;
}

const sheenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const sheenFragment = /* glsl */ `
  uniform float uProgress;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = (vUv.x + vUv.y * 0.55) / 1.55;
    float band = 1.0 - smoothstep(0.0, 0.09, abs(d - uProgress));
    float edge = smoothstep(0.0, 0.03, vUv.y) * smoothstep(1.0, 0.97, vUv.y);
    float a = band * uStrength * edge;
    gl_FragColor = vec4(vec3(1.0) * a, a);
    #include <colorspace_fragment>
  }
`;

export async function createScreensScene(canvas: HTMLCanvasElement, opts: ScreensOptions): Promise<ScreensHandle> {
  const { reducedMotion, lowPower } = opts;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: lowPower ? "low-power" : "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0x000000, 11, 26);
  scene.fog = fog;

  const pmrem = track(new THREE.PMREMGenerator(renderer));
  scene.environment = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
  scene.environmentIntensity = 0.6;

  const key = new THREE.DirectionalLight(0xfff1e2, 1.4);
  key.position.set(4, 7, 6);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const camDir = new THREE.Vector3(0, 0.17, 1).normalize();
  const target = new THREE.Vector3();
  const baseCam = new THREE.Vector3();

  /* floor: a mirror under a tinted, fading overlay */
  let reflector: Reflector | null = null;
  if (!lowPower) {
    reflector = new Reflector(track(new THREE.PlaneGeometry(60, 60)), {
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x8c8c8c,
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
        uGround: { value: new THREE.Color() },
        uWarm: { value: new THREE.Color() },
        uBase: { value: 0.7 },
        uShadow: { value: 0.5 },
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
        uniform float uShadow;
        varying vec2 vP;
        void main() {
          float d = length(vP * vec2(0.7, 1.4));
          float pool = 1.0 - smoothstep(0.0, 6.0, d);
          vec3 col = mix(uGround, uWarm, pool * 0.45);
          float under = 1.0 - smoothstep(0.6, 2.6, length((vP - vec2(0.0, 0.35)) / vec2(4.6, 1.0))); // taste-skill-ignore: contact shade under the screens
          col *= 1.0 - under * uShadow;
          float a = mix(uBase, 1.0, smoothstep(2.5, 11.0, d));
          // fade the mirror out toward the viewer so it stays under the screens, not behind the headline
          a = mix(a, 1.0, smoothstep(-0.2, -2.6, vP.y) * 0.9);
          gl_FragColor = vec4(col, a);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(60, 60)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y + 0.002;
  scene.add(floor);

  /* screens */
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(
    opts.screens.map(async (s) => {
      const t = await loader.loadAsync(s.src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return track(t);
    })
  );

  const rig = new THREE.Group();
  scene.add(rig);

  const bezelMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x16181b,
      metalness: 0.55,
      roughness: 0.32,
      clearcoat: 0.8,
      clearcoatRoughness: 0.25,
    })
  );

  interface Panel {
    group: THREE.Group;
    screen: THREE.Mesh;
    screenMat: THREE.MeshBasicMaterial;
    sheen: THREE.ShaderMaterial;
    lift: number;
    dim: number;
    sheenT: number;
    w: number;
    h: number;
    corners: THREE.Vector3[];
  }

  const W = 2.15;
  const panels: Panel[] = opts.screens.map((s, i) => {
    const w = W;
    const h = W / s.aspect;
    const r = 0.05;
    const b = 0.045; // bezel
    const depth = 0.05;
    const group = new THREE.Group();
    rig.add(group);

    const bezel = new THREE.Mesh(
      track(
        new THREE.ExtrudeGeometry(roundedRect(w + b * 2, h + b * 2, r + b), {
          depth,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.012,
          bevelSegments: 3,
          curveSegments: 10,
        })
      ),
      bezelMat
    );
    bezel.position.z = -depth;
    group.add(bezel);

    const screenMat = track(new THREE.MeshBasicMaterial({ map: textures[i], toneMapped: false }));
    const screen = new THREE.Mesh(track(screenGeometry(w, h, r)), screenMat);
    screen.position.z = 0.0135;
    group.add(screen);

    const sheen = track(
      new THREE.ShaderMaterial({
        uniforms: { uProgress: { value: -1 }, uStrength: { value: 0 } },
        vertexShader: sheenVertex,
        fragmentShader: sheenFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const glass = new THREE.Mesh(screen.geometry, sheen);
    glass.position.z = 0.016;
    group.add(glass);

    const corners = [
      new THREE.Vector3(-w / 2, -h / 2, 0.02),
      new THREE.Vector3(w / 2, -h / 2, 0.02),
      new THREE.Vector3(-w / 2, h / 2, 0.02),
      new THREE.Vector3(w / 2, h / 2, 0.02),
    ];
    return { group, screen, screenMat, sheen, lift: 0, dim: 1, sheenT: 0, w, h, corners };
  });

  /* state */
  let width = 1;
  let height = 1;
  let portrait = false;
  let poses: Pose[] = [];
  let hover: number | null = null;
  const pointer = new THREE.Vector2();
  const look = new THREE.Vector2();
  let drag = 0;
  let spin = 0;
  let active = true;
  let raf = 0;
  const timer = new THREE.Timer();
  let time = 0;

  function setColors(c: SceneColors) {
    const ground = new THREE.Color(c.ground);
    renderer.setClearColor(ground, 1);
    fog.color.copy(ground);
    floorMat.uniforms.uGround.value.set(c.ground);
    floorMat.uniforms.uWarm.value.set(c.warm);
    floorMat.uniforms.uBase.value = lowPower ? 1 : c.light ? 0.82 : 0.76;
    floorMat.uniforms.uShadow.value = c.light ? 0.16 : 0.5;
    if (reflector) (reflector.material as THREE.ShaderMaterial).uniforms.color.value.set(c.light ? 0xb8b8b8 : 0x8c8c8c);
    bezelMat.color.set(c.light ? 0x23262a : 0x16181b);
    if (reducedMotion || !active) frame(0);
  }

  function placeCamera() {
    const aspect = width / height;
    portrait = aspect < 0.95 || width < 640;
    poses = layout(panels.length, portrait, W, panels.map((p) => p.h));
    camera.aspect = aspect;
    camera.fov = portrait ? 34 : 28;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const span = portrait
      ? W * 0.27 * (panels.length - 1) + W * 1.25
      : 2 * 7.5 * Math.sin(0.335 * ((panels.length - 1) / 2)) + W * 1.1;
    const share = portrait ? 0.92 : aspect < 1.35 ? 0.92 : 0.9;
    const byWidth = span / 2 / (Math.tan(hfov / 2) * share);
    // the band also has to hold the screens' height plus room for the labels under them
    const tallest = Math.max(...panels.map((p) => p.h)) * 1.08;
    // a single object (the About portrait) is the whole scene, so it may fill more of the band
    const heightShare = panels.length === 1 ? (portrait ? 0.74 : 0.84) : portrait ? 0.62 : 0.7;
    const byHeight = tallest / 2 / (Math.tan(vfov / 2) * heightShare);
    const dist = THREE.MathUtils.clamp(Math.max(byWidth, byHeight), 5, 30);
    // aim a little below the screens so they sit high in the band and the labels fit underneath
    const centre = Math.max(...poses.map((p) => p.y));
    target.set(0, centre - (portrait ? 0.08 : 0.18), portrait ? -0.1 : -0.4);
    baseCam.copy(camDir).multiplyScalar(dist).add(target);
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
  const ray = new THREE.Raycaster();
  function placeTargets() {
    opts.targets.forEach((el, i) => {
      const p = panels[i];
      if (!el || !p) return;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let depth = 0;
      for (const c of p.corners) {
        v.copy(c);
        p.group.localToWorld(v);
        v.project(camera);
        const x = (v.x * 0.5 + 0.5) * width;
        const y = (-v.y * 0.5 + 0.5) * height;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        depth += v.z;
      }
      el.style.transform = `translate(${minX.toFixed(1)}px, ${minY.toFixed(1)}px)`;
      el.style.width = `${(maxX - minX).toFixed(1)}px`;
      el.style.height = `${(maxY - minY).toFixed(1)}px`;
      // nearer screens sit on top, so overlapping cards on phones pick the one in front
      el.style.zIndex = String(Math.round((1 - depth / 4) * 1000));
    });
  }

  function frame(dt: number) {
    if (!poses.length) return;
    const k = reducedMotion ? 1 : 1 - Math.pow(0.002, dt);
    if (!reducedMotion) time += dt;

    // the camera drifts toward the pointer; on touch, a drag swings the arc
    look.x += (pointer.x - look.x) * Math.min(1, k * 1.6);
    look.y += (pointer.y - look.y) * Math.min(1, k * 1.6);
    spin += (drag - spin) * Math.min(1, k * 2);
    camera.position.set(baseCam.x + look.x * 0.55, baseCam.y - look.y * 0.3, baseCam.z);
    camera.lookAt(target.x + look.x * 0.15, target.y - look.y * 0.08, target.z);
    rig.rotation.y = spin * 0.35;

    panels.forEach((p, i) => {
      const pose = poses[i];
      const on = hover === i ? 1 : 0;
      p.lift += (on - p.lift) * Math.min(1, k * 2.4);
      const dimTarget = hover === null || hover === i ? 1 : 0.5;
      p.dim += (dimTarget - p.dim) * Math.min(1, k * 2.4);
      const bob = reducedMotion ? 0 : Math.sin(time * 0.7 + i * 1.7) * 0.035 * (1 - p.lift);
      p.group.position.set(pose.x, pose.y + bob + p.lift * 0.12, pose.z + p.lift * (portrait ? 0.9 : 0.7));
      p.group.rotation.set(0, pose.ry * (1 - p.lift * 0.75), pose.rz * (1 - p.lift));
      p.group.scale.setScalar(1 + p.lift * 0.045);
      p.screenMat.color.setScalar(p.dim);

      // one pass of light across the glass each time a screen is picked
      if (on && !reducedMotion) p.sheenT = Math.min(p.sheenT + dt / 0.9, 1);
      else if (!on) p.sheenT = 0;
      p.sheen.uniforms.uProgress.value = -0.15 + p.sheenT * 1.3;
      p.sheen.uniforms.uStrength.value = reducedMotion ? 0 : 0.16 * Math.sin(Math.PI * p.sheenT);
    });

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

  setColors(opts.colors);
  resize();
  frame(0);
  start();

  return {
    setPointer(nx, ny) {
      pointer.set(nx, ny);
    },
    setDrag(dx) {
      drag = dx;
    },
    setHover(index) {
      hover = index;
      if (reducedMotion) frame(0);
    },
    pick(x, y) {
      ray.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1), camera);
      const hit = ray.intersectObjects(panels.map((p) => p.screen), false)[0];
      return hit ? panels.findIndex((p) => p.screen === hit.object) : null;
    },
    setColors,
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
