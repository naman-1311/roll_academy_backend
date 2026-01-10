import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const visibility = (formData.get("visibility") as string) || "PRIVATE";
    const uploadedById = formData.get("uploadedById") as string | null;
    const gymId = formData.get("gymId") as string | null;
    const targetedId = formData.get("targetedId") as string | null;

    console.log("📹 Uploading video:", { title, gymId, targetedId, uploadedById });

    if (!file) {
      return new NextResponse("No file uploaded", { status: 400 });
    }

    // Convert file into buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create uploads folder if not exist
    const uploadsDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadsDir, { recursive: true });

    // Create file path
    const filePath = path.join(uploadsDir, file.name);

    // Save file
    await writeFile(filePath, buffer);

    // URL to saved file
    const url = `/uploads/${file.name}`;

    // Save to database
    const video = await prisma.video.create({
      data: {
        title,
        description: description || "",
        visibility: visibility === "PUBLIC" ? "PUBLIC" : "PRIVATE",
        url,
        gymId: gymId || undefined,
        targetedId: targetedId || undefined,
        uploadedById: uploadedById || undefined,
      },
    });

    console.log("✅ Video created:", video.id);
    return NextResponse.json(video);
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    return new NextResponse("Error uploading video", { status: 500 });
  }
}
