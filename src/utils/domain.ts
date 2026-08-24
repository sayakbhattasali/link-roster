/**
 * Helper to extract a clean display domain without crashing
 */
export function parseDomain(inputUrl: string): { formattedUrl: string; domain: string } {
  let cleanInput = inputUrl.trim();
  
  // Ensure http/https protocol is attached before parsing
  if (!/^https?:\/\//i.test(cleanInput)) {
    cleanInput = `https://${cleanInput}`;
  }

  try {
    const parsed = new URL(cleanInput);
    // Strip "www." and remove trailing slashes for clean display
    const domain = parsed.hostname.replace(/^www\./i, "");
    return {
      formattedUrl: parsed.href,
      domain: domain || "Custom Link",
    };
  } catch (error) {
    // Safe fallback if URL constructor fails
    return {
      formattedUrl: cleanInput,
      domain: "Custom Link",
    };
  }
}

/**
 * Utility to extract clean domain name and title from any URL.
 */
export function parseDomainInfo(url: string): { name: string; domain: string; defaultImage?: string } {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let parts = host.split(".");
    
    // Domain capitalized (e.g., github.com -> GitHub, twitter.com -> Twitter)
    let domain = parts[0];
    
    // Handle special domain patterns (subdomains like vercel.app, streamlit.app, drive.google.com)
    if (host.includes("drive.google.com")) {
      domain = "drive";
    } else if (host.includes("vercel.app") || host.includes("vercel.com")) {
      domain = "vercel";
    } else if (host.includes("streamlit.app") || host.includes("streamlit.io")) {
      domain = "streamlit";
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
      vercel: "Vercel",
      streamlit: "Streamlit",
    };

    const formattedDomain = domainMap[domain.toLowerCase()] || domain.charAt(0).toUpperCase() + domain.slice(1);

    const defaultImages: Record<string, string> = {
      github: "https://placehold.co/1200x400/181717/FFFFFF?text=GitHub&font=montserrat",
      linkedin: "https://placehold.co/1200x400/0A66C2/FFFFFF?text=LinkedIn&font=montserrat",
      facebook: "https://placehold.co/1200x400/1877F2/FFFFFF?text=Facebook&font=montserrat",
      instagram: "https://placehold.co/1200x400/E4405F/FFFFFF?text=Instagram&font=montserrat",
      drive: "https://placehold.co/1200x400/4285F4/FFFFFF?text=Google+Drive&font=montserrat",
      vercel: "https://placehold.co/1200x400/000000/FFFFFF?text=Vercel&font=montserrat",
      streamlit: "https://placehold.co/1200x400/FF4B4B/FFFFFF?text=Streamlit&font=montserrat",
      youtube: "https://placehold.co/1200x400/FF0000/FFFFFF?text=YouTube&font=montserrat",
      twitter: "https://placehold.co/1200x400/1DA1F2/FFFFFF?text=Twitter&font=montserrat",
      x: "https://placehold.co/1200x400/000000/FFFFFF?text=X&font=montserrat",
      figma: "https://placehold.co/1200x400/F24E1E/FFFFFF?text=Figma&font=montserrat",
      notion: "https://placehold.co/1200x400/000000/FFFFFF?text=Notion&font=montserrat",
      spotify: "https://placehold.co/1200x400/1DB954/FFFFFF?text=Spotify&font=montserrat",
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

