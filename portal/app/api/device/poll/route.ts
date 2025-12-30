import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const uid = searchParams.get("uid");

    if (!uid) {
        return NextResponse.json({ error: "Missing UID" }, { status: 400 });
    }

    try {
        const device = await prisma.device.findUnique({
            where: { uid },
            include: {
                schedules: {
                    where: { active: true },
                    include: {
                        playlist: {
                            include: {
                                items: {
                                    include: { media: true },
                                    orderBy: { order: "asc" }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!device) {
            return NextResponse.json({ error: "Device not found" }, { status: 404 });
        }

        // Update status
        await prisma.device.update({
            where: { id: device.id },
            data: {
                status: "online",
                lastSeen: new Date()
            }
        });

        const activeSchedule = device.schedules[0];
        if (!activeSchedule) {
            return NextResponse.json({ playlist: [] });
        }

        const playlistData = activeSchedule.playlist;

        const playlist = playlistData.items.map(item => ({
            id: item.id,
            url: item.media.url, // URL path
            type: item.media.type,
            duration: item.duration
        }));

        return NextResponse.json({
            playlist,
            config: {
                loop: playlistData.loop,
                scaling: playlistData.scaling,
                transition: playlistData.transition,
                audioEnabled: playlistData.audioEnabled
            }
        });

    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
