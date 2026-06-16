import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const now = new Date();

    // 1. Get all resources that are available in the database (not under maintenance)
    const availableResources = await prisma.resource.findMany({
      where: { status: "AVAILABLE" },
    });

    // 2. Get all active bookings right now (both pending approval and confirmed)
    const activeBookings = await prisma.spaceBooking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { lte: now },
        endTime: { gte: now },
      },
      select: {
        userId: true,
        resourceId: true,
      },
    });

    // 3. Calculate active users (total registered members in the database)
    const activeUsers = await prisma.user.count({
      where: { role: "MEMBER" },
    });

    // 4. Calculate available rooms and desks (total available minus those with active bookings right now)
    const bookedResourceIds = new Set(activeBookings.map((b) => b.resourceId));

    const availableRooms = availableResources.filter(
      (r) => r.type === "ROOM" && !bookedResourceIds.has(r.id)
    ).length;

    const availableDesks = availableResources.filter(
      (r) => r.type === "DESK" && !bookedResourceIds.has(r.id)
    ).length;

    return NextResponse.json({
      activeUsers,
      availableRooms,
      availableDesks,
    });
  } catch (error) {
    console.error("Fetch stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
