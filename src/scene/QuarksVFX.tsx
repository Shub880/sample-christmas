import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ApplyForce,
  BatchedRenderer,
  Bezier,
  ColorOverLife,
  ColorRange,
  ConstantValue,
  ConeEmitter,
  Gradient,
  IntervalValue,
  ParticleSystem,
  PiecewiseBezier,
  RenderMode,
  SizeOverLife,
  SphereEmitter,
  Vector3 as QVec3,
  Vector4 as QVec4
} from 'three.quarks';
import { scrollState } from '../store/scrollState';

function createSoftGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(255,255,255,0.72)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * GPU-batched three.quarks VFX engine:
 * - Soft luminous alpine snow crystals drifting across the valley
 * - Billowing Midnight Express locomotive steam plumes above the viaduct
 * - Multi-color Grand Finale fireworks bursts in Acts 8-9
 */
export function QuarksVFX() {
  const { scene } = useThree();
  const batchRef = useRef<BatchedRenderer | null>(null);
  const fwGoldRef = useRef<ParticleSystem | null>(null);
  const fwEmeraldRef = useRef<ParticleSystem | null>(null);
  const fwRoseRef = useRef<ParticleSystem | null>(null);

  const glowTex = useMemo(() => createSoftGlowTexture(), []);

  useEffect(() => {
    const batch = new BatchedRenderer();
    batchRef.current = batch;
    scene.add(batch);

    const snowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const steamMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    const fwMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });

    // 1. Quarks Soft Alpine Snowfall
    const snowSystem = new ParticleSystem({
      duration: 10,
      looping: true,
      prewarm: true,
      startLife: new IntervalValue(6, 11),
      startSpeed: new IntervalValue(0.6, 1.8),
      startSize: new IntervalValue(0.18, 0.42),
      startColor: new ColorRange(new QVec4(0.82, 0.92, 1.0, 0.55), new QVec4(1.0, 0.98, 0.94, 0.85)),
      worldSpace: true,
      emissionOverTime: new ConstantValue(38),
      shape: new SphereEmitter({ radius: 52, thickness: 0.9 }),
      material: snowMat,
      renderMode: RenderMode.BillBoard,
      behaviors: [
        new ApplyForce(new QVec3(0.45, -1.65, 0.2), new ConstantValue(1)),
        new SizeOverLife(new PiecewiseBezier([[new Bezier(0.6, 1.0, 1.0, 0.2), 0]]))
      ]
    });
    snowSystem.emitter.position.set(0, 34, 4);
    batch.addSystem(snowSystem as unknown as Parameters<BatchedRenderer['addSystem']>[0]);
    scene.add(snowSystem.emitter);

    // 2. Quarks Billowing Midnight Express Locomotive Steam Plume above Alpine Viaduct
    const steamSystem = new ParticleSystem({
      duration: 5,
      looping: true,
      prewarm: true,
      startLife: new IntervalValue(2.8, 4.8),
      startSpeed: new IntervalValue(1.4, 2.8),
      startSize: new IntervalValue(0.9, 2.2),
      startColor: new ColorRange(new QVec4(0.84, 0.9, 0.98, 0.34), new QVec4(1.0, 0.96, 0.92, 0.22)),
      worldSpace: true,
      emissionOverTime: new ConstantValue(14),
      shape: new ConeEmitter({ radius: 0.7, angle: 0.45 }),
      material: steamMat,
      renderMode: RenderMode.BillBoard,
      behaviors: [
        new ApplyForce(new QVec3(1.1, 0.9, -0.35), new ConstantValue(1)),
        new SizeOverLife(new PiecewiseBezier([[new Bezier(0.4, 1.2, 2.0, 2.8), 0]])),
        new ColorOverLife(
          new Gradient(
            [
              [new QVec3(0.92, 0.96, 1.0), 0],
              [new QVec3(0.76, 0.84, 0.96), 1]
            ],
            [
              [0.32, 0],
              [0.0, 1]
            ]
          )
        )
      ]
    });
    steamSystem.emitter.position.set(-46, 19.6, -48);
    steamSystem.emitter.rotation.set(-Math.PI / 2, 0, 0);
    batch.addSystem(steamSystem as unknown as Parameters<BatchedRenderer['addSystem']>[0]);
    scene.add(steamSystem.emitter);

    // 3. Quarks Grand Finale Festive Fireworks (Champagne Gold, Aurora Emerald, Festive Rose)
    const makeFirework = (pos: [number, number, number], c1: QVec4, c2: QVec4, duration: number) => {
      const ps = new ParticleSystem({
        duration,
        looping: true,
        startLife: new IntervalValue(1.3, 2.2),
        startSpeed: new IntervalValue(5.5, 13.5),
        startSize: new IntervalValue(0.45, 1.15),
        startColor: new ColorRange(c1, c2),
        worldSpace: true,
        emissionOverTime: new ConstantValue(0),
        emissionBursts: [{ time: 0.05, count: new ConstantValue(52), cycle: 1, interval: duration, probability: 1 }],
        shape: new SphereEmitter({ radius: 0.35, thickness: 1 }),
        material: fwMat,
        renderMode: RenderMode.BillBoard,
        behaviors: [
          new ApplyForce(new QVec3(0, -4.6, 0), new ConstantValue(1)),
          new SizeOverLife(new PiecewiseBezier([[new Bezier(1.0, 0.9, 0.45, 0.0), 0]])),
          new ColorOverLife(
            new Gradient(
              [
                [new QVec3(1.0, 1.0, 1.0), 0],
                [new QVec3(1.0, 0.88, 0.65), 1]
              ],
              [
                [1.0, 0],
                [0.0, 1]
              ]
            )
          )
        ]
      });
      ps.emitter.position.set(...pos);
      ps.pause();
      batch.addSystem(ps as unknown as Parameters<BatchedRenderer['addSystem']>[0]);
      scene.add(ps.emitter);
      return ps;
    };

    const fwGold = makeFirework([-14, 44, -54], new QVec4(1.6, 1.25, 0.55, 1), new QVec4(1.8, 1.55, 0.85, 1), 3.1);
    const fwEmerald = makeFirework([18, 47, -50], new QVec4(0.45, 1.55, 1.15, 1), new QVec4(0.75, 1.75, 1.45, 1), 3.7);
    const fwRose = makeFirework([0, 51, -64], new QVec4(1.7, 0.65, 0.85, 1), new QVec4(1.8, 1.1, 0.75, 1), 4.1);

    fwGoldRef.current = fwGold;
    fwEmeraldRef.current = fwEmerald;
    fwRoseRef.current = fwRose;

    return () => {
      [snowSystem, steamSystem, fwGold, fwEmerald, fwRose].forEach((sys) => {
        batch.deleteSystem(sys as unknown as Parameters<BatchedRenderer['deleteSystem']>[0]);
        scene.remove(sys.emitter);
        sys.dispose();
      });
      scene.remove(batch);
      snowMat.dispose();
      steamMat.dispose();
      fwMat.dispose();
      glowTex.dispose();
      batchRef.current = null;
    };
  }, [scene, glowTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const showFireworks = scrollState.progress > 0.79;
    [fwGoldRef.current, fwEmeraldRef.current, fwRoseRef.current].forEach((fw) => {
      if (!fw) return;
      if (showFireworks && fw.paused) fw.play();
      else if (!showFireworks && !fw.paused) fw.pause();
    });
    if (batchRef.current) {
      batchRef.current.update(dt);
    }
  });

  return null;
}
