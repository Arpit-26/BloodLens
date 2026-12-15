"use client";

import { useEffect, useRef } from "react";
import {
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

type Props = {
  /** Lens centre as a fraction of the canvas size (0..1). */
  focus: { x: number; y: number };
  className?: string;
};

/** Evans-Fung profile of a red blood cell (radius normalised to 1). */
function rbcHalfThickness(r: number) {
  const c0 = 0.207;
  const c1 = 2.003;
  const c2 = -1.123;
  return 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (c0 + c1 * r * r + c2 * r ** 4);
}

function makeRbcGeometry() {
  const steps = 30;
  const pts: Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const r = Math.sin(((i / steps) * Math.PI) / 2);
    pts.push(new Vector2(r, rbcHalfThickness(r)));
  }
  for (let i = steps - 1; i >= 0; i--) {
    const r = Math.sin(((i / steps) * Math.PI) / 2);
    pts.push(new Vector2(r, -rbcHalfThickness(r)));
  }
  const g = new LatheGeometry(pts, 56);
  g.computeVertexNormals();
  return g;
}

/** Slightly ruffled sphere for a white cell's cytoplasm. */
function makeWbcGeometry() {
  const g = new IcosahedronGeometry(0.9, 5);
  const pos = g.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = 1 + 0.035 * Math.sin(v.x * 9) * Math.sin(v.y * 8) * Math.sin(v.z * 10);
    v.multiplyScalar(n);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

type Cell = {
  p: Vector3;
  axis: Vector3;
  spin: number;
  speed: number;
  phase: number;
  scale: number;
  q: Quaternion;
};

export default function CellField({ focus, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focusRef = useRef(focus);
  focusRef.current = focus;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement ?? canvas;

    const force3d = new URLSearchParams(window.location.search).has("force3d");
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: !force3d,
      });
    } catch {
      return;
    }
    if (!force3d) {
      const gl = renderer.getContext();
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|software|basic render/i.test(name)) {
        renderer.dispose();
        return;
      }
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const small = window.innerWidth < 640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    let baseZ = 15;
    camera.position.set(0, 0, baseZ);

    scene.add(new HemisphereLight(0xffffff, 0xf3d4d4, 1.6));
    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(-5, 7, 9);
    scene.add(key);
    const rim = new DirectionalLight(0xffe2e2, 1.1);
    rim.position.set(6, -4, -6);
    scene.add(rim);

    const rbcCount = small ? 70 : 150;
    const rbcGeo = makeRbcGeometry();
    const rbcMat = new MeshStandardMaterial({
      color: new Color("#c4262e"),
      roughness: 0.38,
      metalness: 0,
      emissive: new Color("#4a060b"),
      emissiveIntensity: 0.35,
    });
    const rbc = new InstancedMesh(rbcGeo, rbcMat, rbcCount);
    rbc.instanceMatrix.setUsage(DynamicDrawUsage);
    scene.add(rbc);

    const wbcGeo = makeWbcGeometry();
    const wbcMat = new MeshStandardMaterial({
      color: new Color("#c9bff0"),
      roughness: 0.7,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const nucGeo = new SphereGeometry(0.3, 20, 14);
    const nucMat = new MeshStandardMaterial({ color: new Color("#4b3a9c"), roughness: 0.6 });
    const wbcs: { group: Group; cell: Cell }[] = [];

    const pltGeo = new SphereGeometry(0.16, 12, 8);
    const pltMat = new MeshStandardMaterial({ color: new Color("#b9a6e3"), roughness: 0.8 });
    const plts: { mesh: Mesh; cell: Cell }[] = [];

    const bounds = { w: 16, h: 8 };
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull camera back on portrait screens so blood cells stay well-proportioned inside mobile lenses.
      baseZ = camera.aspect < 1 ? Math.min(24, 15 / Math.pow(Math.max(camera.aspect, 0.52), 0.65)) : 15;
      camera.position.z = baseZ;
      camera.updateProjectionMatrix();
      bounds.h = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * baseZ;
      bounds.w = bounds.h * camera.aspect;
    };
    resize();

    const rand = MathUtils.randFloat;
    const lens = new Vector3();
    const lensWorld = () => {
      const f = focusRef.current;
      lens.set((f.x - 0.5) * bounds.w, (0.5 - f.y) * bounds.h, 0);
      return lens;
    };

    const spawnY = () =>
      Math.random() < 0.45
        ? lensWorld().y + rand(-1, 1) * bounds.h * 0.16
        : rand(-bounds.h / 2 - 1, bounds.h / 2 + 1);

    const spawn = (anywhere: boolean, scale: number): Cell => ({
      p: new Vector3(
        anywhere ? rand(-bounds.w / 2 - 2, bounds.w / 2 + 2) : -bounds.w / 2 - 3,
        spawnY(),
        rand(-9, 1.5),
      ),
      axis: new Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(),
      spin: rand(0.15, 0.55) * (Math.random() < 0.5 ? -1 : 1),
      speed: rand(0.18, 0.42),
      phase: rand(0, Math.PI * 2),
      scale,
      q: new Quaternion().setFromAxisAngle(
        new Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(),
        rand(0, Math.PI * 2),
      ),
    });

    const rbcCells: Cell[] = Array.from({ length: rbcCount }, () => spawn(true, rand(0.4, 0.52)));

    const wbcCount = small ? 3 : 6;
    for (let i = 0; i < wbcCount; i++) {
      const group = new Group();
      group.add(new Mesh(wbcGeo, wbcMat));
      [
        [-0.28, 0.05, 0],
        [0.05, 0.22, 0.05],
        [0.3, -0.06, -0.03],
      ].forEach(([x, y, z]) => {
        const lobe = new Mesh(nucGeo, nucMat);
        lobe.position.set(x, y, z);
        group.add(lobe);
      });
      scene.add(group);
      wbcs.push({ group, cell: { ...spawn(true, rand(0.62, 0.75)), speed: rand(0.1, 0.22) } });
    }

    const pltCount = small ? 12 : 26;
    for (let i = 0; i < pltCount; i++) {
      const mesh = new Mesh(pltGeo, pltMat);
      mesh.scale.set(1, 0.45, 1);
      scene.add(mesh);
      plts.push({ mesh, cell: spawn(true, rand(0.5, 0.8)) });
    }

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let energy = 0;
    let energyTarget = 0;
    let lastDrag = 0;
    let externalEnergy = 0;
    const pointer = { x: 0, y: 0 };

    const onDrag = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes("Files")) lastDrag = performance.now();
    };
    const onEnergy = (e: Event) => {
      externalEnergy = Number((e as CustomEvent).detail) || 0;
    };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("dragover", onDrag);
    window.addEventListener("dragenter", onDrag);
    window.addEventListener("bloodlens:energy", onEnergy);
    if (!reduceMotion && finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

    const m = new Matrix4();
    const s = new Vector3();
    const dq = new Quaternion();
    const tmp = new Vector3();

    const step = (c: Cell, dt: number, t: number) => {
      const boost = 1 + energy * 3.2;
      c.p.x += c.speed * dt * boost;
      c.p.y += Math.sin(t * 0.35 + c.phase) * 0.06 * dt;
      if (energy > 0.01) {
        const L = lensWorld();
        tmp.set(c.p.x - L.x, c.p.y - L.y, 0);
        const d = Math.max(tmp.length(), 0.6);
        const pull = (energy * 1.6) / d;
        c.p.x += (-tmp.y * pull - tmp.x * 0.08 * energy) * dt;
        c.p.y += (tmp.x * pull - tmp.y * 0.08 * energy) * dt;
      }
      if (c.p.x > bounds.w / 2 + 3) {
        c.p.x = -bounds.w / 2 - 3;
        c.p.y = spawnY();
      }
      if (c.p.y > bounds.h / 2 + 3) c.p.y = -bounds.h / 2 - 2;
      if (c.p.y < -bounds.h / 2 - 3) c.p.y = bounds.h / 2 + 2;
      dq.setFromAxisAngle(c.axis, c.spin * dt * (1 + energy * 2.5));
      c.q.multiply(dq);
    };

    let raf = 0;
    let last = performance.now();
    let running = false;
    let firstFrame = true;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      energyTarget = Math.max(now - lastDrag < 250 ? 1 : 0, externalEnergy);
      energy += (energyTarget - energy) * Math.min(1, dt * 2.5);

      for (let i = 0; i < rbcCount; i++) {
        const c = rbcCells[i];
        step(c, dt, t);
        s.setScalar(c.scale);
        m.compose(c.p, c.q, s);
        rbc.setMatrixAt(i, m);
      }
      rbc.instanceMatrix.needsUpdate = true;

      for (const { group, cell } of wbcs) {
        step(cell, dt * 0.8, t);
        group.position.copy(cell.p);
        group.quaternion.copy(cell.q);
        group.scale.setScalar(cell.scale);
      }
      for (const { mesh, cell } of plts) {
        step(cell, dt * 1.2, t);
        mesh.position.copy(cell.p);
        mesh.quaternion.copy(cell.q);
        mesh.scale.set(cell.scale, cell.scale * 0.45, cell.scale);
      }

      if (!reduceMotion && finePointer) {
        camera.position.x += (pointer.x * 0.6 - camera.position.x) * Math.min(1, dt * 2);
        camera.position.y += (-pointer.y * 0.35 - camera.position.y) * Math.min(1, dt * 2);
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        canvas.dataset.ready = "true";
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    frame(performance.now());

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
      rootMargin: "100px",
    });
    io.observe(host);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("dragover", onDrag);
      window.removeEventListener("dragenter", onDrag);
      window.removeEventListener("bloodlens:energy", onEnergy);
      window.removeEventListener("pointermove", onPointer);
      [rbcGeo, wbcGeo, nucGeo, pltGeo].forEach((g) => g.dispose());
      [rbcMat, wbcMat, nucMat, pltMat].forEach((mat) => mat.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`cell-canvas ${className ?? ""}`} />;
}
