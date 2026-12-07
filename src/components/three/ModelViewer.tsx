import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fetchGeometry, fitCamera } from "@/three/loaders";

export type MeshStats = { vertices: number; triangles: number };

type Props = {
  /** 网格静态路径（.stl / .obj / .3mf / .bin）；不传则只渲染空场景。 */
  src?: string;
  color?: string;
  className?: string;
  /** 坐标系：附件网格以 Z 向上。 */
  zUp?: boolean;
  onStats?: (s: MeshStats | null) => void;
};

export default function ModelViewer({ src, color = "#95b4cc", className, zUp = true, onStats }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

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

    let mesh: THREE.Mesh | null = null;
    let disposed = false;

    (async () => {
      if (!src) return;
      try {
        const geo = await fetchGeometry(src);
        if (disposed) {
          geo.dispose();
          return;
        }
        const mat = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.65 });
        mesh = new THREE.Mesh(geo, mat);
        root.add(mesh);
        fitCamera(root, camera, controls);
        const position = geo.getAttribute("position");
        onStats?.({
          vertices: position?.count ?? 0,
          triangles: geo.index ? geo.index.count / 3 : (position?.count ?? 0) / 3,
        });
      } catch (e) {
        if (!disposed) setError(e instanceof Error ? e.message : "网格加载失败");
      }
    })();

    draw();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      obs.disconnect();
      controls.dispose();
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, [src, color, zUp, onStats]);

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
