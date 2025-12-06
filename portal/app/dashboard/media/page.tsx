import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import UploadMediaForm from "./upload-form";
import Image from "next/image";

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

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {media.map((item) => (
                    <div key={item.id} className="bg-white p-2 rounded shadow border border-gray-200">
                        <div className="aspect-video bg-gray-200 rounded overflow-hidden relative mb-2">
                            {item.type === 'image' ? (
                                <img src={item.url} alt={item.filename} className="w-full h-full object-cover" />
                            ) : (
                                <video src={item.url} className="w-full h-full object-cover" controls />
                            )}
                        </div>
                        <div className="px-2 pb-2">
                            <p className="text-sm font-medium text-gray-900 truncate" title={item.filename}>{item.filename}</p>
                            <p className="text-xs text-gray-500">{item.type.toUpperCase()}</p>
                        </div>
                    </div>
                ))}
                {media.length === 0 && (
                    <p className="text-gray-500 col-span-full text-center py-8">No media found. Upload something to get started.</p>
                )}
            </div>
        </div>
    );
}
