"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, Smartphone, QrCode } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const features = [
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: "Rich Banners",
    desc: "Upload custom backgrounds and crop them perfectly for any screen.",
    accentColor: "var(--accent-amber)",
    accentBg: "var(--accent-amber-muted)",
  },
  {
    icon: <Smartphone className="w-5 h-5" />,
    title: "Responsive",
    desc: "Looks flawless on ultra-wides, tablets, and compact phones.",
    accentColor: "var(--accent-teal)",
    accentBg: "var(--accent-teal-muted)",
  },
  {
    icon: <QrCode className="w-5 h-5" />,
    title: "Resume Ready",
    desc: "Generate print-optimized QR codes for your portfolio instantly.",
    accentColor: "var(--accent-amber)",
    accentBg: "var(--accent-amber-muted)",
  },
];

export default function LandingPage() {
  const { user, signInWithGoogle } = useAuth();
  const router = useRouter();

  return (
    <div className="relative flex flex-col items-center justify-center flex-grow overflow-hidden px-4 sm:px-6">
      {/* Warm ambient background glow */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none" 
        style={{
          background: "radial-gradient(ellipse at center, rgba(232,168,56,0.06) 0%, rgba(59,155,143,0.03) 40%, transparent 70%)",
        }} 
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center mt-12 sm:mt-20 mb-20 sm:mb-32">
        <h1 className="font-heading text-4xl xs:text-5xl sm:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
          <span className="bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-primary)] to-[var(--text-secondary)] bg-clip-text text-transparent">
            Your links,
          </span>
          <br className="hidden sm:block" />
          <span className="bg-gradient-to-b from-[var(--text-primary)] to-[var(--text-tertiary)] bg-clip-text text-transparent">
            visually mastered.
          </span>
        </h1>

        <p className="text-base sm:text-xl text-[var(--text-secondary)] mb-10 sm:mb-12 max-w-2xl mx-auto leading-relaxed px-2">
          Link Roster transforms your digital footprint into striking, customizable banners. Built for developers, designers, and professionals who demand a premium aesthetic.
        </p>

        {/* Action Button */}
        <button
          onClick={async () => {
            if (user) {
              router.push("/dashboard");
              return;
            }
            try {
              await signInWithGoogle();
              router.push("/dashboard");
            } catch (err) {
              console.error("Popup error:", err);
            }
          }}
          className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-[var(--accent-amber)] text-[var(--bg-primary)] font-semibold rounded-xl text-base sm:text-lg hover:bg-[var(--accent-amber-hover)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer shadow-lg shadow-[var(--accent-amber)]/10"
        >
          {user ? "Go to Dashboard" : "Sign in to create your roster"}
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Feature Grid */}
      <div className="grid sm:grid-cols-3 gap-5 max-w-5xl mx-auto pb-24 relative z-10 w-full">
        {features.map((feat, i) => (
          <div
            key={i}
            className="group p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="w-8 h-0.5 rounded-full mb-5" style={{ background: feat.accentColor, opacity: 0.6 }} />
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
              style={{ background: feat.accentBg, color: feat.accentColor }}
            >
              {feat.icon}
            </div>
            <h3 className="font-heading text-xl font-semibold mb-2 text-[var(--text-primary)]">{feat.title}</h3>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
