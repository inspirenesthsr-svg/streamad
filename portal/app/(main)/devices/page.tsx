import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import AddDeviceForm from "./add-device-form";
import DeviceList from "./device-list";

export default async function DevicesPage() {
    const session = await auth();
    const [devices, playlists] = await Promise.all([
        prisma.device.findMany({
            where: {
                organizationId: (session?.user as any).organizationId,
            },
            orderBy: { createdAt: "desc" },
        }),
        prisma.playlist.findMany({
            where: {
                organizationId: (session?.user as any).organizationId,
            },
            orderBy: { createdAt: "desc" },
        })
    ]);

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-2xl font-bold mb-6 text-black">Device Management</h1>

            <AddDeviceForm />

            <DeviceList devices={devices} playlists={playlists} />
        </div>
    );
}
