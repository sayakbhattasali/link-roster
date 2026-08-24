"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { Trash2, Image as ImageIcon, ExternalLink, Globe, GripVertical, ChevronUp, ChevronDown } from "lucide-react";
import { RosterLinkItem } from "@/services/rosterService";

export interface LinkItem extends Partial<RosterLinkItem> {
  id: string;
  title: string;
  url: string;
  domain?: string;
  bgImage?: string;
  order?: number;
}

interface BannerCardProps {
  data: LinkItem;
  isPublicView?: boolean;
  onEditImage?: (linkId: string) => void;
  onImageSelect?: (file: File) => void;
  onDelete?: (linkId: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export function BannerCard({
  data,
  isPublicView = false,
  onEditImage,
  onImageSelect,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
}: BannerCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Format destination URL safely
  const formattedUrl = data.url?.startsWith("http")
    ? data.url
    : `https://${data.url}`;

  // Domain display or fallback
  const displayDomain =
    data.domain ||
    (() => {
      try {
        return new URL(formattedUrl).hostname.replace(/^www\./, "");
      } catch {
        return "";
      }
    })();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onImageSelect) {
      onImageSelect(e.target.files[0]);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group relative w-full mb-3 rounded-2xl overflow-hidden shadow-lg border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-all duration-300 bg-[var(--bg-surface-elevated)]"
    >
      {/* Background Image Layer */}
      {data.bgImage ? (
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
          style={{ backgroundImage: `url(${data.bgImage})` }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-surface)] via-[var(--bg-surface-elevated)] to-[var(--bg-surface)]" />
      )}

      {/* Dark Readability Overlay */}
      <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 backdrop-blur-[1.5px] transition-all duration-300" />

      {/* Full Clickable Area (Entire Banner as Button) */}
      <a
        href={formattedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 w-full h-16 sm:h-20 px-3 sm:px-6 flex items-center justify-between no-underline"
      >
        {/* Left Side: Drag Grip + Favicon / Icon + Title + Domain */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 pr-3">
          {!isPublicView && (
            <div className="text-white/40 group-hover:text-[var(--accent-amber)] cursor-grab active:cursor-grabbing p-1 transition-colors flex-shrink-0">
              <GripVertical className="w-4 h-4" />
            </div>
          )}

          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[var(--accent-amber-muted)] backdrop-blur-md border border-[var(--accent-amber)]/20 flex items-center justify-center flex-shrink-0 shadow-inner">
            <Globe className="w-5 h-5 text-[var(--accent-amber)]" />
          </div>

          <div className="min-w-0 text-left">
            <h4 className="font-heading text-white font-semibold text-sm sm:text-base leading-tight truncate drop-shadow-sm group-hover:text-[var(--accent-amber)] transition-colors">
              {data.title || displayDomain || "Untitled Link"}
            </h4>
            {displayDomain && (
              <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5 font-medium tracking-wide">
                {displayDomain}
              </p>
            )}
          </div>
        </div>

        {/* Right Side: External Arrow Icon for Public View */}
        {isPublicView && (
          <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white group-hover:bg-[var(--accent-amber)] group-hover:text-[var(--bg-primary)] transition-all flex-shrink-0">
            <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        )}
      </a>

      {/* Hidden File Input */}
      {!isPublicView && onImageSelect && (
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      )}

      {/* Admin Action Buttons (Dashboard Mode Only) */}
      {!isPublicView && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          {onMoveUp && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onMoveUp();
              }}
              disabled={!canMoveUp}
              title="Move Up"
              className="p-1.5 rounded-xl bg-black/60 hover:bg-black/90 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-300 hover:text-[var(--accent-amber)] border border-white/15 backdrop-blur-md transition-all active:scale-90"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}

          {onMoveDown && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onMoveDown();
              }}
              disabled={!canMoveDown}
              title="Move Down"
              className="p-1.5 rounded-xl bg-black/60 hover:bg-black/90 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-300 hover:text-[var(--accent-amber)] border border-white/15 backdrop-blur-md transition-all active:scale-90"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}

          {(onEditImage || onImageSelect) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (onImageSelect) {
                  fileInputRef.current?.click();
                } else if (onEditImage) {
                  onEditImage(data.id);
                }
              }}
              title="Change Banner Image"
              className="p-1.5 rounded-xl bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-[var(--accent-amber)] border border-white/15 backdrop-blur-md transition-all active:scale-90"
            >
              <ImageIcon className="w-4 h-4" />
            </button>
          )}

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onDelete(data.id);
              }}
              title="Delete Link"
              className="p-1.5 rounded-xl bg-black/60 hover:bg-rose-950/80 text-zinc-300 hover:text-rose-400 border border-white/15 backdrop-blur-md transition-all active:scale-90"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

