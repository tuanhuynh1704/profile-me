import {
  ACESFilmicToneMapping,
  Box3,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { createProjectLogoModel } from "./projectLogoModels";
import type { ProjectLogoKind } from "./projectLogoTypes";

export function createProjectLogoScene(canvas: HTMLCanvasElement, kind: ProjectLogoKind) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL2 is unavailable");

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new Scene();
  const camera = new OrthographicCamera(-5, 5, 2, -2, 0.1, 50);
  camera.position.z = 15;
  const model = createProjectLogoModel(kind);
  const size = new Box3().setFromObject(model).getSize(new Vector3());
  model.rotation.set(-0.12, -0.2, 0);
  scene.add(model, new HemisphereLight(0xe5f5ff, 0x42516a, 2.8));

  const key = new DirectionalLight(0xffffff, 3.5);
  key.position.set(-3, 5, 8);
  const rim = new DirectionalLight(0x63cfff, 2.5);
  rim.position.set(5, 1, -3);
  const fill = new DirectionalLight(0xc8dcff, 1.2);
  fill.position.set(3, -2, 5);
  scene.add(key, rim, fill);

  return {
    resize(width: number, height: number) {
      if (!width || !height) return;
      const aspect = width / height;
      // Fit both silhouettes, including the raised edges when the mark tilts.
      const viewHeight = Math.max(size.y * 1.35, (size.x + size.z * 0.5) / aspect * 1.18);
      camera.left = -viewHeight * aspect / 2;
      camera.right = viewHeight * aspect / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render(elapsed: number, delta: number, pointer: { x: number; y: number }, reducedMotion: boolean) {
      const blend = reducedMotion ? 1 : 1 - Math.exp(-delta * 8);
      const targetX = -0.12 + (reducedMotion ? 0 : pointer.y * 0.15);
      const targetY = -0.2 + (reducedMotion ? 0 : pointer.x * 0.28 + Math.sin(elapsed * 0.6) * 0.045);
      model.rotation.x += (targetX - model.rotation.x) * blend;
      model.rotation.y += (targetY - model.rotation.y) * blend;
      model.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * size.y * 0.025;
      renderer.render(scene, camera);
    },
    dispose() {
      const materials = new Set<Material>();
      model.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
            materials.add(material);
          }
        }
      });
      materials.forEach((material) => material.dispose());
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
