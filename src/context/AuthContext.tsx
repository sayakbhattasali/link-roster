"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  username: string | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  username: null,
  loading: true,
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeDoc: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        // Fast-path: Check local cache first to provide immediate username and avoid any layout/modal flash
        let cachedUsername: string | null = null;
        if (typeof window !== "undefined") {
          try {
            cachedUsername = localStorage.getItem(`roster_username_${currentUser.uid}`);
            if (cachedUsername) {
              setUsername(cachedUsername);
            }
          } catch (_) {}
        }

        try {
          const userRef = doc(db, "users", currentUser.uid);

          // 1. Fetch user doc directly from Firestore FIRST before marking loading as false
          const userSnap = await getDoc(userRef);
          let resolvedUsername: string | null = null;

          if (userSnap.exists()) {
            const data = userSnap.data();
            if (data && typeof data.username === "string" && data.username.trim()) {
              resolvedUsername = data.username.trim();
            }
          }

          // Update username and local cache with verified Firestore state
          setUsername(resolvedUsername);
          if (typeof window !== "undefined") {
            try {
              if (resolvedUsername) {
                localStorage.setItem(`roster_username_${currentUser.uid}`, resolvedUsername);
              } else {
                localStorage.removeItem(`roster_username_${currentUser.uid}`);
              }
            } catch (_) {}
          }

          // 2. Attach real-time listener for ongoing updates (e.g. username updates from another tab/modal)
          if (unsubscribeDoc) {
            unsubscribeDoc();
          }

          unsubscribeDoc = onSnapshot(
            userRef,
            (docSnap) => {
              if (docSnap.exists()) {
                const data = docSnap.data();
                if (data && typeof data.username === "string" && data.username.trim()) {
                  const newUname = data.username.trim();
                  setUsername(newUname);
                  if (typeof window !== "undefined") {
                    try {
                      localStorage.setItem(`roster_username_${currentUser.uid}`, newUname);
                    } catch (_) {}
                  }
                } else if (!docSnap.metadata.hasPendingWrites && (!data || !data.username)) {
                  // Confirmed server state: user doc has no username
                  setUsername(null);
                  if (typeof window !== "undefined") {
                    try {
                      localStorage.removeItem(`roster_username_${currentUser.uid}`);
                    } catch (_) {}
                  }
                }
              }
            },
            (err) => {
              console.error("Error subscribing to user doc:", err);
            }
          );

          // 3. Mark loading as completed ONLY after username is properly resolved
          setLoading(false);

          // 4. Background profile sync (only if user doc is missing basic profile fields)
          if (!userSnap.exists() || !userSnap.data()?.email) {
            await setDoc(
              userRef,
              {
                displayName: currentUser.displayName || "",
                email: currentUser.email || "",
                photoURL: currentUser.photoURL || "",
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setLoading(false);
        }
      } else {
        setUsername(null);
        setLoading(false);
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = undefined;
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  const signInWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        const userRef = doc(db, "users", res.user.uid);
        await setDoc(
          userRef,
          {
            displayName: res.user.displayName || "",
            email: res.user.email || "",
            photoURL: res.user.photoURL || "",
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      throw error;
    }
  };

  const signOutUser = async () => {
    try {
      if (user && typeof window !== "undefined") {
        try {
          localStorage.removeItem(`roster_username_${user.uid}`);
        } catch (_) {}
      }
      await signOut(auth);
      setUser(null);
      setUsername(null);
    } catch (error) {
      console.error("Sign-Out Error:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, username, loading, signInWithGoogle, signOutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
