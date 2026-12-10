import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import jsQR from 'jsqr';

function enhanceContrast(data: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(data.length);
  let min = 255;
  let max = 0;

  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    if (lum < min) min = lum;
    if (lum > max) max = lum;
  }

  const range = Math.max(1, max - min);
  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    const stretched = Math.min(255, Math.max(0, Math.round(((lum - min) * 255) / range)));
    out[i] = stretched;
    out[i + 1] = stretched;
    out[i + 2] = stretched;
    out[i + 3] = 255;
  }

  return out;
}

function tryJsQr(imageData: ImageData, useContrast = false): string | null {
  const pixels = useContrast ? enhanceContrast(imageData.data) : imageData.data;
  const res = jsQR(pixels, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return res?.data ? String(res.data).trim() : null;
}

async function tryNativeDetector(source: ImageBitmap | HTMLImageElement): Promise<string | null> {
  const DetectorClass = (window as any).BarcodeDetector;
  if (!DetectorClass) return null;
  try {
    const detector = new DetectorClass({ formats: ['qr_code'] });
    const results = await detector.detect(source);
    if (Array.isArray(results) && results[0]?.rawValue) {
      return String(results[0].rawValue).trim();
    }
  } catch {
    // Abaikan jika browser tidak mendukung BarcodeDetector pada sumber ini
  }
  return null;
}

async function loadImageSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback ke HTMLImageElement
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal memuat gambar'));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function tryHtml5QrcodeFile(file: File): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const tempId = `qr-file-temp-${Date.now()}`;
  const el = document.createElement('div');
  el.id = tempId;
  el.style.display = 'none';
  document.body.appendChild(el);

  const scanner = new Html5Qrcode(tempId, {
    formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
    verbose: false,
  });

  try {
    const result = await scanner.scanFileV2(file, false);
    return result?.decodedText ? String(result.decodedText).trim() : null;
  } catch {
    return null;
  } finally {
    try {
      scanner.clear();
    } catch {
      // ignore
    }
    el.remove();
  }
}

/**
 * Memindai QR Code dari file gambar / foto kamera HP menggunakan ZXing (html5-qrcode),
 * BarcodeDetector bawaan browser, dan fallback jsQR multi-skala.
 */
export async function decodeQrFromImageFile(
  file: File,
  canvas?: HTMLCanvasElement | null
): Promise<string | null> {
  const zxingHit = await tryHtml5QrcodeFile(file);
  if (zxingHit) return zxingHit;

  const { source, width: srcW, height: srcH, cleanup } = await loadImageSource(file);

  try {
    const nativeHit = await tryNativeDetector(source);
    if (nativeHit) return nativeHit;

    const workCanvas = canvas || document.createElement('canvas');
    const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    const attempts: Array<{ cropRatio: number; maxDim: number; contrast: boolean }> = [
      { cropRatio: 1.0, maxDim: 1400, contrast: false },
      { cropRatio: 1.0, maxDim: 800, contrast: false },
      { cropRatio: 0.65, maxDim: 1100, contrast: false },
      { cropRatio: 0.45, maxDim: 900, contrast: false },
      { cropRatio: 1.0, maxDim: 1200, contrast: true },
      { cropRatio: 0.65, maxDim: 1000, contrast: true },
    ];

    for (const pass of attempts) {
      const cropW = Math.max(1, Math.round(srcW * pass.cropRatio));
      const cropH = Math.max(1, Math.round(srcH * pass.cropRatio));
      const sx = Math.floor((srcW - cropW) / 2);
      const sy = Math.floor((srcH - cropH) / 2);

      const scale = Math.min(1, pass.maxDim / Math.max(cropW, cropH));
      const dstW = Math.max(1, Math.round(cropW * scale));
      const dstH = Math.max(1, Math.round(cropH * scale));

      workCanvas.width = dstW;
      workCanvas.height = dstH;
      ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, dstW, dstH);

      const imgData = ctx.getImageData(0, 0, dstW, dstH);
      const decoded = tryJsQr(imgData, pass.contrast);
      if (decoded) return decoded;
    }

    return null;
  } finally {
    cleanup();
  }
}
