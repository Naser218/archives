import { promises as fs } from "fs";
import path from "path";

export const UPLOADS_ROOT = path.join(process.cwd(), "uploads");

export async function saveUploadedFile(file: File, subdir: string) {
  const dir = path.join(UPLOADS_ROOT, subdir);
  await fs.mkdir(dir, { recursive: true });

  const ext = path.extname(file.name) || "";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const fullPath = path.join(dir, safeName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    relativePath: path.join(subdir, safeName).replaceAll("\\", "/"),
    size: buffer.length,
  };
}

export async function readUploadedFile(relativePath: string) {
  const fullPath = path.join(UPLOADS_ROOT, relativePath);
  if (!fullPath.startsWith(UPLOADS_ROOT)) throw new Error("Invalid path");
  return fs.readFile(fullPath);
}
