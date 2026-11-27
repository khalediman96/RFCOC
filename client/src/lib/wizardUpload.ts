const ACCEPTED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const ACCEPTED_EXT = /\.(pdf|jpe?g|png)$/i;

export const WIZARD_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

export function isWizardUploadAllowed(file: File): boolean {
  if (ACCEPTED_MIME.has(file.type)) return true;
  return ACCEPTED_EXT.test(file.name);
}

export function isWizardUploadImage(mimeType: string, fileName: string): boolean {
  if (mimeType.startsWith("image/")) return true;
  return /\.(jpe?g|png)$/i.test(fileName);
}

export function formatUploadSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}b`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}kb`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}mb`;
}