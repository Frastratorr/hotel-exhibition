
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const scenes = await prisma.scene.findMany({
      where: {
        status: "published",
        doorId: {
          not: null,
        },
      },
      select: {
        id: true,
        title: true,
        authorId: true,
        modelUrl: true,
        doorId: true,
        status: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({
      scenes: scenes.map((scene) => ({
        id: scene.id,
        title: scene.title,
        creatorId: scene.authorId,
        modelUrl: scene.modelUrl,
        doorId: scene.doorId,
        targetSize: 10,
        status: "published" as const,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load published scenes" },
      { status: 500 }
    );
  }
}
