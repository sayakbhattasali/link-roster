import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BannerCard } from "@/components/BannerCard";
import { RosterLinkItem } from "@/services/rosterService";
import { getHighResAvatarUrl } from "@/utils/avatar";

export default async function PublicRosterPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const cleanUsername = username.toLowerCase();

  // Find user doc matching this handle directly from users collection
  const userQuery = query(
    collection(db, "users"),
    where("username", "==", cleanUsername)
  );
  const userSnap = await getDocs(userQuery);

  if (userSnap.empty) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--text-secondary)] text-sm">
        Profile @{cleanUsername} not found.
      </div>
    );
  }

  const userDoc = userSnap.docs[0];
  const uid = userDoc.id;
  const profile = userDoc.data();

  // Fetch the user's links
  const linksSnap = await getDocs(
    query(collection(db, "users", uid, "links"), orderBy("order", "asc"))
  );

  const links: RosterLinkItem[] = linksSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title || "",
      url: data.url || "",
      domain: data.domain || "",
      bgImage: data.bgImage || "",
      order: data.order ?? 0,
      createdAt: null,
      updatedAt: null,
    };
  });

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center mb-12">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[2px] bg-gradient-to-tr from-[var(--accent-amber)] via-[var(--accent-amber-hover)] to-[var(--accent-teal)] shadow-xl shadow-[var(--accent-amber)]/10 mb-4">
          <div className="w-full h-full rounded-full overflow-hidden bg-[var(--bg-surface)]">
            {profile.photoURL ? (
              <img
                src={getHighResAvatarUrl(profile.photoURL)}
                alt={profile.displayName || "Profile"}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-[var(--accent-amber)] font-heading">
                {profile.displayName ? profile.displayName.charAt(0).toUpperCase() : "U"}
              </div>
            )}
          </div>
        </div>

        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-1">
          {profile.displayName || "User"}
        </h1>
        <p className="text-[var(--accent-amber)] text-sm font-medium mb-3">
          @{profile.username || cleanUsername}
        </p>
        {profile.bio && (
          <p className="text-[var(--text-secondary)] text-sm max-w-md leading-relaxed">
            {profile.bio}
          </p>
        )}
      </div>

      {/* Visual Banners List */}
      <div className="space-y-4 sm:space-y-6">
        {links.length === 0 ? (
          <div className="text-center py-16 text-[var(--text-tertiary)] text-sm">
            This roster has no public links yet.
          </div>
        ) : (
          links.map((link) => (
            <BannerCard key={link.id} data={link} isPublicView={true} />
          ))
        )}
      </div>
    </div>
  );
}
