import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.resolve(process.cwd(), "prisma/dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database (Spaces Only)...");

  // Clear existing data
  await prisma.spaceBooking.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.resource.deleteMany({});

  // Hash passwords
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const memberPasswordHash = await bcrypt.hash("member123", 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: "System Admin (Librarian)",
      email: "admin@bookwork.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const member = await prisma.user.create({
    data: {
      name: "John Doe (Member)",
      email: "member@bookwork.com",
      passwordHash: memberPasswordHash,
      role: "MEMBER",
    },
  });

  console.log("Created users:", { admin: admin.email, member: member.email });

  // Create Resources (Rooms & Desks)
  const resources = [
    {
      name: "ห้องศึกษากลุ่ม A",
      type: "ROOM",
      capacity: 6,
      location: "ชั้น 2, โซนตะวันออก",
      status: "AVAILABLE",
    },
    {
      name: "ห้องศึกษากลุ่ม B",
      type: "ROOM",
      capacity: 4,
      location: "ชั้น 2, โซนตะวันออก",
      status: "AVAILABLE",
    },
    {
      name: "ห้องศึกษากลุ่ม C (จออัจฉริยะ)",
      type: "ROOM",
      capacity: 8,
      location: "ชั้น 2, โซนตะวันตก",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะเดี่ยว 01",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนเงียบสงบ A",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะเดี่ยว 02",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนเงียบสงบ A",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะเดี่ยว 03",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนเงียบสงบ B",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะเดี่ยว 04",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนเงียบสงบ B",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะริมหน้าต่าง 05",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนวิวสวน",
      status: "AVAILABLE",
    },
    {
      name: "โต๊ะริมหน้าต่าง 06",
      type: "DESK",
      capacity: 1,
      location: "ชั้น 1, โซนวิวสวน",
      status: "AVAILABLE",
    },
  ];

  for (const resource of resources) {
    await prisma.resource.create({ data: resource });
  }
  console.log(`Created ${resources.length} library space resources.`);

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
