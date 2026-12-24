import { MAX_SCREENSHOT_BYTES } from "./parse-report";

const TRIES = [
  { side: 1920, quality: 0.85 },
  { side: 1600, quality: 0.75 },
  { side: 1280, quality: 0.6 },
  { side: 960, quality: 0.5 },
];

/**
 * Draws a picture again as a small JPEG, in the browser. The new file holds only what can be seen:
 * hidden data, such as where a photo was taken, is left behind. Null if the browser cannot open it.
 */
export async function shrinkPicture(file: Blob, maxBytes = MAX_SCREENSHOT_BYTES): Promise<Blob | null> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file);
  } catch {
    return null;
  }
  try {
    for (const { side, quality } of TRIES) {
      const scale = Math.min(1, side / Math.max(picture.width, picture.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(picture.width * scale));
      canvas.height = Math.max(1, Math.round(picture.height * scale));
      const pen = canvas.getContext("2d");
      if (!pen) return null;
      // JPEG has no see-through parts; without this they would turn black.
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (small && small.size <= maxBytes) return small;
    }
    return null;
  } finally {
    picture.close();
  }
}
