export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous"); 
    image.src = url;
  });

/**
 * Crops and optimizes an image for web banners.
 * Caps max width to 1200px and compresses to WebP/JPEG (0.82 quality)
 * to ensure tiny payload size without sacrificing visual sharpness.
 */
export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: PixelCrop,
  outputType = "image/webp"
): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not get canvas context");
  }

  // Cap max output width to 1200px for web performance
  const MAX_WIDTH = 1200;
  let targetWidth = pixelCrop.width;
  let targetHeight = pixelCrop.height;

  if (targetWidth > MAX_WIDTH) {
    const scale = MAX_WIDTH / targetWidth;
    targetWidth = MAX_WIDTH;
    targetHeight = Math.round(pixelCrop.height * scale);
  }

  // Set canvas dimensions to optimized target size
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  // Enable high-quality image smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Draw the cropped section scaled into the canvas
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    targetWidth,
    targetHeight
  );

  // Export compressed WebP/JPEG format (0.82 quality for optimal size & sharpness)
  try {
    return canvas.toDataURL(outputType, 0.82);
  } catch {
    return canvas.toDataURL("image/jpeg", 0.82);
  }
}
