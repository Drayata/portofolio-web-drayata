/**
 * Re-encodes a large image in the browser. Next.js gives up on an image that takes over 7 seconds to download,
 * which one of a few MB does on a slow connection. Runs on its own in tests, so it uses nothing from outside.
 */
export async function shrinkImage(file: File, type: "image/webp" | "image/jpeg"): Promise<Blob> {
  const smallEnough = 300 * 1024;
  const longestSide = 2400;
  if (file.size <= smallEnough) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    if (type === "image/jpeg") {
      // JPEG has no transparency and would turn it black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
    // Safari cannot write WebP and answers with a PNG, which may be larger than the original.
    return blob && blob.size < file.size ? blob : file;
  } catch {
    // A file the browser cannot read goes up as it is; the server decides whether it is an image.
    return file;
  }
}
