import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function GET() {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const playlists = await prisma.playlist.findMany({
        where: {
            organizationId: (session.user as any).organizationId,
        },
        include: {
            items: {
                include: { media: true },
                orderBy: { order: 'asc' }
            }
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(playlists);
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const schema = z.object({
        name: z.string().min(1),
        items: z.array(z.object({
            mediaId: z.string(),
            duration: z.number().min(1)
        }))
    });

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    try {
        // Transaction to create playlist and items
        const playlist = await prisma.$transaction(async (tx) => {
            const pl = await tx.playlist.create({
                data: {
                    name: parsed.data.name,
                    organizationId: (session.user as any).organizationId,
                }
            });

            // Add items
            if (parsed.data.items.length > 0) {
                await tx.playlistItem.createMany({
                    data: parsed.data.items.map((item, index) => ({
                        playlistId: pl.id,
                        mediaId: item.mediaId,
                        order: index,
                        duration: item.duration
                    }))
                });
            }
            return pl;
        });

        return NextResponse.json(playlist);
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to create playlist" }, { status: 500 });
    }
}
