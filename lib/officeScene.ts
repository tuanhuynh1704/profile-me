import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type OfficeObjectId = "desk" | "shelf" | "plant" | "lamp" | "coffee";
export type OfficeController = {
  setTime: (time: "day" | "night") => void;
  setLamp: (on: boolean) => void;
  setMotion: (on: boolean) => void;
  setAutoRotate: (on: boolean) => void;
  focus: (id: OfficeObjectId) => void;
  zoomBy: (factor: number) => void;
  rotateBy: (angle: number) => void;
  reset: () => void;
  dispose: () => void;
};

type Callbacks = {
  onReady: () => void;
  onSelect: (id: OfficeObjectId) => void;
  onError: () => void;
  onProject: (id: OfficeObjectId, x: number, y: number, visible: boolean) => void;
};

export function createOfficeScene(host: HTMLDivElement, callbacks: Callbacks): OfficeController {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 4, -4, .1, 100);
  const homePosition = new THREE.Vector3(10, 8, 12);
  const homeTarget = new THREE.Vector3(0, 1.75, 0);
  camera.position.copy(homePosition);
  const controls = new OrbitControls(camera, canvas);
  canvas.style.touchAction = "pan-y pinch-zoom";
  controls.target.copy(homeTarget);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = .075;
  controls.minZoom = .72;
  controls.maxZoom = 2.5;
  controls.minPolarAngle = .45;
  controls.maxPolarAngle = Math.PI / 2.3;
  controls.minAzimuthAngle = -.08;
  controls.maxAzimuthAngle = Math.PI / 2 - .05;
  controls.rotateSpeed = .65;
  controls.zoomSpeed = .65;
  controls.update();

  const room = new THREE.Group();
  scene.add(room);
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const textures: THREE.Texture[] = [];
  const pickables: THREE.Object3D[] = [];
  const getMaterial = (color: string, roughness = .75, metalness = 0) => {
    const key = `${color}/${roughness}/${metalness}`;
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness }));
    return materials.get(key)!;
  };
  function box(parent: THREE.Object3D, size: number[], position: number[], color: string, radius = 0) {
    const mesh = new THREE.Mesh(radius ? new RoundedBoxGeometry(size[0], size[1], size[2], 2, radius) : cube, getMaterial(color));
    if (!radius) mesh.scale.set(size[0], size[1], size[2]);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function cylinder(parent: THREE.Object3D, top: number, bottom: number, height: number, position: number[], color: string, segments = 24) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), getMaterial(color));
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function sphere(parent: THREE.Object3D, position: number[], scale: number[], color: string) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), getMaterial(color));
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function texture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
    const element = document.createElement("canvas");
    element.width = width;
    element.height = height;
    const context = element.getContext("2d");
    if (!context) throw new Error("Canvas 2D unavailable");
    paint(context);
    const map = new THREE.CanvasTexture(element);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(map);
    return map;
  }
  function object(id: OfficeObjectId) {
    const group = new THREE.Group();
    group.userData.officeId = id;
    room.add(group);
    pickables.push(group);
    return group;
  }

  const hemi = new THREE.HemisphereLight(0xd9efed, 0x696855, 2.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe5be, 3.4);
  sun.position.set(-3.5, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.normalBias = .035;
  sun.shadow.bias = -.00015;
  sun.shadow.radius = 3;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x92cadc, 1.1);
  fill.position.set(5, 4, -2);
  scene.add(fill);
  const deskLight = new THREE.PointLight(0xffc481, 5, 6, 2);
  deskLight.position.set(1.8, 2.3, -1.5);
  scene.add(deskLight);
  const screenLight = new THREE.PointLight(0x9fdde1, .65, 3.3, 2);
  screenLight.position.set(.3, 2, -1.6);
  scene.add(screenLight);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .15 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -.47;
  shadow.receiveShadow = true;
  scene.add(shadow);

  // Open front and right walls keep the room readable from the allowed orbit.
  box(room, [7.3, .32, 6.1], [0, -.22, 0], "#263b42", .07);
  box(room, [7.16, .1, 5.96], [0, -.025, 0], "#ae895f", .03);
  const woods = ["#c5a57d", "#d2b28b", "#cdae86", "#d5b892", "#c7a77f"];
  for (let i = 0; i < 18; i++) {
    box(room, [.39, .055, 5.85], [-3.4 + i * .4, .03, 0], woods[i % woods.length]);
    for (let j = 0; j < 2; j++) {
      const seam = -2 + j * 2.8 + (i % 3) * .33;
      box(room, [.38, .002, .012], [-3.4 + i * .4, .059, seam], "#b7956e");
    }
  }
  box(room, [7.2, 4.15, .16], [0, 2.075, -2.98], "#60858b");
  box(room, [7.3, .09, .23], [0, 4.16, -2.98], "#b8cec8");
  box(room, [7.05, .16, .055], [0, .15, -2.86], "#d6d7bd");
  box(room, [.16, 1.45, 6], [-3.55, .725, 0], "#86a5a4");
  box(room, [.16, .7, 6], [-3.55, 3.8, 0], "#86a5a4");
  box(room, [.16, 2, .65], [-3.55, 2.45, -2.675], "#86a5a4");
  box(room, [.16, 2, 2.7], [-3.55, 2.45, 1.65], "#86a5a4");
  box(room, [.23, .09, 6.1], [-3.55, 4.16, 0], "#c2d4ca");
  box(room, [.055, .16, 5.9], [-3.43, .15, 0], "#d6d7bd");

  const windowMaterial = new THREE.MeshStandardMaterial({ color: 0xc8e5d9, emissive: 0xb9dacd, emissiveIntensity: .35, roughness: .3 });
  const windowPane = new THREE.Mesh(new THREE.BoxGeometry(.035, 1.91, 2.59), windowMaterial);
  windowPane.position.set(-3.55, 2.43, -1.025);
  room.add(windowPane);
  for (const y of [1.43, 3.45]) box(room, [.24, .1, 2.8], [-3.48, y, -1.025], "#e9dfc4");
  for (const z of [-2.4, .35, -1.025]) box(room, [.2, 2.05, .075], [-3.45, 2.44, z], "#e9dfc4");
  box(room, [.18, .06, 2.7], [-3.43, 2.43, -1.025], "#e9dfc4");
  box(room, [.42, .1, 2.85], [-3.31, 1.43, -1.025], "#f1e5cb", .025);
  const sunPatchMaterial = new THREE.MeshBasicMaterial({ color: 0xffe2a1, transparent: true, opacity: .17, depthWrite: false });
  for (let i = 0; i < 2; i++) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.9), sunPatchMaterial);
    patch.rotation.set(-Math.PI / 2, 0, -.44);
    patch.position.set(-1.7 + i * 1.1, .062, -.05 + i * .4);
    room.add(patch);
  }
  // A small skyline beyond the window is part of the model, with no remote assets.
  for (let i = 0; i < 6; i++) box(room, [.025, .35 + (i % 3) * .17, .28], [-3.52, 1.65 + (i % 3) * .085, -2.1 + i * .4], "#8fb6b4");

  const rug = box(room, [3.75, .045, 2.5], [.25, .09, 1.15], "#ddcfaf", .08);
  const rugTexture = texture(512, 256, (ctx) => {
    ctx.fillStyle = "#dcd2b9"; ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = "#98a998"; ctx.lineWidth = 13; ctx.strokeRect(16, 16, 480, 224);
    ctx.strokeStyle = "#c2b99d"; ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 4) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke(); }
  });
  const rugTop = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.45), new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 1 }));
  rugTop.rotation.x = -Math.PI / 2;
  rugTop.position.set(rug.position.x, .116, rug.position.z);
  rugTop.receiveShadow = true;
  room.add(rugTop);

  const desk = object("desk");
  box(desk, [3.7, .15, 1.38], [.42, 1.5, -1.86], "#d3aa78", .055);
  box(desk, [3.4, .06, 1.15], [.42, 1.39, -1.86], "#b59064");
  for (const x of [-1.14, 1.98]) {
    for (const z of [-2.35, -1.35]) box(desk, [.075, 1.36, .075], [x, .73, z], "#293e42");
    box(desk, [.09, .08, 1.15], [x, .12, -1.86], "#293e42");
  }
  box(desk, [.8, .86, .96], [1.42, .95, -1.9], "#b28b5d", .025);
  for (const y of [.68, 1, 1.31]) {
    box(desk, [.75, .26, .025], [1.42, y, -1.402], "#c39b6e", .015);
    box(desk, [.2, .025, .045], [1.42, y + .055, -1.375], "#344b4b");
  }
  const screenMaterials: THREE.MeshStandardMaterial[] = [];
  function monitor(x: number, z: number, width: number, angle: number, editor: boolean) {
    const group = new THREE.Group();
    group.position.set(x, 1.58, z);
    group.rotation.y = angle;
    desk.add(group);
    box(group, [.44, .035, .29], [0, .02, .03], "#26393d", .02);
    box(group, [.07, .32, .075], [0, .18, 0], "#30484c");
    box(group, [width, .84, .075], [0, .68, 0], "#24343b", .035);
    const map = texture(768, 480, (ctx) => {
      ctx.fillStyle = "#142b32"; ctx.fillRect(0, 0, 768, 480);
      ctx.fillStyle = "#203f48"; ctx.fillRect(0, 0, 768, 32);
      ["#e6a48c", "#dbbd79", "#8ebba2"].forEach((color, i) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(19 + i * 19, 16, 5, 0, Math.PI * 2); ctx.fill(); });
      if (editor) {
        ctx.fillStyle = "#1a333c"; ctx.fillRect(0, 32, 135, 448);
        ctx.font = "14px monospace";
        ["explorer", "src", "components", "app", "office", "page.tsx", "package.json"].forEach((line, i) => { ctx.fillStyle = i === 5 ? "#e9c58a" : "#92aeb2"; ctx.fillText(line, 15, 63 + i * 28); });
        ctx.font = "18px monospace";
        const lines = ["// a little space to create", "", "function buildSomethingGood() {", "  const ideas = await explore();", "  return ideas.map(idea => ({", "    ...curiosity,", "    craft: true,", "    madeWith: 'care'", "  }));", "}", "", "buildSomethingGood();"];
        lines.forEach((line, i) => { ctx.fillStyle = "#4c6c75"; ctx.fillText(String(i + 1), 150, 70 + i * 28); ctx.fillStyle = ["#7fa79b", "#e8c38c", "#9fced1", "#c5aece"][i % 4]; ctx.fillText(line, 191, 70 + i * 28); });
        ctx.fillStyle = "#36545a"; ctx.fillRect(135, 430, 633, 1);
        ctx.fillStyle = "#97c2b1"; ctx.fillText("> ready to create_", 155, 461);
      } else {
        ctx.fillStyle = "#e5d7b7"; ctx.font = "bold 56px sans-serif"; ctx.fillText("hello,", 51, 117); ctx.fillText("I'm Tunas.", 51, 179);
        ctx.font = "19px sans-serif"; ctx.fillStyle = "#94bab5"; ctx.fillText("Build. Learn. Create.", 54, 222);
        ["#d0ad78", "#87aba0", "#b78b78"].forEach((color, i) => { ctx.fillStyle = color; ctx.fillRect(53 + i * 225, 267, 208, 139); ctx.fillStyle = "#254146"; ctx.font = "bold 23px sans-serif"; ctx.fillText(["Web", "Systems", "AI"][i], 68 + i * 225, 383); });
      }
    });
    const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .5, roughness: .5 });
    screenMaterials.push(material);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(width - .075, .75), material);
    screen.position.set(0, .69, .041);
    group.add(screen);
    sphere(group, [0, .291, .041], [.012, .009, .006], "#a3d7bc");
  }
  monitor(-.28, -2.21, 1.45, .04, true);
  monitor(1.05, -2.13, 1.12, -.2, false);
  box(desk, [1.23, .025, .55], [-.2, 1.595, -1.47], "#647f7d", .025);
  box(desk, [.98, .042, .35], [-.32, 1.63, -1.47], "#e3dbc5", .025);
  const keys = new THREE.InstancedMesh(cube, getMaterial("#b8c5bd"), 44);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 44; i++) {
    matrix.compose(new THREE.Vector3(-.74 + (i % 11) * .083, 1.66, -1.59 + Math.floor(i / 11) * .075), new THREE.Quaternion(), new THREE.Vector3(.068, .018, .057));
    keys.setMatrixAt(i, matrix);
  }
  desk.add(keys);
  sphere(desk, [.51, 1.64, -1.45], [.087, .045, .14], "#d9d9c5");
  box(desk, [.32, .025, .4], [-1.05, 1.6, -2.02], "#50776f", .01);
  box(desk, [.3, .012, .38], [-1.05, 1.622, -2.02], "#e8dcbf");

  const tower = new THREE.Group();
  tower.position.set(2.6, .6, -1.8);
  desk.add(tower);
  box(tower, [.6, 1.1, .9], [0, 0, 0], "#243d43", .045);
  box(tower, [.46, .9, .025], [0, 0, .46], "#152d34", .02);
  const fans: THREE.Mesh[] = [];
  for (const y of [-.28, .03, .34]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.112, .012, 8, 24), getMaterial("#b9c9a6"));
    ring.position.set(0, y, .481); tower.add(ring);
    const fan = box(tower, [.15, .02, .01], [0, y, .485], "#668f85");
    fans.push(fan);
  }

  const chair = new THREE.Group();
  chair.position.set(.15, .14, -.06);
  chair.rotation.y = -.16;
  room.add(chair);
  cylinder(chair, .055, .07, .65, [0, .39, 0], "#293b3c");
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    const leg = box(chair, [.075, .045, .6], [Math.sin(angle) * .25, .08, Math.cos(angle) * .25], "#2e4241", .015);
    leg.rotation.y = angle;
    sphere(chair, [Math.sin(angle) * .53, .055, Math.cos(angle) * .53], [.07, .055, .07], "#243535");
  }
  box(chair, [.85, .18, .78], [0, .78, 0], "#546f68", .085);
  const back = box(chair, [.84, .9, .14], [0, 1.28, .34], "#45635e", .065);
  back.rotation.x = .12;
  box(chair, [.65, .65, .025], [0, 1.3, .425], "#55776c", .02);
  for (const x of [-.5, .5]) {
    box(chair, [.045, .33, .05], [x, .92, .07], "#2d4140");
    box(chair, [.12, .06, .52], [x, 1.1, -.04], "#344e49", .025);
  }

  const shelf = object("shelf");
  for (const x of [-3.03, -1.8]) box(shelf, [.065, 1.72, .45], [x, .94, -2.55], "#af8c63");
  for (const y of [.14, .72, 1.3, 1.84]) box(shelf, [1.34, .075, .5], [-2.42, y, -2.55], "#caa77d", .015);
  const bookColors = ["#bd7b62", "#e1c689", "#6e9281", "#d4ccb1", "#7693a1", "#ad9580"];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 7; i++) {
      const height = .33 + ((i + row) % 3) * .055;
      const book = box(shelf, [.1, height, .3], [-2.91 + i * .15, .19 + row * .57 + height / 2, -2.51], bookColors[(i + row) % bookColors.length], .008);
      if (i === 6) book.rotation.z = -.16;
      box(shelf, [.073, .012, .007], [book.position.x, book.position.y + height * .28, -2.356], "#eadcb8");
    }
  }
  cylinder(shelf, .17, .12, .24, [-2.7, 2.0, -2.55], "#e4d4b5");
  sphere(shelf, [-2.7, 2.26, -2.55], [.19, .23, .17], "#648e70");
  box(shelf, [.37, .045, .25], [-2.13, 1.91, -2.55], "#a87359");
  box(shelf, [.3, .06, .23], [-2.12, 1.96, -2.55], "#d5c9aa");

  const poster = texture(384, 480, (ctx) => {
    ctx.fillStyle = "#eee3c9"; ctx.fillRect(0, 0, 384, 480);
    ctx.fillStyle = "#b47a55"; ctx.beginPath(); ctx.arc(192, 161, 87, Math.PI, 0); ctx.fill(); ctx.fillRect(105, 161, 174, 39);
    ctx.fillStyle = "#5a8076"; ctx.fillRect(105, 218, 174, 33);
    ctx.fillStyle = "#304f4d"; ctx.font = "bold 44px sans-serif"; ctx.textAlign = "center"; ctx.fillText("MAKE", 192, 325); ctx.fillText("IT MATTER.", 192, 378);
    ctx.font = "15px sans-serif"; ctx.fillText("a little better, every day.", 192, 424);
  });
  box(room, [1.2, 1.48, .07], [-2.36, 3.04, -2.84], "#e7d7b5", .02);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 1.34), new THREE.MeshStandardMaterial({ map: poster, roughness: 1 }));
  print.position.set(-2.36, 3.04, -2.8); room.add(print);

  box(room, [1.8, .06, .4], [1.7, 3.3, -2.65], "#d1af83", .015);
  const tinyFrame = box(room, [.4, .49, .05], [1.32, 3.58, -2.65], "#d9c7a3", .012);
  box(room, [.32, .4, .015], [1.32, tinyFrame.position.y, -2.615], "#739287");
  cylinder(room, .15, .11, .23, [2.18, 3.44, -2.63], "#b17c61");
  for (let i = 0; i < 5; i++) {
    const leaf = sphere(room, [2.18 + Math.sin(i * 1.7) * .2, 3.6 + (i % 2) * .06, -2.62 + Math.cos(i) * .13], [.13, .065, .2], "#547e64");
    leaf.rotation.y = i;
  }
  box(room, [.7, .5, .04], [-.32, 3.38, -2.84], "#cba775", .015);
  for (let i = 0; i < 4; i++) { const note = box(room, [.23, .19, .01], [-.49 + (i % 2) * .3, 3.48 - Math.floor(i / 2) * .23, -2.81], ["#e3cc8b", "#d3a48b", "#a4b6a1", "#dfcf9f"][i]); note.rotation.z = (i - 1.5) * .04; }

  const sofa = new THREE.Group();
  sofa.position.set(-2.7, 0, .85);
  room.add(sofa);
  for (const z of [-.7, .7]) for (const x of [-.34, .34]) cylinder(sofa, .045, .035, .24, [x, .16, z], "#725a43", 8);
  box(sofa, [1.06, .34, 2.1], [0, .43, 0], "#bc9877", .09);
  box(sofa, [.22, .8, 2.05], [-.45, .85, 0], "#d5b594", .085);
  for (const z of [-.96, .96]) box(sofa, [1.02, .45, .18], [0, .74, z], "#caa687", .07);
  for (const z of [-.45, .45]) box(sofa, [.75, .19, .84], [.07, .67, z], "#e0c7a5", .065);
  const cushion = box(sofa, [.19, .49, .48], [-.17, .95, .4], "#718e80", .06); cushion.rotation.z = -.28;
  cylinder(room, .43, .38, .075, [-1.62, .65, 2.02], "#b48a5e");
  cylinder(room, .045, .065, .59, [-1.62, .33, 2.02], "#4f6458");
  cylinder(room, .27, .3, .05, [-1.62, .065, 2.02], "#4f6458");
  box(room, [.4, .045, .3], [-1.62, .72, 2.02], "#719185", .01);

  const plant = object("plant");
  plant.position.set(2.68, .06, 1.65);
  cylinder(plant, .42, .3, .63, [0, .35, 0], "#dbcdb0");
  cylinder(plant, .43, .43, .08, [0, .67, 0], "#e9dfc6");
  cylinder(plant, .37, .37, .02, [0, .715, 0], "#655e40");
  const foliage = new THREE.Group(); plant.add(foliage);
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4;
    const height = .7 + (i % 4) * .25;
    const stem = cylinder(foliage, .014, .02, height, [Math.sin(angle) * .13, .72 + height / 2, Math.cos(angle) * .13], "#547452", 7);
    stem.rotation.z = Math.sin(angle) * .2; stem.rotation.x = Math.cos(angle) * .2;
    const leaf = sphere(foliage, [Math.sin(angle) * .35, .85 + height, Math.cos(angle) * .35], [.19, .39, .055], ["#4f7b5e", "#638d6a", "#799976"][i % 3]);
    leaf.rotation.set(.5 + Math.cos(angle) * .65, angle, Math.sin(angle) * .9);
  }

  const lamp = object("lamp");
  cylinder(lamp, .2, .22, .055, [1.88, 1.61, -2.03], "#bb9b61");
  cylinder(lamp, .024, .025, .8, [1.88, 2.03, -2.03], "#c7aa75");
  const arm = cylinder(lamp, .024, .024, .47, [1.82, 2.43, -1.86], "#c7aa75"); arm.rotation.x = .88;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.24, .29, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xd5b477, side: THREE.DoubleSide, roughness: .5, metalness: .25 }));
  shade.position.set(1.8, 2.46, -1.68); lamp.add(shade);
  const bulbMaterial = new THREE.MeshStandardMaterial({ color: 0xffe5b5, emissive: 0xffc479, emissiveIntensity: 2 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 8), bulbMaterial); bulb.position.set(1.8, 2.36, -1.68); lamp.add(bulb);

  const coffee = object("coffee");
  coffee.position.set(-1.04, 1.6, -1.36);
  cylinder(coffee, .12, .1, .22, [0, .12, 0], "#eee1c4");
  cylinder(coffee, .102, .102, .008, [0, .232, 0], "#60432d");
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.075, .018, 8, 20), getMaterial("#e5d9bc")); handle.position.set(-.12, .14, 0); coffee.add(handle);
  cylinder(coffee, .165, .165, .018, [0, .008, 0], "#b8c5af");
  const steam: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf6edda, transparent: true, opacity: .13, depthWrite: false }));
    puff.scale.set(1, 1.7, 1); coffee.add(puff); steam.push(puff);
  }

  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(75 * 3);
  for (let i = 0; i < 75; i++) {
    particlePositions[i * 3] = Math.sin(i * 12.989) * 3.3;
    particlePositions[i * 3 + 1] = .4 + (Math.sin(i * 7.13) + 1) * 1.6;
    particlePositions[i * 3 + 2] = Math.sin(i * 4.17) * 2.7;
  }
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xf1e2b9, size: .023, transparent: true, opacity: .38, depthWrite: false }));
  room.add(particles);

  const anchors: Record<OfficeObjectId, THREE.Vector3> = {
    desk: new THREE.Vector3(.3, 2.65, -2.1), shelf: new THREE.Vector3(-2.45, 2.35, -2.45),
    plant: new THREE.Vector3(2.68, 2.2, 1.65), lamp: new THREE.Vector3(1.8, 2.7, -1.68), coffee: new THREE.Vector3(-1.04, 2, -1.36),
  };
  const focusTargets: Record<OfficeObjectId, THREE.Vector3> = {
    desk: new THREE.Vector3(.3, 1.55, -1.2), shelf: new THREE.Vector3(-2.3, 1.65, -1.9),
    plant: new THREE.Vector3(2.1, 1.3, 1.1), lamp: new THREE.Vector3(1.1, 2, -1.55), coffee: new THREE.Vector3(-.6, 1.55, -.8),
  };
  let width = 1;
  let height = 1;
  let disposed = false;
  let contextLost = false;
  let inView = true;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;
  let motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let autoRotate = false;
  let night = 0;
  let targetNight = 0;
  let lampLevel = 1;
  let targetLamp = 1;
  let transitioning = false;
  let dirty = true;
  const target = homeTarget.clone();
  const targetPosition = homePosition.clone();
  let targetZoom = 1;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const pointerDown = new THREE.Vector2();
  const dayWindow = new THREE.Color(0xc8e5d9);
  const nightWindow = new THREE.Color(0x6686a1);
  const daySun = new THREE.Color(0xffe5be);
  const nightSun = new THREE.Color(0x8daee8);

  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const aspect = width / height;
    const viewHeight = Math.max(9.8, 10.6 / aspect);
    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    dirty = true;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  function hit(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, true);
    let found: THREE.Object3D | null = hits[0]?.object ?? null;
    while (found && !found.userData.officeId) found = found.parent;
    return found?.userData.officeId as OfficeObjectId | undefined;
  }
  const onPointerDown = (event: PointerEvent) => pointerDown.set(event.clientX, event.clientY);
  const onPointerUp = (event: PointerEvent) => {
    if (event.button !== 0 || pointerDown.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 6) return;
    const id = hit(event);
    if (id) callbacks.onSelect(id);
  };
  const onPointerMove = (event: PointerEvent) => { if (event.buttons === 0) canvas.style.cursor = hit(event) ? "pointer" : "grab"; };
  const onControlStart = () => { transitioning = false; dirty = true; };
  const onControlChange = () => { dirty = true; };
  controls.addEventListener("start", onControlStart);
  controls.addEventListener("change", onControlChange);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointermove", onPointerMove);

  function animate(now: number) {
    frame = 0;
    if (disposed || contextLost || !inView || document.hidden) return;
    const delta = Math.min((now - (lastTime || now)) / 1000, .05);
    lastTime = now;
    if (motion) elapsed += delta;
    let changed = dirty;
    const blend = motion ? 1 - Math.exp(-delta * 5) : 1;
    if (transitioning) {
      controls.target.lerp(target, blend);
      camera.position.lerp(targetPosition, blend);
      camera.zoom = THREE.MathUtils.lerp(camera.zoom, targetZoom, blend);
      camera.updateProjectionMatrix();
      changed = true;
      if (controls.target.distanceTo(target) < .005 && camera.position.distanceTo(targetPosition) < .005 && Math.abs(camera.zoom - targetZoom) < .002) {
        controls.target.copy(target);
        camera.position.copy(targetPosition);
        camera.zoom = targetZoom;
        camera.updateProjectionMatrix();
        transitioning = false;
      }
    }
    if (Math.abs(night - targetNight) > .001 || Math.abs(lampLevel - targetLamp) > .001 || dirty) {
      night = THREE.MathUtils.lerp(night, targetNight, blend);
      lampLevel = THREE.MathUtils.lerp(lampLevel, targetLamp, blend);
      hemi.intensity = THREE.MathUtils.lerp(2.7, .75, night);
      sun.intensity = THREE.MathUtils.lerp(3.4, .55, night);
      sun.color.copy(daySun).lerp(nightSun, night);
      fill.intensity = THREE.MathUtils.lerp(1.1, .65, night);
      windowMaterial.color.copy(dayWindow).lerp(nightWindow, night);
      windowMaterial.emissive.copy(dayWindow).lerp(nightWindow, night);
      windowMaterial.emissiveIntensity = THREE.MathUtils.lerp(.35, .1, night);
      sunPatchMaterial.opacity = (1 - night) * .17;
      deskLight.intensity = lampLevel * THREE.MathUtils.lerp(3.5, 8, night);
      bulbMaterial.emissiveIntensity = lampLevel * 2;
      screenLight.intensity = .65 + night * 1.1;
      changed = true;
    }
    controls.autoRotate = motion && autoRotate && !transitioning;
    controls.autoRotateSpeed = Math.cos(elapsed * .22) * .65;
    changed = controls.update(delta) || changed;
    if (motion) {
      foliage.rotation.z = Math.sin(elapsed * .6) * .018;
      foliage.rotation.x = Math.cos(elapsed * .45) * .012;
      fans.forEach((fan, i) => { fan.rotation.z = elapsed * (4 + i); });
      steam.forEach((puff, i) => {
        const phase = (elapsed * .24 + i / steam.length) % 1;
        puff.position.set(Math.sin(phase * 5 + i) * .045, .25 + phase * .48, Math.cos(phase * 4 + i) * .025);
        puff.scale.setScalar(.5 + phase * .8);
        (puff.material as THREE.MeshBasicMaterial).opacity = Math.sin(phase * Math.PI) * .14;
      });
      particles.rotation.y = Math.sin(elapsed * .06) * .1;
      particles.position.y = Math.sin(elapsed * .2) * .045;
      screenMaterials.forEach((material, i) => { material.emissiveIntensity = .5 + night * .2 + Math.sin(elapsed * .9 + i) * .015; });
      changed = true;
    }
    if (changed) {
      renderer.render(scene, camera);
      for (const id of Object.keys(anchors) as OfficeObjectId[]) {
        projected.copy(anchors[id]).project(camera);
        const x = (projected.x * .5 + .5) * width;
        const y = (-projected.y * .5 + .5) * height;
        callbacks.onProject(id, x, y, x > 24 && x < width - 24 && y > 70 && y < height - 90 && projected.z > -1 && projected.z < 1);
      }
      dirty = false;
    }
    frame = requestAnimationFrame(animate);
  }
  function resume() {
    if (!frame && !disposed && !contextLost && inView && !document.hidden) { lastTime = 0; dirty = true; frame = requestAnimationFrame(animate); }
  }
  function onVisibility() {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else resume();
  }
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) { cancelAnimationFrame(frame); frame = 0; }
    else resume();
  });
  intersectionObserver.observe(host);
  document.addEventListener("visibilitychange", onVisibility);
  function onContextLost(event: Event) { event.preventDefault(); contextLost = true; cancelAnimationFrame(frame); frame = 0; callbacks.onError(); }
  canvas.addEventListener("webglcontextlost", onContextLost);
  renderer.render(scene, camera);
  callbacks.onReady();
  resume();

  return {
    setTime(time) { targetNight = time === "night" ? 1 : 0; dirty = true; },
    setLamp(on) { targetLamp = on ? 1 : 0; dirty = true; },
    setMotion(on) { motion = on; controls.enableDamping = on; particles.visible = on; steam.forEach((puff) => { puff.visible = on; }); dirty = true; },
    setAutoRotate(on) { autoRotate = on; dirty = true; },
    focus(id) {
      target.copy(focusTargets[id]);
      targetPosition.copy(homePosition).sub(homeTarget).add(target);
      targetZoom = width < 500 ? 1.25 : 1.5;
      transitioning = true;
    },
    zoomBy(factor) { transitioning = false; camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom); camera.updateProjectionMatrix(); dirty = true; },
    rotateBy(angle) {
      transitioning = false;
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta = THREE.MathUtils.clamp(spherical.theta + angle, controls.minAzimuthAngle, controls.maxAzimuthAngle);
      camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
      controls.update(); dirty = true;
    },
    reset() { target.copy(homeTarget); targetPosition.copy(homePosition); targetZoom = 1; transitioning = true; autoRotate = false; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("change", onControlChange);
      controls.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      const usedMaterials = new Set<THREE.Material>();
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
          geometries.add(child.geometry);
          (Array.isArray(child.material) ? child.material : [child.material]).forEach((material) => usedMaterials.add(material));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      usedMaterials.forEach((material) => material.dispose());
      textures.forEach((map) => map.dispose());
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
