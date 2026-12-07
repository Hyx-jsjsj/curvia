import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fitCamera } from "@/three/loaders";

export type TraceRange = { name: string; layer: number; start: number; end: number };

export type TraceJob = {
  points: number[][];
  ranges: TraceRange[];
  layers: number;
  sampled: number;
  unsupported: number;
  usable: number;
  machineReady: boolean;
  stats: Record<string, number>;
  registration: Record<string, unknown>;
  warnings: string[];
};

type Props = {
  traceUrl: string;
  /** 高亮指定层（1 起）；不传显示全部轨迹。 */
  activeLayer?: number | null;
  color?: string;
  className?: string;
  onJob?: (job: TraceJob) => void;
};

function buildSegments(points: number[][], range?: TraceRange): THREE.BufferGeometry {
  const positions: number[] = [];
  const from = range ? range.start : 0;
  const to = range ? range.end : points.length;
  for (let i = from; i < to - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (!a || !b) continue;
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
  return g;
}

export default function TraceViewer({ traceUrl, activeLayer = null, color = "#3d6b8f", className, onJob }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const jobRef = useRef<TraceJob | null>(null);
  const lineRef = useRef<THREE.LineSegments | null>(null);

  // 场景只建一次；轨迹数据与高亮层变化时重建线段。
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 10000);
    camera.up.set(0, 0, 1);
    const root = new THREE.Group();
    const hemi = new THREE.HemisphereLight(0xfffaff, 0xf3e7df, 1.48);
    const l1 = new THREE.DirectionalLight(0xffffff, 2.0); l1.position.set(-4, -5, 7);
    scene.add(root, hemi, l1);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    let raf = 0;
    const draw = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const obs = new ResizeObserver(resize);
    obs.observe(el);
    resize();
    draw();

    let disposed = false;
    (async () => {
      try {
        const res = await fetch(traceUrl);
        if (!res.ok) throw new Error(`轨迹加载失败 (${res.status})`);
        const job = (await res.json()) as TraceJob;
        if (disposed) return;
        jobRef.current = job;
        onJob?.(job);
        const range = activeLayer ? job.ranges.find((r) => r.layer === activeLayer) : undefined;
        const geo = buildSegments(job.points, range);
        const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
        const line = new THREE.LineSegments(geo, mat);
        lineRef.current = line;
        root.add(line);
        fitCamera(root, camera, controls);
      } catch (e) {
        if (!disposed) setError(e instanceof Error ? e.message : "轨迹加载失败");
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      obs.disconnect();
      controls.dispose();
      root.traverse((o) => {
        const l = o as THREE.LineSegments;
        l.geometry?.dispose();
        (l.material as THREE.Material | undefined)?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
    // 仅初始化一次；分层高亮由下面的独立 effect 重建线段。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traceUrl]);

  // 分层高亮：在已加载数据上重建线段几何。
  useEffect(() => {
    const job = jobRef.current;
    const line = lineRef.current;
    if (!job || !line) return;
    const range = activeLayer ? job.ranges.find((r) => r.layer === activeLayer) : undefined;
    const next = buildSegments(job.points, range);
    line.geometry.dispose();
    line.geometry = next;
  }, [activeLayer]);

  return (
    <div ref={containerRef} className={className} style={{ position: "relative", overflow: "hidden", width: "100%", height: "100%" }}>
      {error && (
        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-muted-foreground">
          {error}
        </div>
      )}
    </div>
  );
}
