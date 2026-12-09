
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { INITIAL_DOOR_REGISTRY } from "@/components/hotel/scene-system/DoorRegistry";

const reservedDoorIds = new Set(["DR-R-003", "DR-L-003"]);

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

    if (scene.status === "published") {
      return NextResponse.json(
        { error: "Exhibition is already published" },
        { status: 400 }
      );
    }

    const occupiedDoors = await prisma.scene.findMany({
      where: {
        status: "published",
        doorId: {
          not: null,
        },
      },
      select: {
        doorId: true,
      },
    });

    const occupiedDoorIds = new Set([
      ...reservedDoorIds,
      ...occupiedDoors.map((item) => item.doorId).filter(
        (doorId): doorId is string => doorId !== null
      ),
    ]);

    const freeDoor = INITIAL_DOOR_REGISTRY.find(
      (door) => !occupiedDoorIds.has(door.id)
    );

    if (!freeDoor) {
      return NextResponse.json(
        { error: "No free exhibition doors available" },
        { status: 409 }
      );
    }

    const updatedScene = await prisma.scene.update({
      where: {
        id: scene.id,
      },
      data: {
        status: "published",
        doorId: freeDoor.id,
      },
    });

    return NextResponse.json({ scene: updatedScene });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This door has already been assigned" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to publish exhibition" },
      { status: 500 }
    );
  }
}
