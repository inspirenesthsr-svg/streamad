import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";

export async function GET() {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const media = await prisma.media.findMany({
        where: {
            organizationId: (session.user as any).organizationId,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(media);
}

export async function POST(req: Request) {
    console.log("POST /api/media started");
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
        return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = Date.now() + "_" + file.name.replace(/\s/g, "_");

    try {
        const uploadDir = path.join(process.cwd(), "public/uploads");
        // Ensure directory exists
        // await mkdir(uploadDir, { recursive: true }); // imports needed

        await writeFile(path.join(uploadDir, filename), buffer);

        const media = await prisma.media.create({
            data: {
                filename: file.name,
                url: "/uploads/" + filename,
                type: file.type.startsWith("video") ? "video" : "image",
                organizationId: (session.user as any).organizationId,
                duration: 10, // Default duration
            },
        });

        return NextResponse.json(media);
    } catch (e) {
        console.error("Upload error:", e);
        return NextResponse.json({ error: "Upload failed: " + (e as Error).message }, { status: 500 });
    }
}
