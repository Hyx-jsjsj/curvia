import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { ThreeMFLoader } from "three/examples/jsm/loaders/3MFLoader.js";

/** 按扩展名拉取并解析网格，返回 BufferGeometry。 */
export async function fetchGeometry(url: string): Promise<THREE.BufferGeometry> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`网格加载失败 (${res.status}): ${url}`);
  const buf = await res.arrayBuffer();
  const ext = url.split(".").pop()?.toLowerCase() ?? "";

  if (ext === "stl") return new STLLoader().parse(buf);
  if (ext === "obj") return objectToGeometry(new OBJLoader().parse(new TextDecoder().decode(buf)));
  if (ext === "3mf") return objectToGeometry(new ThreeMFLoader().parse(buf));
  if (ext === "bin") return readLightBin(buf);
  throw new Error(`不支持的网格格式: ${ext || "未知"}`);
}

/** 附件轻量网格二进制：首 Uint32 顶点数，随后位置浮点，再 32 位索引。 */
function readLightBin(buf: ArrayBuffer): THREE.BufferGeometry {
  const n = new Uint32Array(buf, 0, 1)[0];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, 4, 3 * n), 3));
  const idxStart = 4 + n * 12;
  const indexCount = Math.floor((buf.byteLength - idxStart) / 4);
  if (indexCount > 0) {
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, idxStart, indexCount), 1));
  }
  g.computeVertexNormals();
  return g;
}

function objectToGeometry(root: THREE.Object3D): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) geos.push(mesh.geometry as THREE.BufferGeometry);
  });
  return geos[0] ?? new THREE.BufferGeometry();
}

/** 依据包围盒把相机适配到目标组。 */
export function fitCamera(
  root: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  controls: { target: THREE.Vector3; update: () => void },
  factor = 1.08,
) {
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const dist = Math.max(size.x / camera.aspect, size.z, size.y * 0.87) * 2.23 * factor || 1;
  camera.near = dist / 1000;
  camera.far = dist * 100;
  controls.target.copy(center);
  camera.position.set(0.48, -1, 0.28).normalize().multiplyScalar(dist).add(center);
  camera.updateProjectionMatrix();
  controls.update();
}
