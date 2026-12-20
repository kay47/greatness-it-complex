const MAX_SIDE = 1600;

/** Shrinks a photo to a size suited to the website and converts it to WebP. */
export async function preparePicture(file: File): Promise<{ base64: string; url: string; ext: string }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This picture cannot be opened. Use a JPG, PNG or WebP file.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // Browsers that cannot write WebP return a PNG instead.
  const url = canvas.toDataURL("image/webp", 0.86);
  return { url, base64: url.split(",")[1], ext: url.startsWith("data:image/webp") ? "webp" : "png" };
}
