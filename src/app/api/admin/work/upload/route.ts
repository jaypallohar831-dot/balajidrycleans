/**
 * POST /api/admin/work/upload
 * ───────────────────────────
 * Upload work project photos directly from admin device (Mobile/Desktop).
 * Verifies image magic bytes before storing.
 */

import { NextRequest } from "next/server";
import path from "node:path";
import fs from "node:fs";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/server";
import { ok, fail } from "@/lib/response";

function detectVerifiedImageType(
  buf: Buffer
): { ext: ".jpg" | ".png" | ".webp"; mime: string } | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: ".jpg", mime: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: ".png", mime: "image/png" };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: ".webp", mime: "image/webp" };
  }

  return null;
}

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin(request);
  if (!admin) {
    return fail("UNAUTHORIZED", "Admin authorization required.", 401);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return fail("VALIDATION_ERROR", "Please select an image file to upload.", 422);
    }

    // Check size limit: 10MB
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size === 0 || file.size > MAX_SIZE) {
      return fail("VALIDATION_ERROR", "Image size must be between 1 byte and 10MB.", 422);
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Cryptographically/binary inspect magic bytes instead of trusting client MIME/extension
    const verified = detectVerifiedImageType(buffer);
    if (!verified) {
      return fail(
        "VALIDATION_ERROR",
        "Invalid image file. Only genuine JPG, PNG, and WEBP images are supported.",
        422
      );
    }

    const filename = `work_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${verified.ext}`;

    // 1. If Supabase is configured, upload to Supabase Cloud Storage
    const isMock =
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR_PROJECT");

    if (!isMock) {
      try {
        const db = getServiceClient();
        const { error: uploadError } = await db.storage
          .from("works")
          .upload(filename, buffer, {
            contentType: verified.mime,
            upsert: true,
          });

        if (!uploadError) {
          const { data: publicUrlData } = db.storage
            .from("works")
            .getPublicUrl(filename);

          if (publicUrlData?.publicUrl) {
            return ok({ url: publicUrlData.publicUrl, filename });
          }
        } else {
          console.warn("[WorkUpload:SupabaseStorageFallback]", uploadError.message);
        }
      } catch (storageErr) {
        console.warn("[WorkUpload:StorageFallback]", storageErr);
      }
    }

    // 2. Fallback: Save to local public/uploads/work
    const uploadDir = path.join(process.cwd(), "public", "uploads", "work");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/work/${filename}`;
    return ok({ url: publicUrl, filename });
  } catch (err: unknown) {
    console.error("[WorkUpload:POST_ERROR]", err);
    return fail("SERVER_ERROR", "Image upload failed. Please try again.", 500);
  }
}
