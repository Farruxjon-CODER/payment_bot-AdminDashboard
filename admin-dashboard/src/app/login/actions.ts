"use server";

import { db } from "@/lib/db";
import { hashPassword, isHashed, verifyPassword } from "@/lib/password";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from "@/lib/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAction(
  prevState: { error: string | null },
  formData: FormData
) {
  const phone = formData.get("phone") as string;
  const password = formData.get("password") as string;

  if (!phone || !password) {
    return { error: "Iltimos, telefon raqam va parolni kiriting." };
  }

  const admin = await db.admin.findUnique({
    where: { phone },
  });

  if (!admin || !(await verifyPassword(password, admin.password))) {
    return { error: "Telefon raqam yoki parol noto'g'ri." };
  }

  // Upgrade legacy plain-text passwords to a hash on first successful login
  if (!isHashed(admin.password)) {
    await db.admin.update({
      where: { id: admin.id },
      data: { password: await hashPassword(password) },
    });
  }

  // Signed, HTTP-only session cookie
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, await createSessionToken(admin.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect("/");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
