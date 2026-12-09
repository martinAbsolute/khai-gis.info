import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAuthenticatedNextjs } from "@/lib/auth/nextjs";
import { uploadKinds, type UploadKind } from "@/lib/uploads";

/**
 * Issues short-lived client tokens so the admin uploads files straight from
 * the browser to Vercel Blob. Only signed-in editors get a token.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!(await isAuthenticatedNextjs())) throw new Error("Not signed in");
        const kind = (clientPayload ?? "image") as UploadKind;
        const rules = uploadKinds[kind] ?? uploadKinds.image;
        return {
          allowedContentTypes: rules.contentTypes,
          maximumSizeInBytes: rules.maxBytes,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 365,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
