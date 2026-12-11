import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { ProfileForm } from "./client";

export default async function ProfilePage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login");

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Profil</h2>
        <p className="text-muted-foreground">
          Tizim boshqaruvchisi ma'lumotlarini tahrirlash.
        </p>
      </div>

      <div className="rounded-md border bg-white p-6 shadow-sm">
        <ProfileForm admin={admin} />
      </div>
    </div>
  );
}
