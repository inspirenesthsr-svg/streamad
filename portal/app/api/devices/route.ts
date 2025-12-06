import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function GET() {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const devices = await prisma.device.findMany({
        where: {
            organizationId: (session.user as any).organizationId,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(devices);
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user || !(session.user as any).organizationId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const schema = z.object({
        name: z.string().min(1),
    });

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
        return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    // Generate a random 6-digit code for UID (Pairing Code)
    // In a real app, we might handle collisions, but collision probability is low for simple MVP or we retry.
    const uid = Math.floor(100000 + Math.random() * 900000).toString();

    try {
        const device = await prisma.device.create({
            data: {
                name: parsed.data.name,
                uid: uid,
                organizationId: (session.user as any).organizationId,
                status: "pending", // Waiting for TV to connect
            },
        });
        return NextResponse.json(device);
    } catch (e) {
        return NextResponse.json({ error: "Failed to create device" }, { status: 500 });
    }
}
