
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    try {
        const existing = await prisma.media.findUnique({
            where: { id },
        });

        if (
            !existing ||
            existing.organizationId !== (session.user as any).organizationId
        ) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        // Optional: Delete physical file if it's local
        // const filePath = path.join(process.cwd(), "public", existing.url);
        // if (fs.existsSync(filePath)) {
        //     fs.unlinkSync(filePath);
        // }
        // For now, we keep the file or implement robust file deletion later to avoid errors if file is missing.

        // Manually delete related playlist items first to ensure no constraint errors
        await prisma.playlistItem.deleteMany({
            where: { mediaId: id },
        });

        await prisma.media.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error(e);
        // Write error to a file for debugging
        const fs = require('fs');
        const path = require('path');
        const logPath = path.join(process.cwd(), 'debug_delete.log');
        fs.writeFileSync(logPath, `${new Date().toISOString()} - Error: ${e instanceof Error ? e.message : String(e)}\nStack: ${e instanceof Error ? e.stack : ''}\n`);

        return NextResponse.json(
            { error: e instanceof Error ? e.message : "Failed to delete media" },
            { status: 500 }
        );
    }
}
