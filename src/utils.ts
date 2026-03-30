import { QRDesignConfig, QRContent } from './types';

// Helper to generate the raw string for the QR code based on content type
export const getQRData = (content: QRContent): string => {
  switch (content.type) {
    case 'url': return content.url;
    case 'text': return content.text;
    case 'email': return `mailto:${content.email.to}?subject=${encodeURIComponent(content.email.subject)}&body=${encodeURIComponent(content.email.body)}`;
    case 'phone': return `tel:${content.phone}`;
    case 'sms': return `sms:${content.sms.phone}:${content.sms.message}`;
    case 'wifi': return `WIFI:S:${content.wifi.ssid};T:${content.wifi.type};P:${content.wifi.pass};H:${content.wifi.hidden ? 'true' : 'false'};;`;
    case 'vcard':
      return `BEGIN:VCARD\nVERSION:3.0\nN:${content.vcard.lastName};${content.vcard.firstName}\nFN:${content.vcard.firstName} ${content.vcard.lastName}\nORG:${content.vcard.company}\nTEL;TYPE=CELL:${content.vcard.phone}\nEMAIL:${content.vcard.email}\nURL:${content.vcard.website}\nADR:${content.vcard.address}\nEND:VCARD`;
    default: return '';
  }
};

// Function to draw the QR code on a canvas with all customizations
export const renderQRCode = async (
  canvas: HTMLCanvasElement,
  data: string,
  config: QRDesignConfig,
  logoImage?: HTMLImageElement | null,
  bgImage?: HTMLImageElement | null
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Generate base QR using qrcode.js (hidden)
  const tempDiv = document.createElement('div');
  // @ts-ignore
  const qr = new QRCode(tempDiv, {
    text: data,
    width: config.size,
    height: config.size,
    correctLevel: (window as any).QRCode.CorrectLevel[config.errorCorrection]
  });

  // Wait for qrcode.js to finish (it's synchronous but let's be safe)
  const qrMatrix = (qr as any)._oQRCode.modules;
  const moduleCount = qrMatrix.length;
  
  // Calculate available space for QR modules after internal padding
  const qrAreaSize = config.size - (config.internalPadding * 2);
  const cellSize = qrAreaSize / moduleCount;
  const offset = config.internalPadding;

  canvas.width = config.size;
  canvas.height = config.size;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 2. Draw Background
  if (!config.transparentBg) {
    ctx.fillStyle = config.bgColor;
    // Apply corner radius to background if needed
    if (config.cornerRadius > 0 && ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, config.cornerRadius);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  // 3. Draw Background Image
  if (bgImage) {
    ctx.save();
    if (config.cornerRadius > 0 && ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, config.cornerRadius);
      ctx.clip();
    }
    ctx.globalAlpha = config.bgImageOpacity;
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // 4. Draw Modules
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qrMatrix[row][col]) {
        // Skip eye areas (markers) - they are handled separately for custom shapes
        const isEye = (row < 7 && col < 7) || (row < 7 && col >= moduleCount - 7) || (row >= moduleCount - 7 && col < 7);
        if (isEye) continue;

        const x = offset + col * cellSize;
        const y = offset + row * cellSize;

        // Set Color (Gradient support)
        if (config.gradientEnabled) {
          const grad = ctx.createLinearGradient(offset, offset, config.size - offset, config.size - offset);
          grad.addColorStop(0, config.fgColor);
          grad.addColorStop(1, config.fgColor2);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = config.fgColor;
        }

        drawModule(ctx, x, y, cellSize, config.bodyShape);
      }
    }
  }

  // 5. Draw Eyes
  const eyeColor = config.customEyeColor ? config.eyeColor : config.fgColor;
  drawEye(ctx, offset + 0, offset + 0, cellSize, config.eyeOuterShape, config.eyeInnerShape, eyeColor); // Top-left
  drawEye(ctx, offset + (moduleCount - 7) * cellSize, offset + 0, cellSize, config.eyeOuterShape, config.eyeInnerShape, eyeColor); // Top-right
  drawEye(ctx, offset + 0, offset + (moduleCount - 7) * cellSize, cellSize, config.eyeOuterShape, config.eyeInnerShape, eyeColor); // Bottom-left

  // 6. Draw Logo
  if (logoImage) {
    const logoSizePx = (config.size * config.logoSize) / 100;
    
    // Calculate position with offsets
    const centerX = config.size / 2;
    const centerY = config.size / 2;
    const offsetX = (config.size * config.logoXOffset) / 100;
    const offsetY = (config.size * config.logoYOffset) / 100;
    
    const logoX = centerX + offsetX - logoSizePx / 2;
    const logoY = centerY + offsetY - logoSizePx / 2;
    
    // Draw background for logo with padding and radius
    ctx.fillStyle = config.bgColor;
    const pad = config.logoPadding;
    const rad = config.logoPaddingRadius;
    
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(logoX - pad, logoY - pad, logoSizePx + pad * 2, logoSizePx + pad * 2, rad);
    } else {
      ctx.rect(logoX - pad, logoY - pad, logoSizePx + pad * 2, logoSizePx + pad * 2);
    }
    ctx.fill();

    // Draw logo image
    ctx.save();
    if (rad > 0 && ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(logoX, logoY, logoSizePx, logoSizePx, Math.max(0, rad - pad));
      ctx.clip();
    }
    ctx.drawImage(logoImage, logoX, logoY, logoSizePx, logoSizePx);
    ctx.restore();
  }

  // 7. Draw Frame
  if (config.frameEnabled) {
    // We need to resize the canvas to fit the frame
    const framePadding = 40;
    const bottomSpace = 60;
    const originalCanvas = document.createElement('canvas');
    originalCanvas.width = canvas.width;
    originalCanvas.height = canvas.height;
    originalCanvas.getContext('2d')?.drawImage(canvas, 0, 0);

    canvas.width = config.size + framePadding * 2;
    canvas.height = config.size + framePadding * 2 + bottomSpace;

    // Redraw background
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw border
    ctx.strokeStyle = config.frameColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    // Draw QR back
    ctx.drawImage(originalCanvas, framePadding, framePadding);

    // Draw Text
    ctx.fillStyle = config.frameColor;
    ctx.font = `bold ${config.frameFontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(config.frameText, canvas.width / 2, canvas.height - 25);
  }
};

const drawModule = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, shape: string) => {
  ctx.beginPath();
  const r = size / 2;
  const cx = x + r;
  const cy = y + r;

  switch (shape) {
    case 'rounded':
      if (ctx.roundRect) {
        ctx.roundRect(x + 0.5, y + 0.5, size - 1, size - 1, size * 0.3);
      } else {
        ctx.rect(x, y, size, size);
      }
      ctx.fill();
      break;
    case 'circle':
      ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'diamond':
      ctx.moveTo(cx, y);
      ctx.lineTo(x + size, cy);
      ctx.lineTo(cx, y + size);
      ctx.lineTo(x, cy);
      ctx.closePath();
      ctx.fill();
      break;
    case 'star':
      drawStar(ctx, cx, cy, 5, r, r * 0.4);
      ctx.fill();
      break;
    case 'heart':
      drawHeart(ctx, x, y, size);
      ctx.fill();
      break;
    case 'h-lines':
      ctx.fillRect(x, y + size * 0.3, size, size * 0.4);
      break;
    case 'v-lines':
      ctx.fillRect(x + size * 0.3, y, size * 0.4, size);
      break;
    default: // square
      ctx.fillRect(x, y, size, size);
      break;
  }
};

const drawEye = (
  ctx: CanvasRenderingContext2D, 
  x: number, 
  y: number, 
  cellSize: number, 
  outerShape: string, 
  innerShape: string, 
  color: string
) => {
  const size = cellSize * 7;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = cellSize;

  // Outer Frame
  ctx.beginPath();
  switch (outerShape) {
    case 'rounded':
      if (ctx.roundRect) {
        ctx.roundRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize, size * 0.2);
      } else {
        ctx.strokeRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize);
      }
      ctx.stroke();
      break;
    case 'circle':
      ctx.arc(x + size / 2, y + size / 2, (size - cellSize) / 2, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'leaf':
      ctx.moveTo(x + cellSize / 2, y + size / 2);
      ctx.quadraticCurveTo(x + cellSize / 2, y + cellSize / 2, x + size / 2, y + cellSize / 2);
      ctx.lineTo(x + size - cellSize / 2, y + cellSize / 2);
      ctx.quadraticCurveTo(x + size - cellSize / 2, y + size - cellSize / 2, x + size / 2, y + size - cellSize / 2);
      ctx.lineTo(x + cellSize / 2, y + size - cellSize / 2);
      ctx.closePath();
      ctx.stroke();
      break;
    default: // square
      ctx.strokeRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize);
      break;
  }

  // Inner Dot
  ctx.beginPath();
  const innerSize = cellSize * 3;
  const ix = x + cellSize * 2;
  const iy = y + cellSize * 2;
  const icx = ix + innerSize / 2;
  const icy = iy + innerSize / 2;

  switch (innerShape) {
    case 'rounded':
      if (ctx.roundRect) {
        ctx.roundRect(ix, iy, innerSize, innerSize, innerSize * 0.3);
      } else {
        ctx.rect(ix, iy, innerSize, innerSize);
      }
      ctx.fill();
      break;
    case 'circle':
      ctx.arc(icx, icy, innerSize / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    default: // square
      ctx.fillRect(ix, iy, innerSize, innerSize);
      break;
  }
};

const drawStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) => {
  let rot = Math.PI / 2 * 3;
  let x = cx;
  let y = cy;
  let step = Math.PI / spikes;

  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
};

const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
  const d = size;
  ctx.moveTo(x + d / 2, y + d * 0.9);
  ctx.bezierCurveTo(x + d / 2, y + d * 0.85, x + d * 0.1, y + d * 0.6, x + d * 0.1, y + d * 0.35);
  ctx.bezierCurveTo(x + d * 0.1, y + d * 0.1, x + d * 0.4, y + d * 0.1, x + d / 2, y + d * 0.3);
  ctx.bezierCurveTo(x + d * 0.6, y + d * 0.1, x + d * 0.9, y + d * 0.1, x + d * 0.9, y + d * 0.35);
  ctx.bezierCurveTo(x + d * 0.9, y + d * 0.6, x + d / 2, y + d * 0.85, x + d / 2, y + d * 0.9);
};
