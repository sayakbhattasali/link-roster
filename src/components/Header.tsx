"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User as UserIcon, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getHighResAvatarUrl } from "@/utils/avatar";

export function Header() {
  const { user, signInWithGoogle, signOutUser, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error("Sign-in failed:", error);
    }
  };

  return (
    <header className="w-full bg-[var(--bg-primary)]/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Icon & Title */}
        <Link href="/" className="flex items-center gap-2.5 font-heading font-bold text-lg text-[var(--text-primary)] hover:opacity-90 transition-opacity">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-amber-muted)] flex items-center justify-center border border-[var(--accent-amber)]/20">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="1" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.9"/>
              <rect x="9" y="1" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.5"/>
              <rect x="1" y="9" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.5"/>
              <rect x="9" y="9" width="6" height="6" rx="1.5" fill="var(--accent-amber)" opacity="0.3"/>
            </svg>
          </div>
          <span className="font-heading">Link Roster</span>
        </Link>

        {/* Right side: User Profile / Sign In */}
        <div className="flex items-center gap-3 relative">
          {loading ? (
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] animate-pulse" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="relative flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-[var(--border-default)] hover:border-[var(--accent-amber)]/60 transition-all overflow-hidden focus:outline-none"
                aria-label="User menu"
              >
                {user.photoURL ? (
                  <img
                    src={getHighResAvatarUrl(user.photoURL)}
                    alt={user.displayName || "User"}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <UserIcon className="w-5 h-5 text-[var(--text-secondary)]" />
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[var(--bg-primary)] rounded-full" />
              </button>

              {/* Account Dropdown */}
              {dropdownOpen && (
                <div 
                  className="absolute right-0 mt-3 w-56 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl shadow-2xl p-2 z-50"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{user.displayName || "Anonymous"}</p>
                    <p className="text-xs text-[var(--text-tertiary)] truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--accent-amber-muted)] rounded-lg transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[var(--accent-amber)]" />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      signOutUser();
                      router.push("/");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              className="px-4 py-2 sm:px-5 sm:py-2.5 bg-[var(--accent-amber)] hover:bg-[var(--accent-amber-hover)] text-[var(--bg-primary)] font-semibold text-sm rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
      {/* Subtle bottom gradient border */}
      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent" />
    </header>
  );
}
