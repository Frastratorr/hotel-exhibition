
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import sharp from "sharp";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";


const maxFileSize = 12 * 1024 * 1024;
const supportedFormats = [
  "jpeg",
  "png",
  "webp",
  "avif",
  "tiff",
  "gif",
  "heif",
];

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const mode = formData.get("mode");
      const file = formData.get("avatar");

      if (mode !== "prepare" || !(file instanceof File)) {
        return NextResponse.json(
          { error: "Invalid image upload" },
          { status: 400 }
        );
      }

      if (file.size === 0 || file.size > maxFileSize) {
        return NextResponse.json(
          { error: "Image must be smaller than 12 MB" },
          { status: 400 }
        );
      }

      const input = Buffer.from(await file.arrayBuffer());
      const image = sharp(input, { animated: false });
      const metadata = await image.metadata();

      if (
        !metadata.format ||
        !supportedFormats.includes(metadata.format)
      ) {
        return NextResponse.json(
          { error: "Unsupported image format" },
          { status: 400 }
        );
      }

      const previewBuffer = await image
        .rotate()
        .resize(1600, 1600, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();

      const preview = `data:image/webp;base64,${previewBuffer.toString("base64")}`;

      return NextResponse.json({ preview });
    }

    if (contentType.includes("application/json")) {
      const body = await request.json();

      if (
        typeof body.image !== "string" ||
        typeof body.crop?.x !== "number" ||
        typeof body.crop?.y !== "number" ||
        typeof body.crop?.width !== "number" ||
        typeof body.crop?.height !== "number"
      ) {
        return NextResponse.json(
          { error: "Invalid crop data" },
          { status: 400 }
        );
      }

      const match = body.image.match(
        /^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/
      );

      if (!match) {
        return NextResponse.json(
          { error: "Invalid image data" },
          { status: 400 }
        );
      }

      const input = Buffer.from(match[1], "base64");

      const image = sharp(input);
      const metadata = await image.metadata();

      if (
        metadata.format !== "webp" ||
        !metadata.width ||
        !metadata.height
      ) {
        return NextResponse.json(
          { error: "Invalid preview image" },
          { status: 400 }
        );
      }

      const { x, y, width, height } = body.crop;

      const left = Math.round(x);
      const top = Math.round(y);
      const cropWidth = Math.round(width);
      const cropHeight = Math.round(height);

      if (
        left < 0 ||
        top < 0 ||
        cropWidth <= 0 ||
        cropHeight <= 0 ||
        left + cropWidth > metadata.width ||
        top + cropHeight > metadata.height
      ) {
        return NextResponse.json(
          { error: "Invalid crop dimensions" },
          { status: 400 }
        );
      }

      const output = await image
        .extract({
          left,
          top,
          width: cropWidth,
          height: cropHeight,
        })
        .resize(512, 512, {
          fit: "cover",
        })
        .webp({ quality: 82 })
        .toBuffer();

      const blob = await put(
        `avatars/${session.user.id}/${Date.now()}.webp`,
        output,
        {
          access: "public",
          addRandomSuffix: true,
          contentType: "image/webp",
        }
      );

      const user = await prisma.user.update({
        where: {
          id: session.user.id,
        },
        data: {
          image: blob.url,
        },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          createdAt: true,
        },
      });

      return NextResponse.json({ user });
    }

    return NextResponse.json(
      { error: "Unsupported request" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process or upload image" },
      { status: 500 }
    );
  }
}
