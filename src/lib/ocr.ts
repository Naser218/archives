import { createWorker } from "tesseract.js";
import path from "path";
import { UPLOADS_ROOT } from "@/lib/storage";

const OCR_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp", "image/bmp"]);

export function isOcrSupported(mimeType: string | null) {
  return !!mimeType && OCR_MIME_TYPES.has(mimeType);
}

export async function runOcr(relativePath: string): Promise<string> {
  const fullPath = path.join(UPLOADS_ROOT, relativePath);
  const worker = await createWorker("eng");
  try {
    const { data } = await worker.recognize(fullPath);
    return data.text.trim();
  } finally {
    await worker.terminate();
  }
}
