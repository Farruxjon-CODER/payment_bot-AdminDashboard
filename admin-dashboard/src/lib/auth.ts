import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/** Returns the logged-in admin, or null if the session is missing or invalid. */
export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const adminId = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (adminId === null) return null;
  return db.admin.findUnique({
    where: { id: adminId },
    select: { id: true, phone: true },
  });
}

/** Use at the top of every server action: throws if the caller is not an admin. */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}
