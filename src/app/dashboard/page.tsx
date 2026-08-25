"use client";

import React, { useState, useEffect } from "react";
import { Plus, Link2, Loader2, Loader2 as PageLoader, Sparkles, QrCode, Edit3 } from "lucide-react";
import { motion, AnimatePresence, Reorder, useDragControls } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { BannerCard } from "@/components/BannerCard";
import { CropModal } from "@/components/CropModal";
import { QRCodeModal } from "@/components/QRCodeModal";
import { EditUsernameModal } from "@/components/EditUsernameModal";
import { parseDomain, parseDomainInfo } from "@/utils/domain";
import { uploadToCloudinary } from "@/utils/cloudinary";
import {
  getUserLinks,
  saveUserLink,
  deleteUserLink,
  updateLinkImage,
  updateLinksOrder,
  RosterLinkItem,
} from "@/services/rosterService";

function ReorderableCardItem({
  link,
  index,
  totalLinks,
  onDelete,
  onImageSelect,
  onMoveUp,
  onMoveDown,
}: {
  link: RosterLinkItem;
  index: number;
  totalLinks: number;
  onDelete: (id: string) => void;
  onImageSelect: (linkId: string, file: File) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}) {
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      key={link.id}
      value={link}
      dragListener={false}
      dragControls={dragControls}
      className="relative select-none"
    >
      <BannerCard
        data={link}
        dragControls={dragControls}
        onDelete={() => onDelete(link.id)}
        onImageSelect={(file) => onImageSelect(link.id, file)}
        onMoveUp={() => onMoveUp(index)}
        onMoveDown={() => onMoveDown(index)}
        canMoveUp={index > 0}
        canMoveDown={index < totalLinks - 1}
      />
    </Reorder.Item>
  );
}

export default function Dashboard() {
  const { user, username: authUsername, loading: authLoading, signInWithGoogle } = useAuth();

  const [links, setLinks] = useState<RosterLinkItem[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(true);
  const [newUrl, setNewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image Cropper State
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [activeLinkId, setActiveLinkId] = useState<string | null>(null);

  // QR Code Modal State
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [editUsernameOpen, setEditUsernameOpen] = useState(false);

  const displayUsername = authUsername || "";

  // Load links from Firestore once user is verified
  useEffect(() => {
    async function fetchLinks() {
      if (!user) return;
      try {
        setLoadingLinks(true);
        const userLinks = await getUserLinks(user.uid);
        setLinks(userLinks);
      } catch (err) {
        console.error("Failed to fetch links:", err);
      } finally {
        setLoadingLinks(false);
      }
    }

    if (!authLoading) {
      if (user) {
        fetchLinks();
      } else {
        setLoadingLinks(false);
      }
    }
  }, [user, authLoading]);

  // Handle adding a new link
  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim() || !user) return;

    try {
      setIsSubmitting(true);

      const { formattedUrl, domain } = parseDomain(newUrl);

      const { name, defaultImage } = parseDomainInfo(formattedUrl);
      const linkTitle = name || domain;
      const newLinkId = `link_${Date.now()}`;

      const newLinkItem: Omit<RosterLinkItem, "createdAt"> = {
        id: newLinkId,
        url: formattedUrl,
        title: linkTitle,
        domain: domain,
        bgImage: defaultImage || "",
        order: links.length,
      };

      await saveUserLink(user.uid, newLinkItem);
      setLinks((prev) => [newLinkItem as RosterLinkItem, ...prev]);
      setNewUrl("");
    } catch (error) {
      console.error("Error adding custom link:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle drag-and-drop reorder
  const handleReorder = async (newOrder: RosterLinkItem[]) => {
    setLinks(newOrder);
    if (!user) return;
    try {
      await updateLinksOrder(user.uid, newOrder);
    } catch (err) {
      console.error("Failed to persist reordered links:", err);
    }
  };

  // Move link up by 1 position
  const handleMoveUp = async (index: number) => {
    if (index <= 0 || !user) return;
    const newLinks = [...links];
    const temp = newLinks[index];
    newLinks[index] = newLinks[index - 1];
    newLinks[index - 1] = temp;

    setLinks(newLinks);
    try {
      await updateLinksOrder(user.uid, newLinks);
    } catch (err) {
      console.error("Failed to move link up:", err);
    }
  };

  // Move link down by 1 position
  const handleMoveDown = async (index: number) => {
    if (index >= links.length - 1 || !user) return;
    const newLinks = [...links];
    const temp = newLinks[index];
    newLinks[index] = newLinks[index + 1];
    newLinks[index + 1] = temp;

    setLinks(newLinks);
    try {
      await updateLinksOrder(user.uid, newLinks);
    } catch (err) {
      console.error("Failed to move link down:", err);
    }
  };

  // Handle link deletion
  const handleDeleteLink = async (linkId: string) => {
    if (!user) return;
    try {
      const updated = links.filter((item) => item.id !== linkId);
      setLinks(updated);
      await deleteUserLink(user.uid, linkId);
      await updateLinksOrder(user.uid, updated);
    } catch (err) {
      console.error("Failed to delete link:", err);
    }
  };

  // Trigger file selection for banner image
  const handleInitiateImageCrop = (linkId: string, file: File) => {
    setActiveLinkId(linkId);
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setSelectedFileUrl(reader.result?.toString() || null);
      setCropModalOpen(true);
    });
    reader.readAsDataURL(file);
  };

  const handleSaveCroppedImage = async (croppedBase64: string) => {
    if (!user || !activeLinkId) return;
    try {
      // 1. Upload base64 to Cloudinary CDN
      const cdnUrl = await uploadToCloudinary(croppedBase64);

      // 2. Update local UI state immediately
      setLinks((prev) =>
        prev.map((l) => (l.id === activeLinkId ? { ...l, bgImage: cdnUrl } : l))
      );

      // 3. Save only the lightweight CDN URL to Firestore
      await updateLinkImage(user.uid, activeLinkId, cdnUrl);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload image. Please verify your Cloudinary config.");
    } finally {
      setCropModalOpen(false);
      setSelectedFileUrl(null);
      setActiveLinkId(null);
    }
  };

  // Full-page loading screen — shown while Firebase resolves auth + Firestore username.
  // This prevents the "Choose Unique ID" modal from flashing during the transition.
  if (authLoading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center gap-4 px-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center shadow-xl">
            <PageLoader className="w-7 h-7 animate-spin text-[var(--accent-amber)]" />
          </div>
          {/* Subtle ambient glow */}
          <div
            className="absolute inset-0 rounded-2xl blur-xl opacity-30 -z-10"
            style={{ background: "var(--accent-amber)" }}
          />
        </div>
        <p className="text-[var(--text-secondary)] text-sm font-medium tracking-wide">
          Verifying your account…
        </p>
      </div>
    );
  }

  // Auth gatekeeper view — only shown once loading is complete and user is absent.
  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center bg-[var(--bg-surface)] p-8 sm:p-10 rounded-3xl border border-[var(--border-default)] shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-amber-muted)] text-[var(--accent-amber)] flex items-center justify-center mx-auto mb-6 border border-[var(--accent-amber)]/20">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold mb-3 text-[var(--text-primary)]">Sign in to manage your Roster</h2>
          <p className="text-[var(--text-secondary)] text-sm mb-8 leading-relaxed">
            Create custom visual cards, upload banner backgrounds, and generate resume-ready links.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="w-full py-3.5 px-6 bg-[var(--accent-amber)] hover:bg-[var(--accent-amber-hover)] text-[var(--bg-primary)] font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] shadow-lg shadow-[var(--accent-amber)]/10"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14">
      {/* Header Info */}
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold tracking-tight mb-2 text-[var(--text-primary)]">
            Your Link Roster
          </h1>
          <p className="text-[var(--text-secondary)] text-sm sm:text-base">
            Drag cards or use arrow buttons to rearrange link priority.
          </p>
          <div className="w-12 h-0.5 rounded-full bg-[var(--accent-amber)] mt-3 opacity-60" />
        </div>

        {/* Action Buttons: Username Handle Pill + Share & QR Code */}
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {/* Username Editor Pill */}
          <button
            onClick={() => setEditUsernameOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] rounded-xl text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all group shadow-sm"
          >
            <span className="text-[var(--accent-amber)] font-semibold">@{displayUsername}</span>
            <Edit3 className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors" />
          </button>

          {/* Share & QR Code */}
          <button
            onClick={() => setQrModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-semibold rounded-xl transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-sm"
          >
            <QrCode className="w-4 h-4 text-[var(--accent-amber)]" />
            <span>Share & QR</span>
          </button>
        </div>
      </div>

      {/* Add Link Input Bar */}
      <form onSubmit={handleAddLink} className="flex gap-2 sm:gap-3 mb-10">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Link2 className="h-5 w-5 text-[var(--text-tertiary)]" />
          </div>
          <input
            type="text"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="Paste URL (e.g., github.com/username)"
            disabled={isSubmitting}
            className="w-full pl-11 pr-4 py-3.5 sm:py-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl focus:outline-none focus:border-[var(--accent-amber)]/50 focus:ring-1 focus:ring-[var(--accent-amber)]/30 transition-all text-sm sm:text-base text-[var(--text-primary)] placeholder-[var(--text-tertiary)] disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting || !newUrl.trim()}
          className="px-5 sm:px-7 py-3.5 sm:py-4 bg-[var(--accent-amber)] hover:bg-[var(--accent-amber-hover)] disabled:bg-[var(--bg-surface-elevated)] disabled:text-[var(--text-tertiary)] text-[var(--bg-primary)] rounded-xl font-semibold transition-all flex items-center gap-2 shadow-lg shadow-[var(--accent-amber)]/10 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add Link</span>
            </>
          )}
        </button>
      </form>

      {/* Banner Cards Stack with Reorder */}
      {loadingLinks ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[var(--text-tertiary)]">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-amber)]" />
          <p className="text-sm">Loading your roster...</p>
        </div>
      ) : links.length === 0 ? (
        <div className="text-center py-16 px-4 border border-dashed border-[var(--border-default)] rounded-2xl bg-[var(--bg-surface)]/50">
          <Link2 className="w-10 h-10 text-[var(--text-tertiary)] mx-auto mb-3" />
          <h3 className="font-heading text-lg font-semibold text-[var(--text-secondary)] mb-1">No links added yet</h3>
          <p className="text-sm text-[var(--text-tertiary)] max-w-sm mx-auto">
            Paste your first project, GitHub repository, or portfolio link above to generate a banner.
          </p>
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={links}
          onReorder={handleReorder}
          className="space-y-4 sm:space-y-6"
        >
          <AnimatePresence initial={false}>
            {links.map((link, index) => (
              <ReorderableCardItem
                key={link.id}
                link={link}
                index={index}
                totalLinks={links.length}
                onDelete={handleDeleteLink}
                onImageSelect={handleInitiateImageCrop}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}

      {/* Cropper Modal */}
      <CropModal
        isOpen={cropModalOpen}
        imageUrl={selectedFileUrl}
        onClose={() => {
          setCropModalOpen(false);
          setSelectedFileUrl(null);
          setActiveLinkId(null);
        }}
        onSave={handleSaveCroppedImage}
      />

      {/* Render QRCodeModal */}
      <QRCodeModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        username={displayUsername}
        displayName={user?.displayName || "My Roster"}
        avatarUrl={user?.photoURL || undefined}
      />

      {/* Render EditUsernameModal — guarded by !authLoading to prevent flash */}
      {user && (
        <EditUsernameModal
          isOpen={editUsernameOpen || (!authLoading && !authUsername)}
          onClose={() => setEditUsernameOpen(false)}
          uid={user.uid}
          currentUsername={authUsername || ""}
          onUpdated={() => {}} // AuthContext onSnapshot handles state update
          isMandatory={!authUsername}
        />
      )}
    </div>
  );
}
