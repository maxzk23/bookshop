import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCSRF } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const session = await getAuthenticatedUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await verifyCSRF())) {
      return NextResponse.json({ error: "CSRF token mismatch" }, { status: 403 });
    }

    const { status } = await request.json();
    if (!status) {
      return NextResponse.json({ error: "Missing status field" }, { status: 400 });
    }

    const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const booking = await prisma.spaceBooking.findUnique({
      where: { id },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Role verification:
    // - Member can only change status to "CANCELLED", and only for their own booking.
    // - Admin can change status to anything.
    if (session.role !== "ADMIN") {
      if (booking.userId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (status !== "CANCELLED") {
        return NextResponse.json({ error: "Members can only cancel bookings" }, { status: 400 });
      }
    }

    const updatedBooking = await prisma.spaceBooking.update({
      where: { id },
      data: { status },
      include: { resource: true },
    });

    return NextResponse.json({ booking: updatedBooking });
  } catch (error) {
    console.error("Update space booking error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
