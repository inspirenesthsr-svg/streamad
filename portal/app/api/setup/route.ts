import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        const orgCount = await prisma.organization.count();
        if (orgCount > 0) {
            return NextResponse.json({ message: "Already setup" }, { status: 400 });
        }

        const org = await prisma.organization.create({
            data: {
                name: "Default Organization",
            },
        });

        const hashedPassword = await bcrypt.hash("admin123", 10);

        const user = await prisma.user.create({
            data: {
                email: "admin@streamad.com",
                password: hashedPassword,
                name: "Admin",
                organizationId: org.id,
            },
        });

        return NextResponse.json({ message: "Setup complete", user: user.email });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
