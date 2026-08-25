"use client";

import React, { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Copy, Check, ExternalLink } from "lucide-react";
import { getHighResAvatarUrl } from "@/utils/avatar";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export function QRCodeModal({
  isOpen,
  onClose,
  username,
  displayName,
  avatarUrl,
}: QRCodeModalProps) {
  const [copied, setCopied] = useState(false);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://linkroster.dev";
  const profileUrl = `${origin}/${username}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  // Export clean, high-resolution JPG with white border padding
  const handleDownloadJPG = () => {
    const sourceCanvas = canvasContainerRef.current?.querySelector("canvas");
    if (!sourceCanvas) return;

    // Create a high-res output canvas (1200x1200) for crisp printing
    const targetSize = 1200;
    const padding = 120; // Quiet zone padding around QR
    const qrDrawSize = targetSize - padding * 2;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = targetSize;
    exportCanvas.height = targetSize;
    const ctx = exportCanvas.getContext("2d");

    if (!ctx) return;

    // Solid white background (Crucial for JPG readability)
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetSize, targetSize);

    // Render QR squarely in the center
    ctx.drawImage(sourceCanvas, padding, padding, qrDrawSize, qrDrawSize);

    // Export as high-quality JPEG
    const jpgUrl = exportCanvas.toDataURL("image/jpeg", 0.95);
    const downloadLink = document.createElement("a");
    downloadLink.href = jpgUrl;
    downloadLink.download = `${username}-roster-qr.jpg`;
    downloadLink.click();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm sm:max-w-md bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col items-center text-center p-6 sm:p-8"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* User Badge Info */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-[var(--bg-surface-elevated)] border border-[var(--border-default)]">
                {avatarUrl ? (
                  <img
                    src={getHighResAvatarUrl(avatarUrl)}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-[var(--bg-primary)] bg-[var(--accent-amber)] font-heading">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="text-left">
                <h3 className="font-heading text-base font-bold text-[var(--text-primary)] leading-tight">{displayName}</h3>
                <p className="text-xs text-[var(--accent-amber)] font-medium">@{username}</p>
              </div>
            </div>

            {/* QR Code Container */}
            <div
              ref={canvasContainerRef}
              className="p-4 bg-white rounded-2xl shadow-xl mb-6 flex items-center justify-center border border-white/20"
            >
              <QRCodeCanvas
                value={profileUrl}
                size={220}
                level="H"
                bgColor="#FFFFFF"
                fgColor="#000000"
                marginSize={1}
              />
            </div>

            {/* URL Display & Copy */}
            <div className="w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2 mb-6">
              <span className="text-xs sm:text-sm text-[var(--text-secondary)] truncate pl-1 font-mono">
                {profileUrl}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent-amber-muted)] hover:bg-[var(--accent-amber)]/20 text-[var(--accent-amber)] rounded-xl text-xs font-semibold transition-all active:scale-95 flex-shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="w-full grid grid-cols-2 gap-3">
              <button
                onClick={handleDownloadJPG}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[var(--accent-amber)] hover:bg-[var(--accent-amber-hover)] text-[var(--bg-primary)] font-semibold text-sm rounded-xl transition-all shadow-lg shadow-[var(--accent-amber)]/15 active:scale-95"
              >
                <Download className="w-4 h-4" />
                Download JPG
              </button>

              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-sm rounded-xl transition-all active:scale-95"
              >
                <ExternalLink className="w-4 h-4" />
                View Page
              </a>
            </div>

            <p className="text-[11px] text-[var(--text-tertiary)] mt-4">
              Solid white background with 1200x1200px print-ready contrast.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
