import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // Rate Limiting: 5 registration requests per 15 minutes per IP
    const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const limitCheck = checkRateLimit(ip, 5, 15 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again in 15 minutes." },
        { status: 429, headers: { "X-RateLimit-Reset": limitCheck.reset.toString() } }
      );
    }

    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user (first user is ADMIN for easy initial setup, else MEMBER)
    const totalUsers = await prisma.user.count();
    const role = totalUsers === 0 ? "ADMIN" : "MEMBER";

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
    });

    return NextResponse.json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
