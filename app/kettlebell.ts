import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";

const centerY = -0.635;
const faceZ = 0.85;
const { smoothstep, clamp } = THREE.MathUtils;

// Round the intersection of two signed distances, including the inside of the horns.
function union(a: number, b: number, fillet: number) {
  const overlap = Math.max(fillet - Math.abs(a - b), 0);
  return Math.min(a, b) - (overlap * overlap) / (4 * fillet);
}

function casting(material: THREE.MeshStandardMaterial) {
  const n = 96;
  const extent = 1.67;
  const step = (2 * extent) / n;
  const mold = new MarchingCubes(n, material, false, false, 56000);
  mold.isolation = 0;

  // Mirror one horn and half the grip. The third coordinate is the section radius.
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.328, 0.219),
    new THREE.Vector3(0.48, 1.295, 0.224),
    new THREE.Vector3(0.811, 1.17, 0.232),
    new THREE.Vector3(0.974, 0.903, 0.235),
    new THREE.Vector3(0.927, 0.584, 0.237),
    new THREE.Vector3(0.787, 0.319, 0.245),
    new THREE.Vector3(0.56, 0.048, 0.27),
    new THREE.Vector3(0.45, -0.13, 0.283),
  ]).getPoints(40);

  // The axis is planar. Find its nearest point once per column through the mold.
  const axis = new Float32Array(n * n);
  const radii = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    const y = j * step - extent;
    if (y < -0.5) continue;
    for (let i = n / 2; i < n; i++) {
      const x = i * step - extent;
      const index = j * n + i;
      let best = Infinity;
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1],
          b = path[k];
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const t = clamp(
          ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy),
          0,
          1,
        );
        const d = (x - a.x - t * dx) ** 2 + (y - a.y - t * dy) ** 2;
        if (d < best) {
          best = d;
          radii[index] = a.z + t * (b.z - a.z);
        }
      }
      axis[index] = best;
    }
  }

  for (let k = 0; k < n; k++) {
    const z = k * step - extent;
    const z2 = z * z;
    for (let j = 0; j < n; j++) {
      const y = j * step - extent;
      const dy = y - centerY;
      const row = k * n * n + j * n;
      mold.field[row] = -1;
      for (let i = n / 2; i < n; i++) {
        const x = i * step - extent;
        const index = j * n + i;
        const radial2 = x * x + dy * dy;
        const bell = Math.sqrt(radial2 + z2) - 1.024;
        let d = bell;
        if (y >= -0.5 && z2 < 0.36) {
          const horn = Math.sqrt(axis[index] + z2) - radii[index];
          d = union(bell, horn, 0.18);
        }
        // Mill the foot flat, leaving a soft arris. A shallow lip surrounds the die.
        if (y < -1.3) d = -union(-d, y + 1.47, 0.066);
        if (z > 0.72) {
          const r = Math.sqrt(radial2);
          const lip = smoothstep(r, 0.47, 0.535) * 0.036;
          d = -union(-d, faceZ + lip - z, 0.036);
        }
        mold.field[row + i] = mold.field[row + n - i] = -d;
      }
    }
  }
  mold.update();

  // Keep just the indexed surface. Release the scalar field and spare dynamic capacity.
  const indices = mold.indexArray.slice(0, mold.geometry.drawRange.count);
  let count = 0;
  for (let i = 0; i < indices.length; i++)
    count = Math.max(count, indices[i] + 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  const positions = mold.positionArray.slice(0, count * 3);
  const normals = mold.normalArray.slice(0, count * 3);
  const colors = new Float32Array(count * 3);
  const dieUV = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
  for (let i = 0; i < count * 3; i += 3) {
    const x = positions[i] * extent;
    const y = positions[i + 1] * extent;
    const z = positions[i + 2] * extent;
    // The Blender occlusion bake covers the one-unit square around the front die.
    dieUV.setXY(i / 3, x + 0.5, y - centerY + 0.5);
    // Small mold irregularities, fading out on the machined foot and marking.
    const warp =
      smoothstep(y, -1.47, -1.37) *
      (1 - smoothstep(z, 0.78, faceZ)) *
      (0.0026 * Math.sin(x * 13 + y * 8) * Math.cos(z * 14 - y * 11) +
        0.0012 * Math.sin(x * 30 + z * 17) * Math.sin(y * 27 - x * 8));
    positions[i] = x + warp * normals[i];
    positions[i + 1] = y + warp * normals[i + 1];
    positions[i + 2] = z + warp * normals[i + 2];
    const throat =
      (1 - smoothstep(Math.abs(z), 0.06, 0.44)) *
      (1 - smoothstep(Math.abs(x), 0.42, 0.8)) *
      (1 - smoothstep(Math.abs(y - 0.53), 0.2, 0.62));
    const shade =
      (1 - 0.48 * throat) * (0.56 + 0.44 * smoothstep(y, -1.47, -1.33));
    colors.fill(shade, i, i + 3);
  }
  geometry.setAttribute("uv", dieUV);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  mold.geometry.dispose();
  return geometry;
}

// Separate scales of sand grain and the occasional deeper casting pit.
function powderCoat() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 1641;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = random() * 255;
    pixels[i + 1] = random() * 255;
    pixels[i + 2] = random() > 0.988 ? 255 : 0;
    pixels[i + 3] = 255;
  }
  const grain = new THREE.DataTexture(pixels, size, size);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;

  const iron = new THREE.MeshStandardMaterial({
    color: 0x26272a,
    roughness: 0.59,
    metalness: 0.38,
    vertexColors: true,
    map: grain,
    bumpMap: grain,
    bumpScale: 0.16,
  });

  // Object-space projections keep the grain continuous around the grip and fillets.
  // The paint follows the surface, including pits and slightly ragged masking edges.
  iron.onBeforeCompile = (shader) => {
    const varyings = "varying vec3 vCastPoint; varying vec3 vCastNormal;\n";
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
       vCastPoint = position;
       vCastNormal = normal;`,
      );
    shader.fragmentShader =
      varyings +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
        vec3 p = vCastPoint;
        vec3 w = pow(abs(vCastNormal), vec3(4.0));
        w /= max(0.001, w.x + w.y + w.z);
        vec3 grain = texture2D(map, p.yz * 0.85).rgb * w.x
                   + texture2D(map, p.xz * 0.85).rgb * w.y
                   + texture2D(map, p.xy * 0.85).rgb * w.z;
        float sand = grain.r - 0.5;
        float pits = grain.b;
        float mottling = texture2D(map, (p.xy + p.z * vec2(.37, .53)) * .082).g - .5;
        float polish = smoothstep(1.0, 1.33, p.y) * (1.0 - smoothstep(.3, .72, abs(p.x)));
        float along = dot(vec2(abs(p.x) - .77, p.y - .41), vec2(.59, .81));
        float edge = abs(along + .009 * sand + .008 * mottling);
        float aa = max(.001, fwidth(along));
        float paint = (1.0 - smoothstep(.062-aa, .062+aa, edge)) * smoothstep(.32, .5, abs(p.x));
        paint *= 1.0 - smoothstep(.18, .65, pits + .19 * abs(mottling));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.99, .56, .012), paint);
        diffuseColor.rgb *= 1.0 + .48 * sand + .14 * mottling - .6 * pits + .19 * polish;
        float dieRadius = length(vec2(p.x, p.y + ${-centerY}));
        float groove = (1.0 - smoothstep(.001, .021, abs(dieRadius - .483))) * step(.8, p.z);
        diffuseColor.rgb *= 1.0 - .78 * groove;
      `,
        )
        .replace(
          "#include <aomap_fragment>",
          `
        if (vCastPoint.z > .8) {
          #include <aomap_fragment>
        }
      `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `
        float roughnessFactor = roughness + .20 * (grain.g - .5) + .075 * mottling
                              - .13 * polish - .09 * paint + .13 * groove;
      `,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `
        float metalnessFactor = mix(metalness, .12, paint);
      `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
        float height = bumpScale * (sand + .44 * mottling - 1.5 * pits - .72 * groove);
        vec2 slope = vec2(dFdx(height), dFdy(height)) * (1.0 - .45 * polish);
        normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);
      `,
        );
  };
  return iron;
}

// Custom outlines for the foundry mark. The beveled strokes stand proud of the
// recessed face, with darker roots and a lighter, rubbed graphite finish on top.
function weightMark() {
  const one = new THREE.Shape();
  one.moveTo(-0.299, 0.238);
  one.lineTo(-0.19, 0.337);
  one.lineTo(-0.103, 0.337);
  one.lineTo(-0.103, -0.083);
  one.lineTo(-0.205, -0.083);
  one.lineTo(-0.205, 0.211);
  one.lineTo(-0.299, 0.142);
  one.closePath();

  const six = new THREE.Shape();
  six.moveTo(0.285, 0.225);
  six.bezierCurveTo(0.274, 0.39, 0.005, 0.401, 0.002, 0.186);
  six.lineTo(0.002, 0.057);
  six.bezierCurveTo(0.002, -0.148, 0.299, -0.141, 0.299, 0.047);
  six.bezierCurveTo(0.299, 0.164, 0.206, 0.211, 0.101, 0.159);
  six.lineTo(0.101, 0.2);
  six.bezierCurveTo(0.101, 0.281, 0.188, 0.284, 0.192, 0.225);
  six.closePath();
  const hole = new THREE.Path();
  hole.absellipse(0.15, 0.047, 0.053, 0.065, 0, Math.PI * 2, false, 0);
  six.holes.push(hole);

  const k = new THREE.Shape();
  k.moveTo(-0.164, -0.17);
  k.lineTo(-0.124, -0.17);
  k.lineTo(-0.124, -0.235);
  k.lineTo(-0.069, -0.17);
  k.lineTo(-0.022, -0.17);
  k.lineTo(-0.08, -0.24);
  k.lineTo(-0.019, -0.333);
  k.lineTo(-0.067, -0.333);
  k.lineTo(-0.108, -0.271);
  k.lineTo(-0.124, -0.29);
  k.lineTo(-0.124, -0.333);
  k.lineTo(-0.164, -0.333);
  k.closePath();

  const g = new THREE.Shape();
  g.moveTo(0.16, -0.221);
  g.bezierCurveTo(0.151, -0.134, 0.02, -0.149, 0.02, -0.238);
  g.lineTo(0.02, -0.267);
  g.bezierCurveTo(0.02, -0.36, 0.128, -0.345, 0.162, -0.313);
  g.lineTo(0.162, -0.245);
  g.lineTo(0.094, -0.245);
  g.lineTo(0.094, -0.274);
  g.lineTo(0.123, -0.274);
  g.lineTo(0.123, -0.295);
  g.bezierCurveTo(0.086, -0.311, 0.062, -0.297, 0.062, -0.266);
  g.lineTo(0.062, -0.238);
  g.bezierCurveTo(0.062, -0.198, 0.107, -0.187, 0.12, -0.221);
  g.closePath();

  const mark = new THREE.ExtrudeGeometry([one, six, k, g], {
    depth: 0.026,
    bevelSize: 0.009,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 8,
  });
  const pos = mark.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const shade = 0.24 + 2.45 * smoothstep(pos.getZ(i), 0.012, 0.038);
    colors.fill(shade, 3 * i, 3 * i + 3);
  }
  mark.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  mark.getAttribute("uv").array.fill(0);
  mark.translate(0, centerY, faceZ - 0.003);
  return mark;
}

export function buildKettlebell(
  group: THREE.Group,
  manager: THREE.LoadingManager,
): void {
  const iron = powderCoat();
  iron.aoMap = new THREE.TextureLoader(manager).load("/kettlebell-ao.png");
  group.add(
    new THREE.Mesh(casting(iron), iron),
    new THREE.Mesh(weightMark(), iron),
  );
}
