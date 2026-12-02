import * as THREE from 'three';
import { Renderer } from '../core/Renderer';
import { GameLoop } from '../core/GameLoop';
import { CameraController } from '../camera/CameraController';
import { CAMERA_PRESETS, DEFAULT_CAMERA_MODE } from '../camera/cameraPresets';
import { createEnvironment, GROUND_Y } from '../world/createEnvironment';
import type { Environment } from '../world/createEnvironment';
import { createLevel, LEVEL_1_1 } from '../world/createLevel';
import type { Level } from '../world/createLevel';
import { HUD } from '../ui/HUD';
import { CameraSelector } from '../ui/CameraSelector';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { PhysicsSync } from '../physics/PhysicsSync';
import type { PhysicsEntity } from '../physics/PhysicsSync';
import { PhysicsTestLauncher } from '../physics/PhysicsDebug';
import { PHYSICS_CONFIG } from '../physics/PhysicsConfig';
import { DynamicProjectile } from '../entities/Projectile';
import { createBlockBody } from '../entities/DestructibleBlock';
import { LevelState } from '../gameplay/LevelState';
import { TrajectoryPreview } from '../gameplay/TrajectoryPreview';
import { SlingshotController } from '../gameplay/SlingshotController';

interface TestShot {
  projectile: DynamicProjectile;
  entity: PhysicsEntity;
}

interface CollisionRecord {
  a: string;
  b: string;
  started: boolean;
}

/** Owns the application lifecycle and coordinates the game systems. */
export class GameApp {
  private readonly root: HTMLElement;

  private renderer: Renderer | null = null;
  private scene: THREE.Scene | null = null;
  private cameraController: CameraController | null = null;
  private loop: GameLoop | null = null;
  private environment: Environment | null = null;
  private level: Level | null = null;
  private hud: HUD | null = null;
  private cameraSelector: CameraSelector | null = null;
  private physics: PhysicsWorld | null = null;
  private sync: PhysicsSync | null = null;
  private slingshot: SlingshotController | null = null;
  private launcher: PhysicsTestLauncher | null = null;
  private unsubscribeCollisions: (() => void) | null = null;
  private readonly testShots: TestShot[] = [];
  private readonly collisionLog: CollisionRecord[] = [];
  private launchPoint: THREE.Vector3 | null = null;
  private started = false;

  constructor() {
    const root = document.querySelector<HTMLElement>('#app');
    if (!root) {
      throw new Error('Application root "#app" was not found.');
    }
    this.root = root;
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }
    this.started = true;

    const shell = document.createElement('div');
    shell.className = 'game-shell';

    const viewport = document.createElement('div');
    viewport.className = 'game-viewport';

    const ui = document.createElement('div');
    ui.className = 'game-ui';

    shell.append(viewport, ui);
    this.root.replaceChildren(shell);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xb8e9f7, 85, 260);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 700);
    const renderer = new Renderer(viewport);
    camera.aspect = renderer.aspect;
    camera.updateProjectionMatrix();

    const environment = createEnvironment();
    scene.add(environment.group);

    const level = createLevel(LEVEL_1_1);
    scene.add(level.group);
    level.group.updateMatrixWorld(true);

    const cameraController = new CameraController(
      camera,
      renderer.domElement,
      DEFAULT_CAMERA_MODE,
      renderer.aspect,
    );

    renderer.setResizeHandler((width, height) => {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      cameraController.setAspect(width / height);
    });

    const hud = new HUD(ui, {
      level: LEVEL_1_1.name,
      shots: 0,
      maxShots: LEVEL_1_1.maxShots,
      score: 0,
    });

    const cameraSelector = new CameraSelector(
      ui,
      (mode) => {
        // Never leave a draw hanging across a camera change.
        this.slingshot?.cancelAim();
        cameraController.setMode(mode);
      },
      DEFAULT_CAMERA_MODE,
    );

    const levelState = new LevelState(LEVEL_1_1.maxShots);

    const loop = new GameLoop(
      (delta, elapsed) => {
        // Fixed step: physics first, then mirror its transforms, then animate
        // presentation-only systems. Rendering happens at variable rate.
        this.physics?.step();
        this.sync?.sync();
        environment.update(delta, elapsed);
        cameraController.update(delta);
        this.slingshot?.update(delta);
      },
      () => renderer.render(scene, camera),
    );

    this.renderer = renderer;
    this.scene = scene;
    this.cameraController = cameraController;
    this.environment = environment;
    this.level = level;
    this.hud = hud;
    this.cameraSelector = cameraSelector;
    this.loop = loop;

    let physics: PhysicsWorld;
    try {
      // The world must exist before any physics-dependent entity is created.
      physics = await PhysicsWorld.create();
    } catch (error) {
      this.stop();
      throw error;
    }

    const sync = new PhysicsSync();
    scene.add(sync.root);
    this.physics = physics;
    this.sync = sync;

    const ground = physics.createGround(GROUND_Y);
    sync.register({ label: 'ground', ...ground, dynamic: false });

    for (const piece of level.pieces) {
      if (piece.physics === 'none') {
        continue;
      }
      const dynamic = piece.physics === 'dynamic';
      const block = createBlockBody(physics.rapier, physics.world, {
        object: piece.object,
        kind: piece.kind,
        size: piece.size,
        dynamic,
      });
      sync.register({
        label: piece.kind,
        ...block,
        object: piece.object,
        dynamic,
        attachObject: dynamic,
      });
    }
    sync.sync();

    this.launchPoint = level.projectile.getWorldPosition(new THREE.Vector3());

    const preview = new TrajectoryPreview({
      gravity: new THREE.Vector3(
        PHYSICS_CONFIG.gravity.x,
        PHYSICS_CONFIG.gravity.y,
        PHYSICS_CONFIG.gravity.z,
      ),
      stopY: GROUND_Y + LEVEL_1_1.projectileRadius,
    });

    this.slingshot = new SlingshotController({
      camera,
      domElement: renderer.domElement,
      scene,
      slingshot: level.slingshotModel,
      loadedVisual: level.projectile,
      rapier: physics.rapier,
      world: physics.world,
      sync,
      preview,
      levelState,
      hud,
      cameraController,
      projectileRadius: LEVEL_1_1.projectileRadius,
    });

    this.unsubscribeCollisions = physics.onCollision((event) => {
      const a = sync.getByCollider(event.colliderA)?.label ?? 'unknown';
      const b = sync.getByCollider(event.colliderB)?.label ?? 'unknown';
      this.collisionLog.push({ a, b, started: event.started });
      if (this.collisionLog.length > 200) {
        this.collisionLog.splice(0, this.collisionLog.length - 200);
      }
    });

    if (import.meta.env.DEV) {
      this.launcher = new PhysicsTestLauncher({
        launch: () => this.spawnTestProjectile(),
        reset: () => this.resetPhysicsTest(),
      });
      this.launcher.attach();

      // Dev-only inspection handle for the test harness; never shipped.
      (window as unknown as Record<string, unknown>).__debug = {
        THREE,
        game: this,
        cameraController,
        cameraSelector,
        camera,
        scene,
        level,
        hud,
        loop,
        renderer: renderer.renderer,
        presets: CAMERA_PRESETS,
        physics,
        sync,
        slingshot: this.slingshot,
        levelState,
        physicsConfig: PHYSICS_CONFIG,
        testShots: this.testShots,
        collisionLog: this.collisionLog,
        spawnTestProjectile: () => this.spawnTestProjectile(),
        resetPhysics: () => this.resetPhysicsTest(),
      };
    }

    loop.start();
  }

  stop(): void {
    this.loop?.stop();
    this.loop = null;

    this.launcher?.dispose();
    this.launcher = null;

    for (const shot of this.testShots) {
      this.despawnTestShot(shot);
    }
    this.testShots.length = 0;

    this.slingshot?.dispose();
    this.slingshot = null;

    this.unsubscribeCollisions?.();
    this.unsubscribeCollisions = null;

    // Give synced visuals back to the level so its disposal pass frees them.
    if (this.sync && this.level) {
      this.sync.collectObjects(this.level.group);
    }
    this.sync?.dispose();
    this.sync = null;

    this.physics?.dispose();
    this.physics = null;

    this.cameraSelector?.dispose();
    this.cameraSelector = null;

    this.hud?.dispose();
    this.hud = null;

    this.cameraController?.dispose();
    this.cameraController = null;

    if (this.environment) {
      this.scene?.remove(this.environment.group);
      this.environment.dispose();
      this.environment = null;
    }

    if (this.level) {
      this.scene?.remove(this.level.group);
      this.level.dispose();
      this.level = null;
    }

    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;

    this.root.replaceChildren();
    this.started = false;
  }

  /** Dev-only: fires a physics test shot from the pouch along +X. */
  spawnTestProjectile(): PhysicsEntity | null {
    const physics = this.physics;
    const sync = this.sync;
    if (!physics || !sync || !this.launchPoint) {
      return null;
    }

    const projectile = new DynamicProjectile(physics.rapier, physics.world, {
      position: { x: this.launchPoint.x, y: this.launchPoint.y, z: this.launchPoint.z },
      velocity: PHYSICS_CONFIG.testLauncher.velocity,
    });
    const entity = sync.register({
      label: 'projectile',
      body: projectile.body,
      collider: projectile.collider,
      object: projectile.object,
      dynamic: true,
      attachObject: true,
    });
    sync.sync();

    this.testShots.push({ projectile, entity });
    while (this.testShots.length > PHYSICS_CONFIG.testLauncher.maxProjectiles) {
      const oldest = this.testShots.shift();
      if (oldest) {
        this.despawnTestShot(oldest);
      }
    }
    return entity;
  }

  /** Dev-only: restores the fort and removes every test projectile. */
  resetPhysicsTest(): void {
    const shots = this.testShots.splice(0, this.testShots.length);
    for (const shot of shots) {
      this.despawnTestShot(shot);
    }
    this.collisionLog.length = 0;
    this.slingshot?.reset();
    this.sync?.reset();
  }

  private despawnTestShot(shot: TestShot): void {
    if (!this.physics || !this.sync) {
      return;
    }
    shot.projectile.dispose(this.physics.world);
    this.sync.unregister(shot.entity);
  }
}
