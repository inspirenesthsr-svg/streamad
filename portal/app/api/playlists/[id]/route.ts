
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const json = await req.json();
    const schema = z.object({
        name: z.string().min(1),
        loop: z.boolean().optional(),
        scaling: z.string().optional(),
        transition: z.string().optional(),
        audioEnabled: z.boolean().optional(),
        items: z.array(
            z.object({
                mediaId: z.string(),
                duration: z.number().min(1),
            })
        ),
    });

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    try {
        // Verify ownership
        const existing = await prisma.playlist.findUnique({
            where: { id },
        });

        if (
            !existing ||
            existing.organizationId !== (session.user as any).organizationId
        ) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        // Transaction: Update name, delete old items, create new items
        const updated = await prisma.$transaction(async (tx) => {
            const pl = await tx.playlist.update({
                where: { id },
                data: {
                    name: parsed.data.name,
                    loop: parsed.data.loop,
                    scaling: parsed.data.scaling,
                    transition: parsed.data.transition,
                    audioEnabled: parsed.data.audioEnabled,
                },
            });

            // Delete existing items
            await tx.playlistItem.deleteMany({
                where: { playlistId: id },
            });

            // Add new items
            if (parsed.data.items.length > 0) {
                await tx.playlistItem.createMany({
                    data: parsed.data.items.map((item, index) => ({
                        playlistId: pl.id,
                        mediaId: item.mediaId,
                        order: index,
                        duration: item.duration,
                    })),
                });
            }
            return pl;
        });

        return NextResponse.json(updated);
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            { error: "Failed to update playlist" },
            { status: 500 }
        );
    }
}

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
        const existing = await prisma.playlist.findUnique({
            where: { id },
        });

        if (
            !existing ||
            existing.organizationId !== (session.user as any).organizationId
        ) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        await prisma.playlist.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            { error: "Failed to delete playlist" },
            { status: 500 }
        );
    }
}
