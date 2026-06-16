import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCSRF } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let bookings;
    if (session.role === "ADMIN") {
      bookings = await prisma.spaceBooking.findMany({
        include: {
          user: {
            select: { name: true, email: true },
          },
          resource: true,
        },
        orderBy: { startTime: "desc" },
      });
    } else {
      bookings = await prisma.spaceBooking.findMany({
        where: { userId: session.userId },
        include: {
          resource: true,
        },
        orderBy: { startTime: "desc" },
      });
    }

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Fetch space bookings error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await verifyCSRF())) {
      return NextResponse.json({ error: "CSRF token mismatch" }, { status: 403 });
    }

    const { resourceId, startTime, endTime } = await request.json();

    if (!resourceId || !startTime || !endTime) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return NextResponse.json({ error: "Invalid date format" }, { status: 400 });
    }

    if (start >= end) {
      return NextResponse.json({ error: "Start time must be before end time" }, { status: 400 });
    }

    // Check if resource exists and is available
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
    });

    if (!resource) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    if (resource.status === "MAINTENANCE") {
      return NextResponse.json({ error: "This space is currently under maintenance" }, { status: 400 });
    }

    // Collision Check (Overlap Check) in UTC:
    // A booking overlaps if: start < existing.endTime AND end > existing.startTime
    const overlappingBooking = await prisma.spaceBooking.findFirst({
      where: {
        resourceId,
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });

    if (overlappingBooking) {
      return NextResponse.json(
        { error: "This space is already booked during your selected time slot." },
        { status: 400 }
      );
    }

    // Determine default status: ROOM bookings require approval (PENDING), DESK bookings are CONFIRMED immediately.
    const status = resource.type === "ROOM" ? "PENDING" : "CONFIRMED";

    const booking = await prisma.spaceBooking.create({
      data: {
        userId: session.userId,
        resourceId,
        startTime: start,
        endTime: end,
        status,
      },
      include: {
        resource: true,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("Create space booking error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
