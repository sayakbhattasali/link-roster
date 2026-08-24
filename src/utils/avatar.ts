/**
 * Converts thumbnail profile URLs (such as Google Auth default 96px avatars)
 * into high-resolution 400px+ images.
 */
export function getHighResAvatarUrl(url?: string | null): string {
  if (!url) return "";

  // Google User Avatars: Replace thumbnail size parameter =s96-c or =s96 with high-res =s500-c
  if (url.includes("googleusercontent.com")) {
    if (/=s\d+/.test(url)) {
      return url.replace(/=s\d+(-c)?/, "=s500-c");
    }
    return url.includes("?") ? `${url}&sz=500` : `${url}=s500-c`;
  }

  return url;
}

