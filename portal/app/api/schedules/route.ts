import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const schema = z.object({
        deviceId: z.string(),
        playlistId: z.string(),
    });

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    try {
        // Upsert: If device has a schedule, update it. Else create.
        // We assume one active schedule per device.
        // We need to check if existing schedule exists.
        // Prisma upsert requires unique constraint. simple 'deviceId' unique?
        // Our model: Schedule { id, deviceId, active }
        // We didn't enforce unique active schedule in schema.
        // So we'll updateMany to set active=false, then create new active?
        // Or just findFirst active and update.

        // Transaction
        await prisma.$transaction(async (tx) => {
            // Deactivate old schedules
            await tx.schedule.updateMany({
                where: {
                    deviceId: parsed.data.deviceId,
                    active: true,
                    organizationId: (session.user as any).organizationId
                },
                data: { active: false }
            });

            // Create new active schedule
            await tx.schedule.create({
                data: {
                    organizationId: (session.user as any).organizationId,
                    deviceId: parsed.data.deviceId,
                    playlistId: parsed.data.playlistId,
                    active: true
                }
            });
        });

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to schedule" }, { status: 500 });
    }
}
