import Link from "next/link";

// Custom SVG icons to avoid version casing mismatch with lucide-react brand icons
const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export function Footer() {
  return (
    <footer className="w-full mt-auto">
      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent" />
      <div className="bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            {/* Brand + tagline */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[var(--accent-amber-muted)] flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="1" y="1" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.9"/>
                    <rect x="9" y="1" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.5"/>
                    <rect x="1" y="9" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.5"/>
                    <rect x="9" y="9" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.3"/>
                  </svg>
                </div>
                <span className="font-heading font-semibold text-[var(--text-primary)]">Link Roster</span>
              </div>
              <p className="text-sm text-[var(--text-tertiary)]">
                Your links, beautifully organized.
              </p>
            </div>

            {/* Nav links */}
            <div className="flex items-center gap-6">
              <Link href="/" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                Home
              </Link>
              <Link href="/dashboard" className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                Dashboard
              </Link>
            </div>

            {/* Social + copyright */}
            <div className="flex flex-col items-start sm:items-end gap-3">
              <div className="flex gap-1">
                <a href="https://github.com/sayakbhattasali" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--accent-amber)] hover:bg-[var(--accent-amber-muted)] transition-all duration-200" aria-label="GitHub">
                  <GithubIcon className="w-4.5 h-4.5" />
                </a>
                <a href="https://instagram.com/_sayak_b_" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--accent-amber)] hover:bg-[var(--accent-amber-muted)] transition-all duration-200" aria-label="Instagram">
                  <InstagramIcon className="w-4.5 h-4.5" />
                </a>
              </div>
              <span className="text-xs text-[var(--text-tertiary)]" suppressHydrationWarning>
                &copy; {new Date().getFullYear()} Link Roster
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
