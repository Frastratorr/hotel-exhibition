
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const scene = await prisma.scene.findFirst({
      where: {
        id,
        authorId: session.user.id,
      },
    });

    if (!scene) {
      return NextResponse.json(
        { error: "Exhibition not found" },
        { status: 404 }
      );
    }

    if (scene.status !== "published") {
      return NextResponse.json(
        { error: "Exhibition is not published" },
        { status: 400 }
      );
    }

    const updatedScene = await prisma.scene.update({
      where: {
        id: scene.id,
      },
      data: {
        status: "draft",
        doorId: null,
      },
    });

    return NextResponse.json({ scene: updatedScene });
  } catch {
    return NextResponse.json(
      { error: "Unable to unpublish exhibition" },
      { status: 500 }
    );
  }
}
