export async function uploadToCloudinary(base64Image: string): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Missing Cloudinary environment variables");
  }

  const formData = new FormData();
  formData.append("file", base64Image);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || "Failed to upload to Cloudinary");
  }

  const data = await response.json();
  const rawUrl: string = data.secure_url;

  // Insert Cloudinary auto-format & auto-quality transformation (f_auto,q_auto)
  // This automatically converts images to AVIF/WebP on the fly and compresses payload sizes by ~80%
  if (rawUrl.includes("/upload/")) {
    return rawUrl.replace("/upload/", "/upload/f_auto,q_auto/");
  }

  return rawUrl;
}
