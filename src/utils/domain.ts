/**
 * Utility to extract clean domain name and title from any URL.
 */
export function parseDomainInfo(url: string): { name: string; domain: string; defaultImage?: string } {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    const host = parsed.hostname.replace(/^www\./, "");
    let parts = host.split(".");
    
    // Domain capitalized (e.g., github.com -> GitHub, twitter.com -> Twitter)
    let domain = parts[0];
    
    // Handle drive.google.com specially
    if (host.includes("drive.google.com")) {
      domain = "drive";
    }

    const domainMap: Record<string, string> = {
      github: "GitHub",
      twitter: "Twitter",
      x: "X",
      linkedin: "LinkedIn",
      youtube: "YouTube",
      instagram: "Instagram",
      tiktok: "TikTok",
      facebook: "Facebook",
      dribbble: "Dribbble",
      behance: "Behance",
      medium: "Medium",
      substack: "Substack",
      spotify: "Spotify",
      twitch: "Twitch",
      discord: "Discord",
      gitlab: "GitLab",
      figma: "Figma",
      notion: "Notion",
      drive: "Google Drive",
    };

    const formattedDomain = domainMap[domain.toLowerCase()] || domain.charAt(0).toUpperCase() + domain.slice(1);

    const defaultImages: Record<string, string> = {
      github: "https://placehold.co/1200x400/181717/FFFFFF?text=GitHub&font=montserrat",
      linkedin: "https://placehold.co/1200x400/0A66C2/FFFFFF?text=LinkedIn&font=montserrat",
      facebook: "https://placehold.co/1200x400/1877F2/FFFFFF?text=Facebook&font=montserrat",
      instagram: "https://placehold.co/1200x400/E4405F/FFFFFF?text=Instagram&font=montserrat",
      drive: "https://placehold.co/1200x400/4285F4/FFFFFF?text=Google+Drive&font=montserrat",
    };
    
    const defaultImage = defaultImages[domain.toLowerCase()];

    // Extract path for title if available
    const pathname = parsed.pathname.replace(/^\/+|\/+$/g, "");
    let name = formattedDomain;
    if (pathname) {
      const pathSegments = pathname.split("/");
      const lastSegment = pathSegments[pathSegments.length - 1];
      if (lastSegment) {
        name = `${formattedDomain} / ${decodeURIComponent(lastSegment)}`;
      }
    }

    return { name, domain: formattedDomain, defaultImage };
  } catch {
    return { name: "New Link", domain: "Website" };
  }
}
