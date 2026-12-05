import * as THREE from 'three';
import type { ProjectLogoKind } from './projectLogoTypes';

type GlyphPart = {
  name: string;
  shape: THREE.Shape;
  x?: number;
  y?: number;
};

type Glyph = {
  width: number;
  parts: GlyphPart[];
};

type ModelDimensions = {
  axis: 'x' | 'y';
  size: number;
};

const wordmarkDepth = 0.19;

function material(name: string, color: number, metalness = 0.24, roughness = 0.3) {
  return new THREE.MeshPhysicalMaterial({
    name,
    color,
    metalness,
    roughness,
    clearcoat: 0.34,
    clearcoatRoughness: 0.24,
  });
}

function polygonPath(points: readonly [number, number][]) {
  const path = new THREE.Path();
  path.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    path.lineTo(points[index][0], points[index][1]);
  }
  path.closePath();
  return path;
}

function polygonShape(points: readonly [number, number][]) {
  return new THREE.Shape().setFromPoints(
    [...points, points[0]].map(([x, y]) => new THREE.Vector2(x, y)),
  );
}

function makeRoundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const r = Math.min(radius, width / 2, height / 2);
  shape.moveTo(r, 0);
  shape.lineTo(width - r, 0);
  shape.quadraticCurveTo(width, 0, width, r);
  shape.lineTo(width, height - r);
  shape.quadraticCurveTo(width, height, width - r, height);
  shape.lineTo(r, height);
  shape.quadraticCurveTo(0, height, 0, height - r);
  shape.lineTo(0, r);
  shape.quadraticCurveTo(0, 0, r, 0);
  shape.closePath();
  return shape;
}

function makeA(): THREE.Shape {
  const shape = polygonShape([
    [0, 0],
    [0.31, 1],
    [0.56, 1],
    [0.88, 0],
    [0.68, 0],
    [0.6, 0.27],
    [0.28, 0.27],
    [0.21, 0],
  ]);
  shape.holes.push(polygonPath([[0.34, 0.43], [0.55, 0.43], [0.45, 0.76]]));
  return shape;
}

function makeP(): THREE.Shape {
  const shape = polygonShape([
    [0, 0],
    [0.22, 0],
    [0.22, 0.38],
    [0.57, 0.38],
    [0.75, 0.44],
    [0.84, 0.58],
    [0.84, 0.79],
    [0.76, 0.94],
    [0.6, 1],
    [0.22, 1],
    [0, 1],
  ]);
  shape.holes.push(
    polygonPath([
      [0.25, 0.59],
      [0.57, 0.59],
      [0.62, 0.64],
      [0.62, 0.76],
      [0.57, 0.81],
      [0.25, 0.81],
    ]),
  );
  return shape;
}

function makeG(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0.64, 0.74);
  shape.lineTo(0.64, -0.08);
  shape.bezierCurveTo(0.64, -0.33, 0.42, -0.42, 0.17, -0.3);
  shape.lineTo(0.04, -0.23);
  shape.lineTo(0.13, -0.06);
  shape.bezierCurveTo(0.22, -0.15, 0.43, -0.21, 0.44, 0.02);
  shape.lineTo(0.44, 0.07);
  shape.bezierCurveTo(0.31, -0.02, 0.04, 0, 0, 0.27);
  shape.bezierCurveTo(-0.05, 0.64, 0.12, 0.82, 0.34, 0.77);
  shape.bezierCurveTo(0.4, 0.76, 0.46, 0.73, 0.47, 0.67);
  shape.lineTo(0.47, 0.74);
  shape.closePath();

  const counter = new THREE.Path();
  counter.absellipse(0.29, 0.39, 0.14, 0.195, 0, Math.PI * 2, true, 0);
  shape.holes.push(counter);
  return shape;
}

function makeR(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0, 0.72);
  shape.lineTo(0.18, 0.72);
  shape.lineTo(0.18, 0.59);
  shape.bezierCurveTo(0.26, 0.7, 0.36, 0.75, 0.48, 0.73);
  shape.lineTo(0.48, 0.52);
  shape.bezierCurveTo(0.31, 0.55, 0.22, 0.46, 0.22, 0.29);
  shape.lineTo(0.22, 0);
  shape.closePath();
  return shape;
}

function makeC(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0.78, 0.03);
  shape.lineTo(0.17, 0.03);
  shape.quadraticCurveTo(0, 0.03, 0, 0.2);
  shape.lineTo(0, 0.8);
  shape.quadraticCurveTo(0, 0.97, 0.17, 0.97);
  shape.lineTo(0.78, 0.97);
  shape.lineTo(0.78, 0.76);
  shape.lineTo(0.24, 0.76);
  shape.lineTo(0.24, 0.24);
  shape.lineTo(0.78, 0.24);
  shape.closePath();
  return shape;
}

function makeGlyph(character: string): Glyph {
  switch (character) {
    case 'A':
      return { width: 0.88, parts: [{ name: 'a', shape: makeA() }] };
    case 'C':
      return { width: 0.78, parts: [{ name: 'c', shape: makeC() }] };
    case 'E':
      return {
        width: 0.7,
        parts: [
          {
            name: 'e',
            shape: polygonShape([
              [0, 0], [0.7, 0], [0.7, 0.2], [0.22, 0.2], [0.22, 0.4],
              [0.63, 0.4], [0.63, 0.6], [0.22, 0.6], [0.22, 0.8], [0.7, 0.8],
              [0.7, 1], [0, 1],
            ]),
          },
        ],
      };
    case 'G':
      return { width: 0.64, parts: [{ name: 'g', shape: makeG() }] };
    case 'H':
      return {
        width: 0.86,
        parts: [
          {
            name: 'h',
            shape: polygonShape([
              [0, 0], [0.22, 0], [0.22, 0.4], [0.64, 0.4], [0.64, 0],
              [0.86, 0], [0.86, 1], [0.64, 1], [0.64, 0.62], [0.22, 0.62],
              [0.22, 1], [0, 1],
            ]),
          },
        ],
      };
    case 'I':
      return { width: 0.3, parts: [{ name: 'i', shape: makeRoundedRect(0.3, 1, 0.045) }] };
    case 'N':
      return {
        width: 0.88,
        parts: [
          {
            name: 'n',
            shape: polygonShape([
              [0, 0], [0.22, 0], [0.22, 0.63], [0.66, 0], [0.88, 0],
              [0.88, 1], [0.66, 1], [0.66, 0.37], [0.22, 1], [0, 1],
            ]),
          },
        ],
      };
    case 'L':
      return {
        width: 0.7,
        parts: [
          {
            name: 'l',
            shape: polygonShape([
              [0, 0], [0.7, 0], [0.7, 0.2], [0.22, 0.2], [0.22, 1], [0, 1],
            ]),
          },
        ],
      };
    case 'P':
      return { width: 0.84, parts: [{ name: 'p', shape: makeP() }] };
    case 'O': {
      const shape = new THREE.Shape();
      shape.absellipse(0.43, 0.5, 0.43, 0.5, 0, Math.PI * 2, false, 0);
      const counter = new THREE.Path();
      counter.absellipse(0.43, 0.5, 0.2, 0.3, 0, Math.PI * 2, true, 0);
      shape.holes.push(counter);
      return { width: 0.86, parts: [{ name: 'o', shape }] };
    }
    case 'R':
      return { width: 0.48, parts: [{ name: 'r', shape: makeR() }] };
    case 'T':
      return {
        width: 0.82,
        parts: [
          {
            name: 't',
            shape: polygonShape([
              [0, 1], [0.82, 1], [0.82, 0.79], [0.52, 0.79],
              [0.52, 0], [0.3, 0], [0.3, 0.79], [0, 0.79],
            ]),
          },
        ],
      };
    case 'a':
      return { width: 0.88, parts: [{ name: 'a', shape: makeA() }] };
    case 'g':
      return { width: 0.64, parts: [{ name: 'g', shape: makeG() }] };
    case 'i': {
      const dot = new THREE.Shape();
      dot.absellipse(0.12, 0.65, 0.105, 0.105, 0, Math.PI * 2, false, 0);
      return {
        width: 0.24,
        parts: [
          { name: 'i-stem', shape: makeRoundedRect(0.24, 0.49, 0.045) },
          { name: 'i-dot', shape: dot },
        ],
      };
    }
    case 'r':
      return { width: 0.48, parts: [{ name: 'r', shape: makeR() }] };
    default:
      throw new Error(`Unsupported project-logo glyph: ${character}`);
  }
}

function addExtrudedShape(
  group: THREE.Group,
  name: string,
  shape: THREE.Shape,
  surface: THREE.Material,
  options: {
    x?: number;
    y?: number;
    z?: number;
    depth: number;
    bevelSize?: number;
    bevelThickness?: number;
    bevelSegments?: number;
  },
) {
  const depth = options.depth;
  const bevelSize = options.bevelSize ?? 0.025;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: options.bevelSegments ?? 3,
    bevelThickness: options.bevelThickness ?? Math.min(0.04, depth * 0.24),
    bevelSize,
    curveSegments: 12,
  });
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.name = name;
  mesh.position.set(options.x ?? 0, options.y ?? 0, options.z ?? 0);
  group.add(mesh);
  return mesh;
}

function addWord(
  group: THREE.Group,
  text: string,
  surface: THREE.Material | ((character: string, index: number) => THREE.Material),
  options: { depth: number; spacing: number; x?: number; y?: number; z?: number },
) {
  let cursor = options.x ?? 0;
  let index = 0;
  for (const character of text) {
    if (character === ' ') {
      cursor += options.spacing * 2.7;
      continue;
    }
    const glyph = makeGlyph(character);
    const glyphMaterial = typeof surface === 'function' ? surface(character, index) : surface;
    for (const part of glyph.parts) {
      addExtrudedShape(group, `glyph-${index}-${part.name}`, part.shape, glyphMaterial, {
        x: cursor + (part.x ?? 0),
        y: (options.y ?? 0) + (part.y ?? 0),
        z: options.z,
        depth: options.depth,
        bevelSize: Math.min(0.025, options.depth * 0.12),
        bevelThickness: Math.min(0.035, options.depth * 0.2),
        bevelSegments: 2,
      });
    }
    cursor += glyph.width + options.spacing;
    index += 1;
  }
  return cursor - (options.x ?? 0) - options.spacing;
}

function addWordmarkLabel(
  group: THREE.Group,
  text: string,
  surface: THREE.Material,
  scale: number,
  x: number,
  y: number,
  z: number,
) {
  const spacing = 0.18;
  let cursor = x;
  for (const character of text) {
    if (character === ' ') {
      cursor += spacing * scale * 2.5;
      continue;
    }
    const glyph = makeGlyph(character);
    for (const part of glyph.parts) {
      const mesh = addExtrudedShape(group, `label-${text.toLowerCase()}-${character}`, part.shape, surface, {
        x: cursor + (part.x ?? 0) * scale,
        y: y + (part.y ?? 0) * scale,
        z,
        depth: 0.055,
        bevelSize: 0.008,
        bevelThickness: 0.012,
        bevelSegments: 2,
      });
      mesh.scale.set(scale, scale, 1);
    }
    cursor += (glyph.width + spacing) * scale;
  }
}

function addOrganicConnector(group: THREE.Group, surface: THREE.MeshPhysicalMaterial, x: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(-0.02, 0.23, 0.09, 0.27, 0.13, 0.31);
  shape.bezierCurveTo(0.2, 0.45, 0.22, 0.62, 0.2, 0.74);
  shape.bezierCurveTo(0.16, 0.9, 0.31, 0.97, 0.36, 0.82);
  shape.bezierCurveTo(0.44, 0.62, 0.62, 0.55, 0.76, 0.64);
  shape.bezierCurveTo(0.92, 0.76, 1.04, 0.96, 1.02, 1.15);
  shape.bezierCurveTo(0.97, 1.39, 1.17, 1.55, 1.32, 1.34);
  shape.bezierCurveTo(1.48, 1.12, 1.37, 0.94, 1.2, 0.88);
  shape.bezierCurveTo(1.06, 0.83, 1.01, 0.65, 1.02, 0.48);
  shape.bezierCurveTo(1.08, 0.21, 0.8, 0.14, 0.7, 0.36);
  shape.bezierCurveTo(0.63, 0.56, 0.43, 0.62, 0.34, 0.47);
  shape.bezierCurveTo(0.23, 0.31, 0.26, 0.2, 0.24, 0.12);
  shape.bezierCurveTo(0.2, -0.04, 0.01, -0.03, 0, 0.12);
  shape.closePath();
  const mesh = addExtrudedShape(group, 'organic-cyan-n-connector', shape, surface, {
    x,
    y: -0.17,
    z: 0.02,
    depth: 0.24,
    bevelSize: 0.04,
    bevelThickness: 0.045,
    bevelSegments: 4,
  });
  mesh.scale.x = 0.86;
  const positions = mesh.geometry.getAttribute('position');
  const colors: number[] = [];
  const cyan = new THREE.Color(0x14bdeb);
  const indigo = new THREE.Color(0x303cae);
  const color = new THREE.Color();
  for (let index = 0; index < positions.count; index += 1) {
    color.copy(cyan).lerp(indigo, THREE.MathUtils.clamp((positions.getY(index) - 0.35) / 1.1, 0, 1));
    colors.push(color.r, color.g, color.b);
  }
  mesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  surface.color.set(0xffffff);
  surface.vertexColors = true;
}

function makeEaAgri(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'eaagri-wordmark';
  const forest = material('ea-forest-green', 0x075a42, 0.23, 0.28);
  const emerald = material('ea-leaf-green', 0x14865f, 0.2, 0.3);
  const silver = material('agri-silver', 0x8995a3, 0.3, 0.32);

  const first = addWord(group, 'E', forest, { depth: wordmarkDepth, spacing: 0.1, y: 0.02 });
  const second = addWord(group, 'A', emerald, {
    depth: wordmarkDepth,
    spacing: 0.1,
    x: first + 0.08,
    y: 0.02,
  });
  addWord(group, 'Agri', silver, {
    depth: wordmarkDepth,
    spacing: 0.075,
    x: first + second + 0.24,
    y: 0.02,
  });
  normalizeGroup(group, { axis: 'x', size: 8 });
  return group;
}

function makeInntech(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'inntech-wordmark';
  const blue = material('inntech-royal-blue', 0x074ab9, 0.34, 0.27);
  const cyan = material('inntech-organic-cyan', 0x20b7e8, 0.28, 0.24);

  let cursor = addWord(group, 'IN', blue, { depth: wordmarkDepth, spacing: 0.1 });
  const connectorX = cursor + 0.1;
  addOrganicConnector(group, cyan, connectorX);
  cursor = connectorX + 1.23 + 0.1;
  addWord(group, 'TECH', blue, {
    depth: wordmarkDepth,
    spacing: 0.08,
    x: cursor,
  });
  normalizeGroup(group, { axis: 'x', size: 8 });
  return group;
}

function makeGearShape() {
  const toothCount = 8;
  const toothStep = (Math.PI * 2) / toothCount;
  const profile: readonly [number, number][] = [
    [-22.5, 1.02],
    [-15, 1.02],
    [-11, 1.34],
    [11, 1.34],
    [15, 1.02],
  ];
  const points: [number, number][] = [];
  for (let tooth = 0; tooth < toothCount; tooth += 1) {
    for (const [offset, radius] of profile) {
      const angle = (tooth + 0.5) * toothStep + (offset * Math.PI) / 180;
      points.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
  }

  const gear = polygonShape(points);
  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.85, 0, Math.PI * 2, true);
  gear.holes.push(bore);
  return gear;
}

function makeCloud(): THREE.Shape {
  const cloud = new THREE.Shape();
  cloud.moveTo(-0.86, -0.25);
  cloud.bezierCurveTo(-1.03, -0.2, -1.08, 0.02, -0.98, 0.18);
  cloud.bezierCurveTo(-0.89, 0.34, -0.69, 0.41, -0.48, 0.39);
  cloud.bezierCurveTo(-0.4, 0.75, -0.09, 0.94, 0.25, 0.88);
  cloud.bezierCurveTo(0.57, 0.84, 0.77, 0.64, 0.81, 0.38);
  cloud.bezierCurveTo(1.05, 0.39, 1.18, 0.2, 1.14, -0.01);
  cloud.bezierCurveTo(1.11, -0.22, 0.94, -0.34, 0.68, -0.34);
  cloud.lineTo(-0.55, -0.34);
  cloud.bezierCurveTo(-0.69, -0.34, -0.8, -0.31, -0.86, -0.25);
  cloud.closePath();
  return cloud;
}

function addWire(group: THREE.Group, name: string, points: THREE.Vector3[], surface: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.047, 10, false), surface);
  mesh.name = name;
  group.add(mesh);
}

function addTerminal(group: THREE.Group, index: number, x: number, y: number, silver: THREE.Material, cyan: THREE.Material) {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 0.17, 0, Math.PI * 2, false);
  addExtrudedShape(group, `circuit-${index}-silver-terminal`, outer, silver, {
    x,
    y,
    z: 0.22,
    depth: 0.13,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });

  const core = new THREE.Shape();
  core.absarc(0, 0, 0.105, 0, Math.PI * 2, false);
  addExtrudedShape(group, `circuit-${index}-cyan-contact`, core, cyan, {
    x,
    y,
    z: 0.37,
    depth: 0.09,
    bevelSize: 0.018,
    bevelThickness: 0.02,
  });
}

function makeInternalToolApi(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'internal-tool-api-emblem';
  const gearDark = material('gear-edge-navy', 0x031943, 0.43, 0.3);
  const gearBlue = material('gear-enamel-blue', 0x096de0, 0.3, 0.25);
  const ringBlue = material('gear-inner-blue', 0x04336f, 0.36, 0.3);
  const cloudRim = material('cloud-edge-frost', 0xa7caff, 0.12, 0.28);
  const cloudFace = material('cloud-porcelain', 0xf1f6ff, 0.08, 0.24);
  const apiInk = material('api-deep-navy', 0x061a3d, 0.22, 0.28);
  const circuitBlue = material('circuit-blue', 0x1178ee, 0.32, 0.24);
  const terminalSilver = material('terminal-silver', 0xe9f1ff, 0.16, 0.24);

  const gearShape = makeGearShape();
  addExtrudedShape(group, 'gear-shadow-shell', gearShape, gearDark, {
    z: -0.035,
    depth: 0.29,
    bevelSize: 0.045,
    bevelThickness: 0.05,
    bevelSegments: 4,
  });
  addExtrudedShape(group, 'gear-blue-face', gearShape, gearBlue, {
    z: 0.08,
    depth: 0.23,
    bevelSize: 0.035,
    bevelThickness: 0.04,
    bevelSegments: 4,
  });

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.87, 0.035, 10, 96),
    ringBlue,
  );
  innerRing.name = 'gear-inner-rim';
  innerRing.position.z = 0.36;
  group.add(innerRing);

  const cloud = makeCloud();
  const cloudBacking = cloud.clone();
  const rimMesh = addExtrudedShape(group, 'cloud-blue-rim', cloudBacking, cloudRim, {
    y: 0.2,
    z: 0.25,
    depth: 0.17,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 4,
  });
  rimMesh.scale.set(1.035, 1.035, 1);
  addExtrudedShape(group, 'cloud-raised-face', cloud, cloudFace, {
    y: 0.2,
    z: 0.29,
    depth: 0.17,
    bevelSize: 0.03,
    bevelThickness: 0.035,
    bevelSegments: 4,
  });

  addWire(group, 'circuit-left-trace', [
    new THREE.Vector3(-0.55, -0.13, 0.43),
    new THREE.Vector3(-0.55, -0.46, 0.31),
    new THREE.Vector3(-0.57, -0.68, 0.3),
    new THREE.Vector3(-0.58, -0.92, 0.29),
  ], circuitBlue);
  addWire(group, 'circuit-center-trace', [
    new THREE.Vector3(0, -0.28, 0.43),
    new THREE.Vector3(0, -0.55, 0.31),
    new THREE.Vector3(0, -0.84, 0.29),
  ], circuitBlue);
  addWire(group, 'circuit-right-trace', [
    new THREE.Vector3(0.55, -0.13, 0.43),
    new THREE.Vector3(0.55, -0.46, 0.31),
    new THREE.Vector3(0.57, -0.68, 0.3),
    new THREE.Vector3(0.58, -0.92, 0.29),
  ], circuitBlue);
  addTerminal(group, 1, -0.58, -1.02, terminalSilver, circuitBlue);
  addTerminal(group, 2, 0, -1.02, terminalSilver, circuitBlue);
  addTerminal(group, 3, 0.58, -1.02, terminalSilver, circuitBlue);

  const apiScale = 0.73;
  const apiWidth = 0.88 + 0.84 + 0.3 + 0.095 * 2;
  const apiX = -((apiWidth * apiScale) / 2);
  let cursor = apiX;
  for (const character of 'API') {
    const glyph = makeGlyph(character);
    for (const part of glyph.parts) {
      const mesh = addExtrudedShape(group, `api-${part.name}`, part.shape, apiInk, {
        x: cursor + (part.x ?? 0) * apiScale,
        y: 0.015 + (part.y ?? 0) * apiScale,
        z: 0.46,
        depth: 0.13,
        bevelSize: 0.022,
        bevelThickness: 0.028,
        bevelSegments: 3,
      });
      mesh.scale.set(apiScale, apiScale, 1);
    }
    cursor += (glyph.width + 0.095) * apiScale;
  }

  addWordmarkLabel(group, 'INTERNAL TOOL', apiInk, 0.13, -0.79, 0.76, 0.465);
  normalizeGroup(group, { axis: 'y', size: 3 });
  return group;
}

function normalizeGroup(group: THREE.Group, dimensions: ModelDimensions) {
  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(group);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = dimensions.size / size[dimensions.axis];
  const geometry = new THREE.Group();
  geometry.name = `${group.name}-geometry`;
  geometry.add(...group.children);
  geometry.scale.setScalar(scale);
  geometry.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  group.add(geometry);
  group.updateMatrixWorld(true);
}

export function createProjectLogoModel(kind: ProjectLogoKind): THREE.Group {
  switch (kind) {
    case 'eaagri':
      return makeEaAgri();
    case 'inntech-club':
      return makeInntech();
    case 'internal-tool-api':
      return makeInternalToolApi();
  }
}
