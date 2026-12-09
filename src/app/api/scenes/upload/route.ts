
import { NextResponse } from "next/server";
import {
  handleUpload,
  type HandleUploadBody,
} from "@vercel/blob/client";
import { auth } from "@/auth";

const maxFileSize = 50 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const userId = session.user.id;

  try {
    const body = (await request.json()) as HandleUploadBody;

    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const expectedPrefix = `scenes/${userId}/`;

        if (
          !pathname.startsWith(expectedPrefix) ||
          !pathname.toLowerCase().endsWith(".glb")
        ) {
          throw new Error("Invalid model path");
        }

        return {
          allowedContentTypes: [
            "model/gltf-binary",
            "application/octet-stream",
          ],
          maximumSizeInBytes: maxFileSize,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId }),
        };
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to prepare upload",
      },
      { status: 400 }
    );
  }
}
