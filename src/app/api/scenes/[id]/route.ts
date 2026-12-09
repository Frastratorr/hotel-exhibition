
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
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
    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const modelUrl =
      typeof body.modelUrl === "string"
        ? body.modelUrl.trim()
        : "";

    const rawTags: unknown[] = Array.isArray(body.tags)
      ? body.tags
      : [];

    const tags: string[] = Array.from(
      new Set(
        rawTags
          .filter((tag): tag is string => typeof tag === "string")
          .map((tag) => tag.trim().toLowerCase())
          .filter((tag) => tag.length > 0 && tag.length <= 24)
      )
    ).slice(0, 8);

    if (title.length < 2 || title.length > 60) {
      return NextResponse.json(
        { error: "Title must contain between 2 and 60 characters" },
        { status: 400 }
      );
    }

    if (description.length > 500) {
      return NextResponse.json(
        { error: "Description is too long" },
        { status: 400 }
      );
    }

    if (!modelUrl || !modelUrl.startsWith("https://")) {
      return NextResponse.json(
        { error: "A valid model URL is required" },
        { status: 400 }
      );
    }

    const existingScene = await prisma.scene.findFirst({
      where: {
        id,
        authorId: session.user.id,
      },
    });

    if (!existingScene) {
      return NextResponse.json(
        { error: "Scene not found" },
        { status: 404 }
      );
    }

    const scene = await prisma.scene.update({
      where: { id },
      data: {
        title,
        description,
        modelUrl,
        tags,
      },
    });

    return NextResponse.json({ scene });
  } catch {
    return NextResponse.json(
      { error: "Unable to update scene" },
      { status: 500 }
    );
  }
}
