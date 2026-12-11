import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  const phone = process.env.ADMIN_PHONE;
  const password = process.env.ADMIN_PASSWORD;

  if (!phone || !password || password.length < 8) {
    throw new Error(
      "Set ADMIN_PHONE and ADMIN_PASSWORD (min 8 characters) in .env before seeding."
    );
  }

  // Check if admin already exists
  const existingAdmin = await prisma.admin.findUnique({
    where: { phone },
  });

  if (existingAdmin) {
    console.log(`✅ Admin user with phone ${phone} already exists.`);
  } else {
    await prisma.admin.create({
      data: {
        phone,
        password: await hashPassword(password),
      },
    });
    console.log(`✅ Successfully created default Admin (Phone: ${phone})`);
  }

  console.log("✅ Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
