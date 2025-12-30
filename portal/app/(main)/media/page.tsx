import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import UploadMediaForm from "./upload-form";
import MediaGrid from "./media-grid";

export default async function MediaPage() {
    const session = await auth();
    const media = await prisma.media.findMany({
        where: {
            organizationId: (session?.user as any).organizationId,
        },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-2xl font-bold mb-6 text-black">Media Library</h1>

            <UploadMediaForm />

            <MediaGrid media={media} />
        </div>
    );
}
