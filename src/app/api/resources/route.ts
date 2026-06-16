import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCSRF } from "@/lib/auth";

export async function GET() {
  try {
    const resources = await prisma.resource.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ resources });
  } catch (error) {
    console.error("Fetch resources error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAuthenticatedUser();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await verifyCSRF())) {
      return NextResponse.json({ error: "CSRF token mismatch" }, { status: 403 });
    }

    const { name, type, capacity, location, status } = await request.json();

    if (!name || !type || !capacity || !location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (type !== "ROOM" && type !== "DESK") {
      return NextResponse.json({ error: "Invalid type. Must be ROOM or DESK" }, { status: 400 });
    }

    const resource = await prisma.resource.create({
      data: {
        name,
        type,
        capacity: Number(capacity),
        location,
        status: status || "AVAILABLE",
      },
    });

    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    console.error("Create resource error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
