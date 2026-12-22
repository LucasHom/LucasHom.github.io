// shapes.ts: the 3D shapes on the experience page, one kind per place.
// Pick a place's shape with `shape:` in src/content/experience.yaml.
// Every shape is about 1.2 units wide and spins around its middle.
//
// TO ADD A SHAPE: add a case to makeShape, and its name to the list in src/content.config.ts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [x: number, y: number];

// an outline with rounded corners
function outline(points: Point[], radius: number) {
  const shape = new THREE.Shape();
  points.forEach((p, i) => {
    const corner = new THREE.Vector2(...p);
    const toward = (q: Point) => {
      const to = new THREE.Vector2(...q).sub(corner);
      return to.setLength(Math.min(radius, to.length() / 2)).add(corner);
    };
    const start = toward(points.at(i - 1)!);
    const end = toward(points[(i + 1) % points.length]);
    if (i === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(corner.x, corner.y, end.x, end.y);
  });
  shape.closePath();
  return shape;
}

// an outline given thickness, with soft edges
function thick(shape: THREE.Shape, depth: number, bevel: number) {
  const flat = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 6,
    curveSegments: 16,
  });
  flat.translate(0, 0, bevel - depth / 2);
  const smooth = toCreasedNormals(flat, 0.6);
  // keep the front and back perfectly flat
  const pos = smooth.getAttribute('position');
  const normal = smooth.getAttribute('normal');
  for (let i = 0; i < pos.count; i += 3) {
    const z = [0, 1, 2].map((k) => pos.getZ(i + k));
    if (Math.max(...z) - Math.min(...z) > 1e-5 || Math.abs(Math.abs(z[0]) - depth / 2) > 1e-4) continue;
    for (let k = 0; k < 3; k++) normal.setXYZ(i + k, 0, 0, Math.sign(z[0]));
  }
  return smooth;
}

// prints the logo square onto each side that faces one of these directions (angles
// around the shape, 0 = front), `middle` up from the center. Everything else gets the plain color.
function print(geometry: THREE.BufferGeometry, angles: number[], size: number, middle = 0) {
  const pos = geometry.getAttribute('position');
  const uv = new Float32Array(pos.count * 2).fill(0.005);   // a corner of the square = plain color
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const face = new THREE.Vector3();
  const sides = angles.map((t) => new THREE.Vector3(Math.sin(t), 0, Math.cos(t)));
  for (let i = 0; i < pos.count; i += 3) {
    [a, b, c].forEach((v, k) => v.fromBufferAttribute(pos, i + k));
    face.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
    const side = sides.find((s) => s.dot(face) > 0.8);
    if (!side) continue;
    [a, b, c].forEach((v, k) => {
      uv[(i + k) * 2] = (v.x * side.z - v.z * side.x) / size + 0.5;
      uv[(i + k) * 2 + 1] = (v.y - middle) / size + 0.5;
    });
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geometry;
}

// a four-sided pyramid with soft edges: rounded squares stacked up, smaller toward the top
function pyramid(half: number) {
  const ring = outline([[-half, -half], [half, -half], [half, half], [-half, half]], 0.2).getPoints(8).slice(0, -1);
  const levels = [   // [how big, how high]
    [0, -0.5], [0.9, -0.5], [0.95, -0.49], [0.985, -0.465], [1, -0.42],
    [0.14, 0.5], [0.105, 0.53], [0.055, 0.55], [0, 0.556],
  ];
  const n = ring.length;
  const points = levels.flatMap(([big, high]) => ring.flatMap((p) => [p.x * big, high, -p.y * big]));
  const index: number[] = [];
  for (let l = 0; l < levels.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [l * n + i, l * n + ((i + 1) % n)];
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry.toNonIndexed();
}

const FRONT_BACK = [0, Math.PI];

export function makeShape(kind: string, map: THREE.Texture): THREE.BufferGeometry {
  switch (kind) {
    case 'tile': {
      // a thick rounded square, like the nav icons. A photo can fill its whole front.
      const h = 0.58;
      const square = outline([[-h, h], [h, h], [h, -h], [-h, -h]], 0.34);
      return print(thick(square, 0.44, 0.09), FRONT_BACK, 1.28);
    }
    case 'coin': {
      const circle = new THREE.Shape().absarc(0, 0, 0.64, 0, Math.PI * 2);
      return print(thick(circle, 0.36, 0.07), FRONT_BACK, 1.28);
    }
    case 'hexagon': {
      const hexagon = outline([0, 1, 2, 3, 4, 5].map((i): Point => {
        const t = Math.PI / 2 + (i * Math.PI) / 3;
        return [Math.cos(t) * 0.7, Math.sin(t) * 0.7];
      }), 0.14);
      return print(thick(hexagon, 0.42, 0.07), FRONT_BACK, 1.28);
    }
    case 'pyramid':
      return print(pyramid(0.6), [0, Math.PI / 2, Math.PI, -Math.PI / 2], 1.28, -0.2);
    case 'prism': {
      const R = 0.8;
      const triangle = outline([0, 1, 2].map((i): Point => {
        const t = Math.PI / 2 + (i * Math.PI * 2) / 3;
        return [Math.cos(t) * R, Math.sin(t) * R];
      }), 0.2);
      const geometry = thick(triangle, 1.02, 0.08).rotateX(-Math.PI / 2);   // stand it up
      return print(geometry, [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3], 1.02);
    }
    case 'shield': {
      const shield = new THREE.Shape();
      shield.moveTo(-0.5, 0.54);
      shield.quadraticCurveTo(0, 0.63, 0.5, 0.54);
      shield.quadraticCurveTo(0.55, 0.53, 0.55, 0.47);
      shield.lineTo(0.54, 0.02);
      shield.bezierCurveTo(0.52, -0.33, 0.2, -0.54, 0.05, -0.64);
      shield.quadraticCurveTo(0, -0.67, -0.05, -0.64);
      shield.bezierCurveTo(-0.2, -0.54, -0.52, -0.33, -0.54, 0.02);
      shield.lineTo(-0.55, 0.47);
      shield.quadraticCurveTo(-0.55, 0.53, -0.5, 0.54);
      return print(thick(shield, 0.4, 0.07), FRONT_BACK, 1.28);
    }
    default:
      return new RoundedBoxGeometry(1, 1, 1, 8, 0.14);
  }
}
