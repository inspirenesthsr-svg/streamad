import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function PlaylistsPage() {
    const session = await auth();
    const playlists = await prisma.playlist.findMany({
        where: {
            organizationId: (session?.user as any).organizationId,
        },
        include: {
            _count: {
                select: { items: true }
            }
        },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-black">Playlists</h1>
                <Link href="/playlists/create" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Create Playlist
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {playlists.map((playlist) => (
                    <div key={playlist.id} className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{playlist.name}</h3>
                        <p className="text-gray-500">{playlist._count.items} items</p>
                        <div className="mt-4 flex gap-2">
                            {/* Future: Edit/Assign buttons */}
                            <Link href={`/playlists/${playlist.id}/edit`} className="text-blue-600 text-sm hover:underline">Edit</Link>
                        </div>
                    </div>
                ))}
                {playlists.length === 0 && (
                    <p className="text-gray-500 col-span-full text-center py-8">No playlists found.</p>
                )}
            </div>
        </div>
    );
}
