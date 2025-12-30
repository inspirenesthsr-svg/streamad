
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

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
        const existing = await prisma.device.findUnique({
            where: { id },
        });

        if (
            !existing ||
            existing.organizationId !== (session.user as any).organizationId
        ) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        await prisma.device.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            { error: "Failed to delete device" },
            { status: 500 }
        );
    }
}
