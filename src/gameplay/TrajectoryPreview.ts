import * as THREE from 'three';

export interface TrajectoryPreviewOptions {
  maxPoints?: number;
  pointSize?: number;
  /** World gravity acceleration (m/s^2). */
  gravity: THREE.Vector3;
  /** Y at which the preview stops (ground contact height). */
  stopY: number;
}

/**
 * Dotted ballistic preview. It samples the same closed-form trajectory used to
 * launch (p(t) = p0 + v0 t + 0.5 g t^2) so the preview matches the real shot.
 * Geometry is allocated once and reused; only positions change per update.
 */
export class TrajectoryPreview {
  readonly object: THREE.Points;

  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly positions: Float32Array;
  private readonly maxPoints: number;
  private readonly gravity: THREE.Vector3;
  private readonly stopY: number;
  private readonly maxHorizon = 4;

  constructor(options: TrajectoryPreviewOptions) {
    this.maxPoints = options.maxPoints ?? 48;
    this.gravity = options.gravity.clone();
    this.stopY = options.stopY;

    this.positions = new Float32Array(this.maxPoints * 3);
    const colors = new Float32Array(this.maxPoints * 3);
    const near = new THREE.Color(0xffd24a);
    const far = new THREE.Color(0xff4d24);
    const color = new THREE.Color();
    for (let i = 0; i < this.maxPoints; i += 1) {
      const t = this.maxPoints > 1 ? i / (this.maxPoints - 1) : 0;
      color.copy(near).lerp(far, t);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setDrawRange(0, 0);

    this.material = new THREE.PointsMaterial({
      size: options.pointSize ?? 0.26,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      sizeAttenuation: true,
      toneMapped: false,
    });

    this.object = new THREE.Points(this.geometry, this.material);
    this.object.name = 'trajectory-preview';
    this.object.frustumCulled = false;
    this.object.renderOrder = 10;
    this.object.visible = false;
  }

  clear(): void {
    this.geometry.setDrawRange(0, 0);
    this.object.visible = false;
  }

  update(origin: THREE.Vector3, velocity: THREE.Vector3): void {
    const horizon = this.timeToStop(origin, velocity);
    const count = this.maxPoints;
    const step = horizon / (count - 1);
    let visibleCount = 0;

    for (let i = 0; i < count; i += 1) {
      const t = step * i;
      const x = origin.x + velocity.x * t;
      const y = origin.y + velocity.y * t + 0.5 * this.gravity.y * t * t;
      const z = origin.z + velocity.z * t;
      this.positions[i * 3] = x;
      this.positions[i * 3 + 1] = y;
      this.positions[i * 3 + 2] = z;
      visibleCount = i + 1;
      if (i > 0 && y <= this.stopY) {
        break;
      }
    }

    const position = this.geometry.getAttribute('position') as THREE.BufferAttribute;
    position.needsUpdate = true;
    this.geometry.setDrawRange(0, visibleCount);
    this.object.visible = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }

  /** Continuous time for the projectile to fall back to the stop height. */
  private timeToStop(origin: THREE.Vector3, velocity: THREE.Vector3): number {
    const g = -this.gravity.y;
    if (g <= 1e-4) {
      return this.maxHorizon;
    }
    const drop = origin.y - this.stopY;
    const disc = velocity.y * velocity.y + 2 * g * drop;
    const t = disc <= 0 ? this.maxHorizon : (velocity.y + Math.sqrt(disc)) / g;
    return Math.min(this.maxHorizon, Math.max(0.15, t));
  }
}
