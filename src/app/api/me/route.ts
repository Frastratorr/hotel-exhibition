import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const userSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
  bio: true,
  createdAt: true,
};

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: userSelect,
  });

  if (!user) {
    return NextResponse.json({ user: null }, { status: 404 });
  }

  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const data: {
      name?: string;
      bio?: string;
    } = {};

    if (Object.prototype.hasOwnProperty.call(body, "name")) {
      if (typeof body.name !== "string") {
        return NextResponse.json(
          { error: "Invalid name" },
          { status: 400 }
        );
      }

      const name = body.name.trim();

      if (name.length < 2 || name.length > 40) {
        return NextResponse.json(
          { error: "Name must contain between 2 and 40 characters" },
          { status: 400 }
        );
      }

      data.name = name;
    }

    if (Object.prototype.hasOwnProperty.call(body, "bio")) {
      if (typeof body.bio !== "string") {
        return NextResponse.json(
          { error: "Invalid biography" },
          { status: 400 }
        );
      }

      const bio = body.bio.trim();

      if (bio.length > 500) {
        return NextResponse.json(
          { error: "Biography must be 500 characters or less" },
          { status: 400 }
        );
      }

      data.bio = bio;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No profile fields provided" },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data,
      select: userSelect,
    });

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile" },
      { status: 500 }
    );
  }
}