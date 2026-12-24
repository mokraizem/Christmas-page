import {
  AmbientLight, BufferGeometry, Color, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry,
  LineBasicMaterial, LineLoop, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Points, ShaderMaterial, Vector2, Vector3, Vector4,
} from 'three';
import { animate } from 'animejs';
import { getInstances } from 'animejs/adapters/three';
import type { Hung } from '../core/state';
import { ornament3d, paint, starGeometry } from './ornament';

export interface TreeLook {
  height: number;
  tiers: number;
  /** Half width at the foot, as a share of the height. */
  spread: number;
  light: string;
  dark: string;
  sun: number;
  /** Colour of a bulb that is off. */
  out: string;
}

export interface Bulb {
  at: Vector3;
  /** 0 at the lowest bulb, 1 at the top one. */
  order: number;
  hue: Color;
  lit: boolean;
}

const viewport = new Vector4();

/** A fir made of folded paper cones, with a string of lights on the edge of each. */
export class Tree extends Group {
  readonly needles: Mesh;
  readonly lights: InstancedMesh;
  readonly bulbs: Bulb[] = [];
  readonly hangings = new Group();
  readonly star: Mesh<BufferGeometry, MeshLambertMaterial>;
  readonly tip: number;
  private readonly out: Color;
  private readonly rims: { r: number; y: number }[] = [];
  private readonly glow = { reach: { value: -1 }, warm: { value: new Color('#f2b441') }, amount: { value: 0.0 } };
  private readonly halo: Points<BufferGeometry, ShaderMaterial>;

  constructor(
    readonly look: TreeLook,
    private readonly wake: () => void,
  ) {
    super();
    this.out = new Color(look.out);
    const { height: H, tiers, spread } = look;
    const points: number[] = [];
    const nearRim: number[] = [];
    const step = 0.75 / tiers;
    let tip = 0;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const r = H * (spread - (spread - 0.08) * t);
      const y0 = H * (0.1 + step * i);
      const rise = i < tiers - 1 ? H * step * (2.15 - 0.36 * t) : H * 0.21;
      this.rims.push({ r, y: y0 });
      tip = y0 + rise;
      const folds = Math.max(12, 28 - Math.round(16 * t));
      const corner = (k: number): [number, number, number] => {
        const angle = i * 0.37 + (k / folds) * Math.PI * 2;
        const out = k % 2 ? r : r * 0.8;
        return [out * Math.sin(angle), y0 - (k % 2 ? rise * 0.1 : 0), out * Math.cos(angle)];
      };
      for (let k = 0; k < folds; k++) {
        const a = corner(k);
        const b = corner((k + 1) % folds);
        points.push(...a, ...b, 0, y0 + rise, 0);
        nearRim.push(1, 1, 0);
        points.push(...b, ...a, 0, y0 + rise * 0.3, 0); // underside
        nearRim.push(0.25, 0.25, 0);
      }
    }
    this.tip = tip;
    const cone = new BufferGeometry();
    cone.setAttribute('position', new Float32BufferAttribute(points, 3));
    cone.setAttribute('nearRim', new Float32BufferAttribute(nearRim, 1));
    cone.computeVertexNormals();
    cone.computeBoundingSphere();
    const paper = new MeshLambertMaterial({ color: look.light, emissive: look.dark });
    // Lit bulbs warm the paper around them, up to the height the lights have reached.
    paper.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uReach: this.glow.reach, uWarm: this.glow.warm, uAmount: this.glow.amount });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float nearRim;\nvarying float vRim;\nvarying float vHeight;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRim = nearRim;\nvHeight = position.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vRim;\nvarying float vHeight;\nuniform float uReach;\nuniform float uAmount;\nuniform vec3 uWarm;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float lit = 1.0 - smoothstep(uReach - 0.5, uReach + 0.3, vHeight);
          totalEmissiveRadiance += (vec3(0.012, 0.075, 0.034) * (0.35 + vRim * 0.65) + uWarm * vec3(0.30, 0.27, 0.16) * pow(vRim, 3.0)) * uAmount * lit;`,
        );
    };
    this.needles = new Mesh(cone, paper);
    const trunk = new Mesh(new CylinderGeometry(H * 0.03, H * 0.036, H * 0.16, 9).translate(0, H * 0.08, 0), paint('#5a3324'));
    this.star = new Mesh(starGeometry(H * 0.055, H * 0.024, H * 0.016), new MeshLambertMaterial({ color: '#f2b441', emissive: '#7a4d10' }));
    this.star.position.y = tip + H * 0.02;
    this.add(this.needles, trunk, this.star, this.hangings);

    // Lights
    const wire = new LineBasicMaterial({ color: look.dark });
    this.rims.forEach(({ r, y }, i) => {
      const count = Math.max(8, Math.round((r / H) * 72));
      const loop: Vector3[] = [];
      for (let k = 0; k < count; k++) {
        const angle = (k / count) * Math.PI * 2 + i * 0.5;
        const at = new Vector3(Math.sin(angle) * r * 0.97, y + H * 0.004 * Math.sin(k * 2.1 + i), Math.cos(angle) * r * 0.97);
        this.bulbs.push({ at, order: (i + k / count) / this.rims.length, hue: new Color('#f2b441'), lit: false });
        loop.push(at.clone().setY(at.y + H * 0.004));
        const next = ((k + 0.5) / count) * Math.PI * 2 + i * 0.5;
        loop.push(new Vector3(Math.sin(next) * r * 0.96, y - H * 0.012, Math.cos(next) * r * 0.96));
      }
      this.add(new LineLoop(new BufferGeometry().setFromPoints(loop), wire));
    });
    const b = H * 0.0088;
    const bulbShape = new LatheGeometry([[0, -3], [0.75, -2.2], [1.1, -1.1], [0.75, 0], [0.6, 0.6], [0, 0.6]].map(([x, y]) => new Vector2(x! * b, y! * b)), 9);
    this.lights = new InstancedMesh(bulbShape, new MeshBasicMaterial(), this.bulbs.length);
    const matrix = new Matrix4();
    this.bulbs.forEach(({ at }, i) => {
      this.lights.setMatrixAt(i, matrix.makeTranslation(at));
      this.lights.setColorAt(i, this.out);
    });
    this.lights.computeBoundingSphere();
    this.add(this.lights);

    const rings = new BufferGeometry().setFromPoints(this.bulbs.map(({ at }) => at.clone().setY(at.y - b * 1.4)));
    rings.setAttribute('hue', new Float32BufferAttribute(new Float32Array(this.bulbs.length * 3), 3));
    rings.setAttribute('on', new Float32BufferAttribute(new Float32Array(this.bulbs.length), 1));
    this.halo = new Points(
      rings,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uSize: { value: 0 } },
        vertexShader: `
          attribute vec3 hue; attribute float on; varying vec3 vHue; varying float vOn; uniform float uSize;
          void main() {
            vHue = hue; vOn = on;
            vec4 p = modelViewMatrix * vec4(position, 1.0);
            p.z += ${(H * 0.03).toFixed(3)};
            gl_Position = projectionMatrix * p;
            gl_PointSize = on * uSize * projectionMatrix[1][1] / -p.z;
          }`,
        // Two flat discs, not a blur
        fragmentShader: `
          varying vec3 vHue; varying float vOn;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            if (d > 1.0 || vOn < 0.01) discard;
            gl_FragColor = vec4(vHue, d > 0.58 ? 0.10 : 0.22);
            #include <colorspace_fragment>
          }`,
      }),
    );
    this.halo.frustumCulled = false;
    this.halo.onBeforeRender = (gl) => {
      gl.getCurrentViewport(viewport);
      this.halo.material.uniforms.uSize!.value = H * 0.062 * viewport.w * 0.5 * this.haloSize;
    };
    this.add(this.halo);
  }

  /** 0 hides the discs of light, as in daylight. */
  haloSize = 1;

  static lights(look: TreeLook): Group {
    const sun = new DirectionalLight('#ffffff', look.sun);
    sun.position.set(-5.5, 5.5, 7);
    return new Group().add(sun, new AmbientLight('#ffffff', look.sun * 0.12));
  }

  /** Warm light on the paper: how strong, and up to which share of the height. */
  warm(amount: number, reach = 1): void {
    this.glow.amount.value = amount;
    this.glow.reach.value = this.tip * reach + (reach >= 1 ? 1 : 0);
    this.wake();
  }
  warmHue(colour: string, seconds = 0.8): void {
    const to = new Color(colour);
    animate(this.glow.warm.value, { r: to.r, g: to.g, b: to.b, duration: seconds * 1000, ease: 'out(2)', onUpdate: this.wake });
  }

  /** Turns bulbs on or off, one after another if `delay` says so. */
  switch(which: number[], lit: boolean, options: { hue?: string; delay?: (index: number) => number; quick?: boolean } = {}): void {
    if (!which.length) return;
    const all = getInstances(this.lights);
    const hues = this.halo.geometry.getAttribute('hue') as Float32BufferAttribute;
    const on = this.halo.geometry.getAttribute('on') as Float32BufferAttribute;
    for (const i of which) {
      const bulb = this.bulbs[i]!;
      bulb.lit = lit;
      if (options.hue) bulb.hue = new Color(options.hue);
      const colour = lit ? bulb.hue : this.out;
      const after = options.delay?.(i) ?? 0;
      const light = { on: on.getX(i) };
      const target = all[i]!;
      hues.setXYZ(i, bulb.hue.r, bulb.hue.g, bulb.hue.b);
      hues.needsUpdate = true;
      if (options.quick) {
        this.lights.setColorAt(i, colour);
        this.lights.instanceColor!.needsUpdate = true;
        on.setX(i, lit ? 1 : 0);
        on.needsUpdate = true;
        continue;
      }
      animate(target, {
        color: `#${colour.getHexString()}`,
        scale: lit ? [1.5, 1] : 1,
        delay: after,
        duration: lit ? 320 : 160,
        ease: 'out(3)',
        onUpdate: this.wake,
      });
      animate(light, {
        on: lit ? 1 : 0,
        delay: after,
        duration: lit ? 260 : 120,
        ease: 'out(2)',
        onUpdate: () => {
          on.setX(i, light.on);
          on.needsUpdate = true;
        },
      });
    }
    this.wake();
  }

  private readonly winks: { i: number; age: number; life: number }[] = [];
  private readonly shade = new Color();
  /** Now and then a lit bulb dims and comes back. Call it every frame. */
  twinkle(delta: number, share = 0.16): void {
    const on = this.halo.geometry.getAttribute('on') as Float32BufferAttribute;
    const most = Math.round(this.bulbs.length * share);
    if (this.winks.length < most) {
      const i = Math.floor(Math.random() * this.bulbs.length);
      if (this.bulbs[i]!.lit && on.getX(i) === 1) this.winks.push({ i, age: 0, life: 0.7 + Math.random() * 1.1 });
    }
    if (!this.winks.length) return;
    for (let k = this.winks.length - 1; k >= 0; k--) {
      const wink = this.winks[k]!;
      const bulb = this.bulbs[wink.i]!;
      wink.age += delta;
      const done = wink.age >= wink.life;
      const light = done ? 1 : 1 - 0.8 * Math.sin((wink.age / wink.life) * Math.PI);
      // Somebody switched it off meanwhile: leave it to them.
      if (bulb.lit) {
        this.lights.setColorAt(wink.i, this.shade.copy(this.out).lerp(bulb.hue, light));
        on.setX(wink.i, light);
      }
      if (done || !bulb.lit) this.winks.splice(k, 1);
    }
    this.lights.instanceColor!.needsUpdate = true;
    on.needsUpdate = true;
    this.wake();
  }

  hang(item: Hung): Group {
    const piece = ornament3d(item.kind, item.colour);
    const size = this.look.height * 0.026 * item.size;
    piece.scale.setScalar(size);
    piece.position.set(...item.at);
    piece.rotation.y = Math.atan2(item.at[0], item.at[2]);
    piece.userData.item = item;
    this.hangings.add(piece);
    this.wake();
    return piece;
  }

  /** A place on the edge of a branch: tier 0 is the lowest. */
  branch(tier: number, angle: number): [number, number, number] {
    const { r, y } = this.rims[tier]!;
    const H = this.look.height;
    return [r * 1.0 * Math.sin(angle), y - H * (tier ? 0.045 : 0.015), r * 1.0 * Math.cos(angle)];
  }
}
