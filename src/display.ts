import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

export function artwork(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Draw the phosphor layer separately from the curved glass so it can look around.
export function display() {
  const width = 640, height = 448;
  const map = artwork(width, height, () => {});
  // This texture is uploaded again while the CRT image is moving. Generating
  // mipmaps for every upload wastes GPU time; linear filtering is sufficient
  // at the monitor's native display size.
  map.generateMipmaps = false;
  map.minFilter = LinearFilter;
  map.magFilter = LinearFilter;
  map.anisotropy = 1;

  const ctx = map.image.getContext('2d')!;
  const bg = ctx.createRadialGradient(320, 230, 0, 320, 230, 352);
  bg.addColorStop(0, '#163d81');
  bg.addColorStop(.6, '#0b265a');
  bg.addColorStop(.88, '#081938');
  bg.addColorStop(1, '#040e26');

  // Reflection and scanlines never change. Rasterize them once instead of
  // issuing 113 Canvas2D drawing operations for every animated CRT frame.
  const phosphor = document.createElement('canvas');
  phosphor.width = width;
  phosphor.height = height;
  const phosphorContext = phosphor.getContext('2d')!;
  const reflection = phosphorContext.createLinearGradient(80, 0, 280, 338);
  reflection.addColorStop(0, '#d9eeff57');
  reflection.addColorStop(.4, '#b6e5ff0c');
  reflection.addColorStop(.405, '#aadaff00');
  reflection.addColorStop(1, '#5178ad12');
  phosphorContext.fillStyle = reflection;
  phosphorContext.fillRect(0, 0, width, height);
  phosphorContext.fillStyle = '#0113363f';
  for (let i = 0; i < height; i += 4) phosphorContext.fillRect(0, i, width, 1.5);

  const heart = ['0110110','1111111','1111111','0111110','0011100','0001000'];
  const happy = ['0011100','0111110','1100011','1100011'];
  const star = ['0001000','0011100','0011100','1111111','0011100','0011100','0001000'];
  const eye = ['0110','1111','1111','1111','1111','1111','0110'];
  const smile = ['1100000000011','0110000000110','0011111111100','0001111111000'];
  function pixels(rows: string[], x: number, y: number, size: number) {
    ctx.beginPath();
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        if (row[j] === '1') ctx.rect(x + (j - row.length / 2) * size, y + (i - rows.length / 2) * size, size, size);
      }
    });
    ctx.shadowBlur = 34;
    ctx.fill();
    ctx.shadowBlur = 9;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  const mail = ['111111111111111','110000000000011','101100000001101','100011000110001','100000111000001','100000000000001','100000000000001','100000000000001','111111111111111'];
  const profile = ['0001111000','0011111100','0011111100','0001111000','0000000000','0111111110','1111111111','1111111111'];
  const tools = ['001000100','011000110','110010011','100010001','110010011','011000110','001000100'];
  const book = ['00000100000','00011111000','01111111110','11111111111','00111111101','00111111101','00011111001'];
  const symbols = [profile, tools, book, mail];
  const expressions = [eye, heart, happy, star];
  const closed = ['1111'];
  const outgoing = document.createElement('canvas');
  outgoing.width = width;
  outgoing.height = height;
  const outgoingContext = outgoing.getContext('2d')!;
  let dissolveDuration = 0;
  let currentPicture: HTMLImageElement | undefined;
  let currentIcon = -1;
  let dissolveStart: number | undefined;
  let lastX = 0, lastY = 0, lastHeight = 0, lastMood = -1, lastBlink = false;
  function draw(x: number, y: number, mood: number, blink: boolean, picture?: HTMLImageElement, icon = -1, offset = 0, time = performance.now()) {
    const h = picture?.complete && picture.naturalWidth ? Math.max(height, width * picture.naturalHeight / picture.naturalWidth) : 0;
    const dx = Math.round(x * 46), dy = picture ? Math.round((height - h) * offset) : Math.round(y * 36);
    if (picture !== currentPicture || icon !== currentIcon) {
      // Capture the composite so reversing direction can continue from the current frame.
      if (lastMood >= 0) {
        outgoingContext.drawImage(ctx.canvas, 0, 0);
        dissolveStart = time;
        dissolveDuration = picture || currentPicture ? 360 : 220;
      }
      currentPicture = picture;
      currentIcon = icon;
    } else if (dissolveStart === undefined) {
      if (icon >= 0 || (picture && dy === lastY && h === lastHeight)) return false;
      if (!picture && dx === lastX && dy === lastY && mood === lastMood && blink === lastBlink) return false;
    }
    lastX = dx;
    lastY = dy;
    lastHeight = h;
    lastMood = mood;
    lastBlink = blink;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    if (picture) {
      if (h) ctx.drawImage(picture,0,dy,width,h);
    } else if (icon>=0) {
      ctx.fillStyle = '#80efff';
      ctx.shadowColor = '#459aff';
      pixels(symbols[icon],320,224,icon===3?26:34);
    } else {
      ctx.save();
      ctx.translate(320 + dx, 224 + dy);
      ctx.shadowColor = mood === 1 ? '#ff427d' : '#1d9cff';
      ctx.fillStyle = mood === 1 ? '#ff93ba' : '#82ebff';
      const eyes = blink ? closed : expressions[mood];
      pixels(eyes, -117, -44, mood ? 17 : 16);
      pixels(eyes, 117, -44, mood ? 17 : 16);
      ctx.fillStyle = '#82ebff';
      ctx.shadowColor = '#1d9cff';
      pixels(smile, 0, 79, 15);
      ctx.restore();
    }
    ctx.drawImage(phosphor, 0, 0);
    if (dissolveStart !== undefined) {
      const progress = Math.max(0, Math.min(1, (time - dissolveStart) / dissolveDuration));
      if (progress < 1) {
        ctx.globalAlpha = 1 - progress * progress * (3 - 2 * progress);
        ctx.drawImage(outgoing, 0, 0);
        ctx.globalAlpha = 1;
      } else dissolveStart = undefined;
    }
    map.needsUpdate = true;
    return dissolveStart !== undefined;
  }
  return { map, draw };
}
