import * as THREE from 'three';

export interface ProceduralTextureSet {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  cobbleMap: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  timberMap: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  roseWindowMap: THREE.CanvasTexture;
  lancetWindowMap: THREE.CanvasTexture;
  carouselCanopyMap: THREE.CanvasTexture;
  iceCrackMap: THREE.CanvasTexture;
  snowBump: THREE.CanvasTexture;
}

let cachedTextures: ProceduralTextureSet | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function makeRepeatTexture(
  canvas: HTMLCanvasElement,
  rx: number,
  ry: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seedStart: number) {
  let s = seedStart;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildStoneMasonry(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = createCanvas(512, 512);
  const [bc, bctx] = createCanvas(512, 512);
  const rand = seededRand(101);

  // Frosted mortar base
  ctx.fillStyle = '#252f3d';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2);
    const offset = (r % 2) * 44;
    let x = -offset;
    while (x < 512) {
      const w = (512 / cols) * (0.78 + rand() * 0.44);
      const y = r * rowH;
      const shade = 62 + Math.floor(rand() * 34);
      const blueTint = 14 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + blueTint})`;
      ctx.fillRect(x + 3, y + 3, w - 6, rowH - 6);

      // Subtle bevel highlight on top edge (frost-kissed stone)
      ctx.fillStyle = `rgba(205, 224, 245, ${0.08 + rand() * 0.14})`;
      ctx.fillRect(x + 3, y + 3, w - 6, 4);

      // Stone grain speckles
      for (let k = 0; k < 18; k++) {
        const gx = x + 4 + rand() * Math.max(4, w - 8);
        const gy = y + 4 + rand() * (rowH - 8);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(10,16,26,0.16)';
        ctx.fillRect(gx, gy, 3 + rand() * 4, 2 + rand() * 3);
      }

      const bVal = 155 + Math.floor(rand() * 70);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + 4, y + 4, w - 8, rowH - 8);

      x += w;
    }
  }

  return {
    map: makeRepeatTexture(c, 2, 2, true),
    bump: makeRepeatTexture(bc, 2, 2, false)
  };
}

function buildCobblestone(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = createCanvas(512, 512);
  const [bc, bctx] = createCanvas(512, 512);
  const rand = seededRand(202);

  // Snow-dusted mortar joints
  ctx.fillStyle = '#9bb4cf';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 14;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 20;
    let x = -offset;
    while (x < 512) {
      const w = 32 + rand() * 20;
      const y = r * rh;
      const v = 56 + Math.floor(rand() * 36);
      ctx.fillStyle = `rgb(${v}, ${v + 10}, ${v + 24})`;
      ctx.beginPath();
      ctx.roundRect(x + 3, y + 3, w - 6, rh - 6, 7);
      ctx.fill();

      const bv = 160 + Math.floor(rand() * 75);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.beginPath();
      bctx.roundRect(x + 4, y + 4, w - 8, rh - 8, 6);
      bctx.fill();
      x += w;
    }
  }

  return {
    map: makeRepeatTexture(c, 4, 4, true),
    bump: makeRepeatTexture(bc, 4, 4, false)
  };
}

function buildTimberPlanks(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = createCanvas(512, 512);
  const [bc, bctx] = createCanvas(512, 512);
  const rand = seededRand(303);

  ctx.fillStyle = '#24150d';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#1a1a1a';
  bctx.fillRect(0, 0, 512, 512);

  const planks = 9;
  const ph = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const baseR = 96 + Math.floor(rand() * 28);
    const baseG = 60 + Math.floor(rand() * 20);
    const baseB = 38 + Math.floor(rand() * 14);
    ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    ctx.fillRect(0, y + 2, 512, ph - 4);

    // Horizontal wood grain streaks
    for (let s = 0; s < 26; s++) {
      const sy = y + 3 + rand() * (ph - 6);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,215,175,0.08)' : 'rgba(20,10,4,0.16)';
      ctx.fillRect(0, sy, 512, 1 + rand() * 2);
    }

    // Subtle vertical joint
    const jx = Math.floor(rand() * 440) + 36;
    ctx.fillStyle = '#1f120a';
    ctx.fillRect(jx, y, 3, ph);

    const bv = 165 + Math.floor(rand() * 50);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(0, y + 3, 512, ph - 6);
    bctx.fillStyle = '#101010';
    bctx.fillRect(jx, y, 4, ph);
  }

  return {
    map: makeRepeatTexture(c, 2, 2, true),
    bump: makeRepeatTexture(bc, 2, 2, false)
  };
}

function buildRoseWindow(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  // Deep cathedral lead backdrop
  ctx.fillStyle = '#151c28';
  ctx.fillRect(0, 0, 512, 512);

  // Outer warm golden halo glow
  const bgGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 240);
  bgGrad.addColorStop(0, '#fff4cf');
  bgGrad.addColorStop(0.28, '#ffc562');
  bgGrad.addColorStop(0.62, '#d44b57');
  bgGrad.addColorStop(0.84, '#2f78c4');
  bgGrad.addColorStop(1, '#182438');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 242, 0, Math.PI * 2);
  ctx.fill();

  // 12 stained-glass petals
  const petalColors = ['#ffd985', '#e04f5f', '#4298db', '#34a889', '#ffad4d', '#d95368'];
  for (let i = 0; i < 12; i++) {
    const a1 = (i / 12) * Math.PI * 2;
    const a2 = ((i + 1) / 12) * Math.PI * 2;
    const am = (a1 + a2) * 0.5;

    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 224, a1 + 0.03, a2 - 0.03);
    ctx.closePath();
    ctx.fill();

    // Inner bright diamond medallion in each petal
    const mx = cx + Math.cos(am) * 145;
    const my = cy + Math.sin(am) * 145;
    ctx.fillStyle = i % 2 === 0 ? '#fff0bd' : '#85d8ff';
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#151c28';
    ctx.lineWidth = 7;
    ctx.stroke();
  }

  // Concentric Gothic lead tracery rings
  ctx.strokeStyle = '#151c28';
  for (const [r, lw] of [
    [234, 14],
    [192, 10],
    [104, 10],
    [54, 9]
  ] as [number, number][]) {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 12 Radial stone mullions
  ctx.lineWidth = 8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
    ctx.lineTo(cx + Math.cos(a) * 238, cy + Math.sin(a) * 238);
    ctx.stroke();
  }

  // Central golden Bethlehem star medallion
  ctx.fillStyle = '#fff6d6';
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#151c28';
  ctx.lineWidth = 7;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildLancetWindow(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ffe8aa');
  grad.addColorStop(0.25, '#ffc15c');
  grad.addColorStop(0.6, '#e68c44');
  grad.addColorStop(1, '#c95c3e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle stained-glass diamond quarries
  ctx.strokeStyle = 'rgba(22, 28, 40, 0.72)';
  ctx.lineWidth = 5;
  for (let y = -256; y < 768; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(256, y);
    ctx.lineTo(0, y + 256);
    ctx.stroke();
  }

  // Accent jewel panes
  const jewels = [
    [128, 96, '#58b4e8'],
    [128, 256, '#e04f5f'],
    [128, 400, '#3ca882']
  ] as [number, number, string][];
  for (const [jx, jy, col] of jewels) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(jx, jy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#161c28';
    ctx.lineWidth = 7;
    ctx.stroke();
  }

  // Heavy outer Gothic frame & central mullion
  ctx.strokeStyle = '#161c28';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 240, 496);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 512);
  ctx.moveTo(0, 170);
  ctx.lineTo(256, 170);
  ctx.moveTo(0, 340);
  ctx.lineTo(256, 340);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildCarouselCanopy(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  const stripes = 16;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#961f2e' : '#e6edf7';
    ctx.fillRect(i * sw, 0, sw, 256);
    // Gold filigree pinstripe between panels
    ctx.fillStyle = '#e0b354';
    ctx.fillRect(i * sw, 0, 3, 256);
  }
  // Snow frosting at the upper peak
  const snowGrad = ctx.createLinearGradient(0, 0, 0, 130);
  snowGrad.addColorStop(0, 'rgba(228, 240, 252, 0.96)');
  snowGrad.addColorStop(0.55, 'rgba(218, 234, 250, 0.65)');
  snowGrad.addColorStop(1, 'rgba(218, 234, 250, 0)');
  ctx.fillStyle = snowGrad;
  ctx.fillRect(0, 0, 512, 135);

  // Scalloped golden trim at bottom edge
  ctx.fillStyle = '#dfb053';
  ctx.fillRect(0, 238, 512, 18);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildIceCracks(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const rand = seededRand(505);

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 260);
  grad.addColorStop(0, '#2a5f8a');
  grad.addColorStop(0.65, '#1e466b');
  grad.addColorStop(1, '#4c7ea8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle frost clouds on the ice
  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 30 + rand() * 75;
    const fg = ctx.createRadialGradient(x, y, 2, x, y, r);
    fg.addColorStop(0, 'rgba(195, 232, 255, 0.16)');
    fg.addColorStop(1, 'rgba(195, 232, 255, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate crystalline frost fracture veins
  ctx.strokeStyle = 'rgba(210, 240, 255, 0.34)';
  for (let i = 0; i < 22; i++) {
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rand() - 0.5) * 90;
      y += (rand() - 0.5) * 90;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return makeRepeatTexture(c, 2, 2, true);
}

function buildSnowBump(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  const rand = seededRand(707);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  // Wind-swept snowdrift ripples
  for (let i = 0; i < 60; i++) {
    const y = rand() * 512;
    const grad = ctx.createLinearGradient(0, y, 512, y + 28);
    grad.addColorStop(0, 'rgba(220,220,220,0.08)');
    grad.addColorStop(0.5, 'rgba(90,90,90,0.08)');
    grad.addColorStop(1, 'rgba(220,220,220,0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, 16 + rand() * 24);
  }

  // Micro crystalline snow glints
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const bright = rand() > 0.5 ? 245 : 95;
    ctx.fillStyle = `rgba(${bright},${bright},${bright},0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }

  return makeRepeatTexture(c, 18, 18, false);
}

export function getProceduralTextures(): ProceduralTextureSet {
  if (cachedTextures) return cachedTextures;
  const stone = buildStoneMasonry();
  const cobble = buildCobblestone();
  const timber = buildTimberPlanks();
  cachedTextures = {
    stoneMap: stone.map,
    stoneBump: stone.bump,
    cobbleMap: cobble.map,
    cobbleBump: cobble.bump,
    timberMap: timber.map,
    timberBump: timber.bump,
    roseWindowMap: buildRoseWindow(),
    lancetWindowMap: buildLancetWindow(),
    carouselCanopyMap: buildCarouselCanopy(),
    iceCrackMap: buildIceCracks(),
    snowBump: buildSnowBump()
  };
  return cachedTextures;
}
