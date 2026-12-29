import * as T from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

export function mount(
  host: HTMLElement,
  hero: boolean,
  build: (group: T.Group, manager: T.LoadingManager, compact: boolean) => void,
) {
  const compact =
    hero && matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, compact ? 1.4 : 1.75),
  );
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(hero ? 15.7 : 24, 1, 0.1, 30);
  // A local Blender studio probe gives polished steel distinct light and dark reflections.
  let disposed = false;
  const manager = new T.LoadingManager();
  let loaded = false;
  new HDRLoader(manager).load("/studio.hdr", (studio) => {
    if (disposed) {
      studio.dispose();
      return;
    }
    studio.mapping = T.EquirectangularReflectionMapping;
    scene.environment = studio;
    scene.environmentRotation.y = -Math.PI / 2;
    scene.environmentIntensity = hero ? 1.16 : 1.24;
  });

  const group = new T.Group();
  build(group, manager, compact);
  scene.add(group);
  const key = new T.DirectionalLight(0xfffaf3, hero ? 2.55 : 3.2);
  const fill = new T.DirectionalLight(0xe4edff, hero ? 0.51 : 0.72);
  fill.position.set(-2, 0.25, 4);
  const rim = new T.DirectionalLight(0xffc475, 1.5);
  rim.position.set(3, -2, -3);
  const strip = new T.DirectionalLight(0xe4eeff, 2.8);
  strip.position.set(-2, 3, -3);
  scene.add(key, fill, rim, strip);
  // The plate material already includes contact shading on small screens.
  renderer.shadowMap.enabled = !compact;
  renderer.shadowMap.type = T.PCFShadowMap;
  key.castShadow = true;
  key.shadow.mapSize.setScalar(innerWidth <= 760 ? 512 : 768);
  key.shadow.normalBias = 0.007;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 3;
  key.shadow.intensity = 0.8;
  const extent = hero ? 2.36 : 1.75;
  Object.assign(key.shadow.camera, {
    left: -extent,
    right: extent,
    bottom: -extent,
    top: extent,
    near: 1,
    far: 12,
  });
  key.shadow.camera.updateProjectionMatrix();
  group.traverse((part) => {
    if (part instanceof T.Mesh) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
  const section = host.closest("section")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let lastProgress = -1;
  // Preload offscreen, but reveal only once the model has room to grow.
  let visible = false;
  let revealed = false;
  const stage = document.createElement("div");
  stage.className = "model-stage";
  stage.append(renderer.domElement);
  const gl = renderer.getContext() as WebGL2RenderingContext;
  let fence: WebGLSync | null = null;
  let waitFrame = 0;
  let needsRefresh = false;

  // render() queues GPU work. Keep the stage tiny until that work has
  // completed and the browser has composited the first canvas frame.
  function checkFrame() {
    waitFrame = 0;
    if (disposed || gl.isContextLost()) return;
    if (fence) {
      const status = gl.clientWaitSync(fence, 0, 0);
      if (status === gl.TIMEOUT_EXPIRED) {
        waitFrame = requestAnimationFrame(checkFrame);
        return;
      }
      gl.deleteSync(fence);
      fence = null;
      if (status === gl.WAIT_FAILED) return;
    }
    if (!visible) return;
    stage.classList.add("painted");
    waitFrame = requestAnimationFrame(() => {
      waitFrame = 0;
      if (disposed || !visible) return;
      revealed = true;
      entrance.disconnect();
      host.classList.add("ready");
      if (needsRefresh) schedule();
    });
  }
  const entrance = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.45;
      if (visible) schedule();
    },
    { threshold: 0.45 },
  );
  entrance.observe(host);
  manager.onLoad = () => {
    if (disposed) return;
    loaded = true;
    schedule();
  };
  function draw() {
    frame = 0;
    if (!loaded) return;
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const modelBounds = host.getBoundingClientRect();
    if (modelBounds.bottom < 0 || modelBounds.top > innerHeight) return;

    const mobile = innerWidth <= 760;
    const progress = reduced.matches
      ? 0
      : T.MathUtils.clamp(-rect.top / rect.height, 0, 1);
    if (hero) {
      if (revealed && progress === lastProgress) return;
      const turn = T.MathUtils.smoothstep(progress, 0, 0.76);
      group.rotation.set(0.32 - 1.29 * turn, 0, -1.42 - 1.16 * progress, "ZXY");
      group.scale.setScalar(1 - 0.105 * Math.sin(Math.PI * turn));
      host.style.transform =
        "translateY(" +
        progress * rect.height * (mobile ? 0.035 : 0.14) +
        "px)";
      key.position.set(-3 + turn * 7, 4, 3);
    } else {
      const swing = reduced.matches
        ? 0.5
        : T.MathUtils.smoothstep(
            -rect.top,
            -innerHeight * 0.65,
            rect.height * (mobile ? 0.32 : 0.72),
          );
      group.rotation.set(
        0.12 * Math.cos(Math.PI * swing),
        1.45 * (swing - 0.5),
        0.225 * Math.sin(2 * Math.PI * swing),
        "ZYX",
      );
      key.position.set(1.75 - 4.5 * swing, 3.3, 4.2);
    }
    if (!revealed && !visible) return;
    if (waitFrame) {
      needsRefresh = true;
      return;
    }
    needsRefresh = false;
    renderer.render(scene, camera);
    lastProgress = progress;
    if (!revealed) {
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      waitFrame = requestAnimationFrame(checkFrame);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function size() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = (hero ? 17.9 : 8.38) / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    cancelAnimationFrame(waitFrame);
    waitFrame = 0;
    if (fence) gl.deleteSync(fence);
    fence = null;
    lastProgress = -1;
    renderer.setSize(width, height, false);
    schedule();
  }
  size();
  host.append(stage);
  const resize = new ResizeObserver(size);
  resize.observe(host);
  window.addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", schedule);
  return () => {
    resize.disconnect();
    entrance.disconnect();
    host.classList.remove("ready");
    window.removeEventListener("scroll", schedule);
    reduced.removeEventListener("change", schedule);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(waitFrame);
    if (fence) gl.deleteSync(fence);

    const materials = new Set<T.MeshStandardMaterial>();
    group.traverse((object) => {
      if (object instanceof T.Mesh) {
        object.geometry.dispose();
        const list = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of list) materials.add(material);
      }
    });
    const maps = new Set<T.Texture>();
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof T.Texture) maps.add(value);
      }
      material.dispose();
    }
    for (const map of maps) map.dispose();
    disposed = true;
    scene.environment?.dispose();
    key.shadow.dispose();
    renderer.dispose();
    stage.remove();
  };
}
