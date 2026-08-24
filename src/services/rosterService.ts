import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface RosterLinkItem {
  id: string;
  url: string;
  title: string;
  domain: string;
  bgImage?: string;
  order: number;
  createdAt?: any;
}

// Fetch all links for a specific user
export async function getUserLinks(userId: string): Promise<RosterLinkItem[]> {
  const linksRef = collection(db, "users", userId, "links");
  const q = query(linksRef, orderBy("order", "asc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as RosterLinkItem[];
}

// Add or update a link in Firestore
export async function saveUserLink(
  userId: string,
  link: Omit<RosterLinkItem, "createdAt">
): Promise<void> {
  const linkRef = doc(db, "users", userId, "links", link.id);
  await setDoc(
    linkRef,
    {
      ...link,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Delete a link
export async function deleteUserLink(
  userId: string,
  linkId: string
): Promise<void> {
  const linkRef = doc(db, "users", userId, "links", linkId);
  await deleteDoc(linkRef);
}

// Update link image URL (e.g., after crop / Cloudflare upload)
export async function updateLinkImage(
  userId: string,
  linkId: string,
  imageUrl: string
): Promise<void> {
  const linkRef = doc(db, "users", userId, "links", linkId);
  await updateDoc(linkRef, {
    bgImage: imageUrl,
    updatedAt: serverTimestamp(),
  });
}

// Persist reordered array of links to Firestore
export async function updateLinksOrder(
  userId: string,
  reorderedLinks: RosterLinkItem[]
): Promise<void> {
  const batch = writeBatch(db);
  reorderedLinks.forEach((link, index) => {
    const linkRef = doc(db, "users", userId, "links", link.id);
    batch.update(linkRef, {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

