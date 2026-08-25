"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, AlertCircle, Loader2, AtSign } from "lucide-react";
import {
  validateUsernameFormat,
  checkUsernameAvailability,
  claimUsername,
} from "@/utils/username";

interface EditUsernameModalProps {
  isOpen: boolean;
  onClose: () => void;
  uid: string;
  currentUsername: string;
  onUpdated: (newUsername: string) => void;
  isMandatory?: boolean;
}

export function EditUsernameModal({
  isOpen,
  onClose,
  uid,
  currentUsername,
  onUpdated,
  isMandatory = false,
}: EditUsernameModalProps) {
  const [inputVal, setInputVal] = useState(currentUsername);
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setInputVal(currentUsername);
    setIsAvailable(null);
    setErrorMessage(null);
  }, [currentUsername, isOpen]);

  // Debounced availability check
  useEffect(() => {
    const clean = inputVal.trim().toLowerCase();
    if (!clean) {
      setIsAvailable(null);
      setErrorMessage(null);
      return;
    }

    const validation = validateUsernameFormat(clean);
    if (!validation.valid) {
      setIsAvailable(false);
      setErrorMessage(validation.error || "Invalid format");
      return;
    }

    if (clean === currentUsername.toLowerCase()) {
      setIsAvailable(true);
      setErrorMessage(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsChecking(true);
        const available = await checkUsernameAvailability(clean, uid);
        setIsAvailable(available);
        setErrorMessage(available ? null : "Username is already taken");
      } catch (err) {
        console.error("Availability check error:", err);
      } finally {
        setIsChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [inputVal, currentUsername, uid]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputVal.trim().toLowerCase();
    if (!isAvailable || isSaving) return;

    try {
      setIsSaving(true);
      // Simple 1-step update to user doc:
      await claimUsername(uid, clean);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`roster_username_${uid}`, clean);
        } catch (_) {}
      }
      onUpdated(clean);
      onClose();
    } catch (err) {
      console.error("Failed to claim handle:", err);
      setErrorMessage("Failed to save handle.");
    } finally {
      setIsSaving(false);
    }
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
            onClick={!isMandatory ? onClose : undefined}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl shadow-2xl p-6 sm:p-8 z-10"
          >
            {!isMandatory && (
              <button
                onClick={onClose}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <h3 className="font-heading text-xl font-bold text-[var(--text-primary)] mb-2">Claim Your Handle</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              Choose a unique username for your personal Link Roster URL.
            </p>

            <form onSubmit={handleSave}>
              <div className="mb-4">
                <label className="block text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                  Custom Username
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-[var(--text-tertiary)] pointer-events-none">
                    <AtSign className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value.toLowerCase())}
                    placeholder="username"
                    className="w-full pl-10 pr-10 py-3 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl text-[var(--text-primary)] font-mono text-sm placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent-amber)]/50 transition-colors"
                    maxLength={20}
                    autoFocus
                  />
                  <div className="absolute right-3.5 flex items-center">
                    {isChecking ? (
                      <Loader2 className="w-4 h-4 text-[var(--text-tertiary)] animate-spin" />
                    ) : isAvailable === true ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : isAvailable === false ? (
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                    ) : null}
                  </div>
                </div>

                {/* URL Preview */}
                <p className="text-xs text-[var(--text-tertiary)] mt-2 font-mono">
                  linkroster.dev/
                  <span className="text-[var(--accent-amber)] font-semibold">
                    {inputVal.trim() || "your-name"}
                  </span>
                </p>

                {/* Error Message */}
                {errorMessage && (
                  <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                    {errorMessage}
                  </p>
                )}
              </div>

              <div className={`flex gap-3 mt-6 ${isMandatory ? 'justify-end' : ''}`}>
                {!isMandatory && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-1/2 py-3 px-4 bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] font-semibold text-sm rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!isAvailable || isSaving || isChecking}
                  className={`${isMandatory ? 'w-full' : 'w-1/2'} py-3 px-4 bg-[var(--accent-amber)] hover:bg-[var(--accent-amber-hover)] disabled:opacity-50 text-[var(--bg-primary)] font-semibold text-sm rounded-xl transition-all shadow-lg shadow-[var(--accent-amber)]/15 active:scale-95 flex items-center justify-center gap-2`}
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Claim Handle"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
