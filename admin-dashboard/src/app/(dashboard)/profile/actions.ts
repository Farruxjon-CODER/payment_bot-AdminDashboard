"use server";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { revalidatePath } from "next/cache";

export async function updateAdminCredentials(data: {
  phone: string;
  password: string;
}) {
  // Always update the logged-in admin, never an id sent by the browser
  const admin = await requireAdmin();

  const phone = data.phone.trim();
  if (!/^\d{9,15}$/.test(phone)) {
    return { success: false, error: "Telefon raqam noto'g'ri formatda." };
  }

  // Empty password = keep the current one
  const newPassword = data.password;
  if (newPassword && newPassword.length < 8) {
    return {
      success: false,
      error: "Parol kamida 8 ta belgidan iborat bo'lishi kerak.",
    };
  }

  try {
    await db.admin.update({
      where: { id: admin.id },
      data: {
        phone,
        ...(newPassword ? { password: await hashPassword(newPassword) } : {}),
      },
    });

    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("Failed to update admin:", error);
    return { success: false, error: "Tizim xatoligi yuz berdi." };
  }
}
