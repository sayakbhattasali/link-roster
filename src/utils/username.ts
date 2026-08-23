import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Basic format validation
export function validateUsernameFormat(username: string): {
  valid: boolean;
  error?: string;
} {
  const clean = username.trim().toLowerCase();

  if (clean.length < 3) return { valid: false, error: "Must be at least 3 characters" };
  if (clean.length > 20) return { valid: false, error: "Cannot exceed 20 characters" };
  if (!/^[a-z0-9_]+$/.test(clean)) {
    return { valid: false, error: "Only letters, numbers, and underscores (_) allowed" };
  }

  const reserved = ["dashboard", "api", "login", "admin", "settings"];
  if (reserved.includes(clean)) {
    return { valid: false, error: "This handle is reserved" };
  }

  return { valid: true };
}

// Check availability by querying the existing 'users' collection
export async function checkUsernameAvailability(
  username: string,
  currentUid: string
): Promise<boolean> {
  const clean = username.trim().toLowerCase();
  
  const q = query(collection(db, "users"), where("username", "==", clean));
  const snap = await getDocs(q);

  if (snap.empty) return true;
  // Available if the found user is the current user
  return snap.docs[0].id === currentUid;
}

// Save directly to the user's document
export async function claimUsername(
  uid: string,
  newUsername: string
): Promise<void> {
  const clean = newUsername.trim().toLowerCase();
  const userRef = doc(db, "users", uid);

  await setDoc(
    userRef,
    {
      username: clean,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
