import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fetchGeometry, fitCamera } from "@/three/loaders";

export type MeshStats = { vertices: number; triangles: number };

type Props = {
  /** 单个网格静态路径（.stl / .obj / .3mf / .bin）；不传则只渲染空场景。 */
  src?: string;
  /** 多分片装配：按顺序加载到同一装配体，分片按 STL 约定绕 X 轴转 90°。 */
  srcs?: string[];
  /** 单个 STL 分片是否绕 X 轴转 90°（与装配体保持同一朝向）。 */
  rotateX?: boolean;
  color?: string;
  className?: string;
  /** 坐标系：附件网格以 Z 向上。 */
  zUp?: boolean;
  /** 进入视图后缓慢自转一圈，用户首次拖拽即停止；用于提示这是可交互三维模型。 */
  autoRotate?: boolean;
  onStats?: (s: MeshStats | null) => void;
};

export default function ModelViewer({ src, srcs, color = "#95b4cc", className, zUp = true, rotateX = false, autoRotate = false, onStats }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const partsKey = srcs ? srcs.join("|") : "";

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 10000);
    if (zUp) camera.up.set(0, 0, 1);

    const root = new THREE.Group();
    const hemi = new THREE.HemisphereLight(0xfffaff, 0xf3e7df, 1.48);
    const l1 = new THREE.DirectionalLight(0xffffff, 2.3);
    l1.position.set(-4, -5, 7);
    const l2 = new THREE.DirectionalLight(0xffffff, 2.0);
    l2.position.set(4, 3, 4);
    const l3 = new THREE.DirectionalLight(0xffffff, 0.35);
    l3.position.set(1, -5, -2);
    scene.add(root, hemi, l1, l2, l3);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.1;
    const stopAuto = () => { controls.autoRotate = false; };
    controls.addEventListener("start", stopAuto);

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

    const material = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.65 });
    const meshes: THREE.Mesh[] = [];
    let disposed = false;

    const addOne = async (url: string, rotateX: boolean) => {
      const geo = await fetchGeometry(url);
      if (disposed) { geo.dispose(); return; }
      if (rotateX) geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, material);
      meshes.push(mesh);
      root.add(mesh);
    };

    (async () => {
      try {
        if (src) {
          await addOne(src, rotateX);
        } else if (partsKey) {
          const urls = partsKey.split("|").filter(Boolean);
          await Promise.all(urls.map((u) => addOne(u, true)));
        } else {
          return;
        }
        if (disposed) return;
        fitCamera(root, camera, controls);
        let vertices = 0;
        let triangles = 0;
        meshes.forEach((m) => {
          const p = m.geometry.getAttribute("position");
          vertices += p?.count ?? 0;
          triangles += m.geometry.index ? m.geometry.index.count / 3 : (p?.count ?? 0) / 3;
        });
        onStats?.({ vertices, triangles });
      } catch (e) {
        if (!disposed) setError(e instanceof Error ? e.message : "网格加载失败");
      }
    })();

    draw();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      obs.disconnect();
      controls.removeEventListener("start", stopAuto);
      controls.dispose();
      meshes.forEach((m) => m.geometry.dispose());
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, [src, partsKey, color, zUp, rotateX, autoRotate, onStats]);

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
