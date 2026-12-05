import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Allowed: JPG, PNG, WebP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 5MB maximum size limit." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uniqueName = `crop-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    // Attempt Supabase Storage upload if credentials are configured
    const supabaseUrl =
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const cleanUrl = supabaseUrl.replace(/\/+$/, "");
        const uploadRes = await fetch(
          `${cleanUrl}/storage/v1/object/crop-images/${uniqueName}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${supabaseKey}`,
              apikey: supabaseKey,
              "Content-Type": file.type,
              "x-upsert": "true",
            },
            body: buffer,
          }
        );

        if (uploadRes.ok) {
          const publicUrl = `${cleanUrl}/storage/v1/object/public/crop-images/${uniqueName}`;
          return NextResponse.json(
            { url: publicUrl, storage: "supabase" },
            { status: 201 }
          );
        }
      } catch {
        // Fall through to guaranteed local storage fallback
      }
    }

    // Guaranteed local fallback in public/uploads/crops/
    const uploadDir = path.join(process.cwd(), "public", "uploads", "crops");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, uniqueName), buffer);

    return NextResponse.json(
      {
        url: `/uploads/crops/${uniqueName}`,
        storage: "local",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/upload:", error);
    return NextResponse.json(
      { error: "Failed to process image upload." },
      { status: 500 }
    );
  }
}
