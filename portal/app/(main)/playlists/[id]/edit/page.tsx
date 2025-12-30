
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import PlaylistForm from "../../playlist-form";
import { notFound, redirect } from "next/navigation";

export default async function EditPlaylistPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    const { id } = await params;

    const playlist = await prisma.playlist.findUnique({
        where: { id },
        include: {
            items: {
                include: { media: true },
                orderBy: { order: "asc" },
            },
        },
    });

    if (
        !playlist ||
        playlist.organizationId !== (session.user as any).organizationId
    ) {
        notFound();
    }

    const media = await prisma.media.findMany({
        where: {
            organizationId: (session.user as any).organizationId,
        },
        orderBy: { createdAt: "desc" },
    });

    // Transform playlist items to match form interface
    const initialData = {
        id: playlist.id,
        name: playlist.name,
        loop: playlist.loop,
        scaling: playlist.scaling,
        transition: playlist.transition,
        audioEnabled: playlist.audioEnabled,
        items: playlist.items.map((item) => ({
            mediaId: item.mediaId,
            duration: item.duration,
            filename: item.media.filename,
        })),
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-2xl font-bold mb-6 text-black">Edit Playlist</h1>
            <PlaylistForm mediaList={media} initialData={initialData} />
        </div>
    );
}
