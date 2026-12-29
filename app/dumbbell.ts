import * as THREE from "three";

type Profile = [radius: number, y: number, exposure?: number][];
const tau = 2 * Math.PI;

function texture(pixels: Uint8Array, size: number) {
  const map = new THREE.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function rubberMaterial() {
  // Build a repeatable tile with chalky patches, fine pores and short skid marks.
  let seed = 3961;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const size = 256;
  const count = size * size;
  const wear = new Float32Array(count);
  for (const step of [64, 16, 4]) {
    const n = size / step;
    const grid = Float32Array.from({ length: n * n }, () => random() - 0.5);
    const sample = (x: number, y: number) => grid[(y % n) * n + (x % n)];
    for (let i = 0; i < count; i++) {
      const u = (i % size) / step;
      const v = Math.floor(i / size) / step;
      const x = Math.floor(u),
        y = Math.floor(v);
      const a = THREE.MathUtils.smoothstep(u - x, 0, 1);
      const b = THREE.MathUtils.smoothstep(v - y, 0, 1);
      const top = THREE.MathUtils.lerp(sample(x, y), sample(x + 1, y), a);
      const bottom = THREE.MathUtils.lerp(
        sample(x, y + 1),
        sample(x + 1, y + 1),
        a,
      );
      wear[i] += THREE.MathUtils.lerp(top, bottom, b);
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = random() * size,
      y = random() * size;
    const slope = random() - 0.5;
    const length = 6 + random() * 38;
    for (let j = 0; j < length; j++) {
      const row = Math.floor(y + slope * j + size) % size;
      const col = Math.floor(x + j) % size;
      wear[row * size + col] += Math.sin((Math.PI * j) / length) * random() * 2;
    }
  }
  const color = new Uint8Array(count * 4);
  const surface = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const grain = random() - 0.5;
    const pit = random() < 0.018 ? 1 : 0;
    const shade = Math.min(255, 190 + 28 * wear[i] + 50 * grain - 60 * pit);
    color.fill(shade, 4 * i, 4 * i + 3);
    color[4 * i + 3] = 255;
    // Three reads height from red and roughness from green.
    surface[4 * i] = 135 + 105 * grain - 70 * pit;
    surface[4 * i + 1] = Math.min(255, 206 - 26 * wear[i] + 30 * grain);
    surface[4 * i + 3] = 255;
  }
  const grain = texture(surface, size);
  // A second UV set indexes a black-to-white ramp to attenuate reflections
  // as well as diffuse light deep in the creases between the plates.
  const contact = new THREE.DataTexture(
    new Uint8Array([0, 0, 0, 0, 255, 255, 255, 255]),
    2,
    1,
  );
  contact.channel = 1;
  contact.magFilter = contact.minFilter = THREE.LinearFilter;
  contact.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({
    color: 0x23252a,
    map: texture(color, size),
    roughness: 0.68,
    roughnessMap: grain,
    bumpMap: grain,
    bumpScale: 0.105,
    specularIntensity: 0.78,
    specularIntensityMap: contact,
    aoMap: contact,
    vertexColors: true,
  });
}

function gripMaterial() {
  const size = 128;
  const normals = new Uint8Array(size * size * 4);
  const color = new Uint8Array(normals.length);
  const normal = new THREE.Vector3();
  // Crossed cuts leave four sloping facets with a polished flat at each tip.
  const ridge = (x: number) => 1 - 2 * Math.abs(x - Math.round(x));
  const height = (x: number, y: number) =>
    Math.min(0.82, ridge((x + y) / 16), ridge((x - y) / 16));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (size * y + x) * 4;
      normal
        .set(
          height(x - 1, y) - height(x + 1, y),
          height(x, y - 1) - height(x, y + 1),
          1.1,
        )
        .normalize();
      normals[i] = 128 + normal.x * 127;
      normals[i + 1] = 128 + normal.y * 127;
      normals[i + 2] = 128 + normal.z * 127;
      normals[i + 3] = 255;
      color.fill(118 + height(x, y) * 166, i, i + 3);
      color[i + 3] = 255;
    }
  }
  return new THREE.MeshStandardMaterial({
    color: 0xb9bec3,
    metalness: 0.92,
    roughness: 0.38,
    map: texture(color, size),
    normalMap: texture(normals, size),
    vertexColors: true,
  });
}

export function buildDumbbell(
  group: THREE.Group,
  _manager: THREE.LoadingManager,
  compact: boolean,
): void {
  const rubber = rubberMaterial();
  // Fine circumferential machining lines follow the lathed profile, including the washer.
  const brushed = new Uint8Array(256 * 256 * 4);
  for (let y = 0; y < 256; y++) {
    const line = 187 + 27 * Math.sin(y * 17.53) + 14 * Math.cos(y * 7.7);
    for (let x = 0; x < 256; x++) {
      const index = (y * 256 + x) * 4;
      brushed[index] = line;
      brushed[index + 1] = line + 12 * Math.sin(x * 0.16 + y * 61);
      brushed[index + 3] = 255;
    }
  }
  const rings = texture(brushed, 256);
  const steel = new THREE.MeshStandardMaterial({
    roughnessMap: rings,
    bumpMap: rings,
    bumpScale: 0.008,
    color: 0xaeb1b5,
    metalness: 0.96,
    roughness: 0.36,
    vertexColors: true,
  });
  const socket = new THREE.MeshStandardMaterial({
    color: 0x44464a,
    metalness: 0.74,
    roughness: 0.49,
    flatShading: true,
    vertexColors: true,
  });

  function turn(
    parent: THREE.Group,
    profile: Profile,
    material: THREE.Material,
    segments = 72,
    phase = 0,
  ) {
    // Use distance along the profile so a bevel gets the same grain scale as
    // the broad face, irrespective of how many profile points define it.
    let length = 0;
    const distances: number[] = [];
    const points = profile.map(([r, y], i) => {
      if (i) length += Math.hypot(r - profile[i - 1][0], y - profile[i - 1][1]);
      distances.push(length);
      return new THREE.Vector2(r, y);
    });
    const geometry = new THREE.LatheGeometry(points, segments);
    const { position, uv } = geometry.attributes;
    const colors = new THREE.BufferAttribute(
      new Float32Array(position.count * 3),
      3,
    );
    const contact = new THREE.BufferAttribute(
      new Float32Array(position.count * 2),
      2,
    );
    for (let i = 0; i < position.count; i++) {
      const j = i % profile.length;
      const [r, , light = 1] = profile[j];
      const u = uv.getX(i);
      const d = distances[j];
      colors.setXYZ(i, light, light, light);
      if (material === rubber) {
        contact.setXY(i, 0.25 + 0.5 * Math.min(light, 1), 0.5);
        uv.setXY(i, u * 8 + phase, d * 1.4 + phase);
        const angle = tau * u;
        const ripple =
          0.0016 * Math.sin(7 * angle + phase) +
          0.0009 * Math.sin(23 * angle + phase + 12 * d);
        const radius = r + ripple * THREE.MathUtils.smoothstep(r, 0.55, 0.85);
        position.setX(i, radius * Math.sin(angle));
        position.setZ(i, radius * Math.cos(angle));
      } else {
        uv.setXY(i, u * 4, d * (material === steel ? 0.47 : 4.7));
      }
    }
    geometry.setAttribute("color", colors);
    if (material === rubber) geometry.setAttribute("uv1", contact);
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }

  const handle = new THREE.Group();
  group.add(handle);
  turn(
    handle,
    [
      [0.132, -0.94, 0.18],
      [0.132, -0.87, 0.55],
      [0.132, -0.75, 0.92],
      [0.132, -0.743],
      [0.13, -0.74, 0.38],
      [0.13, -0.733, 0.38],
      [0.132, -0.73],
      [0.132, 0.73],
      [0.13, 0.733, 0.38],
      [0.13, 0.74, 0.38],
      [0.132, 0.743],
      [0.132, 0.75, 0.92],
      [0.132, 0.87, 0.55],
      [0.132, 0.94, 0.18],
    ],
    steel,
  );
  turn(
    handle,
    [
      [0.131, -0.72, 0.65],
      [0.136, -0.711, 0.82],
      [0.136, -0.46],
      [0.136, 0.46],
      [0.136, 0.711, 0.82],
      [0.131, 0.72, 0.65],
    ],
    gripMaterial(),
  );

  // The grip runs through the collars on both ends.
  const collarOffset = 0.034;
  handle.scale.set(0.95, 1 + collarOffset / 0.9, 0.95);
  const plateSegments = compact ? 80 : 144;
  for (const side of [-1, 1]) {
    const end = new THREE.Group();
    if (side < 0) end.rotation.z = Math.PI;
    end.position.y = side * collarOffset;
    group.add(end);
    turn(
      end,
      [
        [0.122, 0.899, 0.4],
        [0.143, 0.899, 0.85],
        [0.151, 0.902],
        [0.184, 0.929],
        [0.19, 0.937],
        [0.19, 0.947, 0.77],
        [0.187, 0.95, 0.3],
        [0.195, 0.952, 0.55],
        [0.195, 0.969, 0.15],
      ],
      steel,
    );

    for (const [index, r] of [1, 0.919, 0.835].entries()) {
      function shoulder(sign: number, exposed: boolean, hub: number): Profile {
        const face: Profile = exposed
          ? [
              [hub - 0.015, 0.16, 0.08],
              [hub, 0.16, 0.13],
              [hub + 0.018, 0.159, 0.44],
              [hub + 0.055, 0.158, 0.78],
              [hub + 0.14, 0.157, 0.95],
              [r - 0.195, 0.157],
              [r - 0.17, 0.157],
              [r - 0.164, 0.155, 0.78],
              [r - 0.158, 0.157],
            ]
          : [[0.13, 0.161, 0.04]];
        const edge: Profile = [
          [r - 0.132, 0.16, exposed ? 1 : 0.04],
          [r - 0.092, 0.155, exposed ? 1 : 0.14],
          [r - 0.057, 0.143, exposed ? 1 : 0.34],
          [r - 0.032, 0.124, exposed ? 1 : 0.6],
          [r - 0.015, 0.1, exposed ? 1 : 0.79],
          [r - 0.005, 0.072, exposed ? 1.04 : 0.94],
          [r - 0.001, 0.041, 1.09],
          [r, 0.006, 1.07],
        ];
        return [...face, ...edge].map(([radius, y, light]) => [
          radius,
          sign * y,
          light,
        ]);
      }
      const plate = turn(
        end,
        [
          ...shoulder(-1, index === 0, 0.195),
          [r + 0.0007, 0, 0.94],
          ...shoulder(1, index === 2, 0.28).reverse(),
        ],
        rubber,
        plateSegments,
        index * 1.37 + side * 0.83,
      );
      plate.position.y = 1.12 + index * 0.32;
    }

    // Thin compression washer, turned bevel, and a recessed Allen drive.
    turn(
      end,
      [
        [0.28, 1.915, 0.21],
        [0.28, 1.928, 0.69],
        [0.277, 1.936],
        [0.259, 1.956],
        [0.251, 1.96],
        [0.23, 1.96],
        [0.176, 1.96, 0.8],
        [0.157, 1.96, 0.35],
        [0.152, 1.957, 0.16],
        [0.142, 1.957, 0.12],
        [0.142, 1.964, 0.37],
        [0.15, 1.972, 0.78],
        [0.15, 1.986],
        [0.15, 2.065],
        [0.147, 2.077],
        [0.136, 2.087],
        [0.125, 2.09],
        [0.093, 2.09],
        [0.081, 2.09],
      ],
      steel,
    );
    // Transition from the circular cap to six flat walls at the mouth.
    const lip = turn(
      end,
      [
        [0.081, 2.09],
        [0.074, 2.09],
        [0.066, 2.082, 0.6],
      ],
      steel,
    );
    const position = lip.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      if (i % 3 === 0) continue;
      const a = (((Math.floor(i / 3) % 12) - 6) * tau) / 72;
      const scale = Math.cos(Math.PI / 6) / Math.cos(a);
      position.setX(i, position.getX(i) * scale);
      position.setZ(i, position.getZ(i) * scale);
    }
    turn(
      end,
      [
        [0.066, 2.082],
        [0.066, 2.025, 0.19],
        [0, 2.025, 0.09],
      ],
      socket,
      6,
    );
  }
}
