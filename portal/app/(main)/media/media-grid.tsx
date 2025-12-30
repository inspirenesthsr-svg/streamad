'use client'

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MediaGrid({ media }: { media: any[] }) {
    const router = useRouter();
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this media? It will be removed from all playlists.")) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/media/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                router.refresh();
            } else {
                const data = await res.json();
                alert(data.error || "Failed to delete");
                setDeletingId(null);
            }
        } catch (e) {
            alert("Error");
            setDeletingId(null);
        }
    };

    if (media.length === 0) {
        return (
            <p className="text-gray-500 col-span-full text-center py-8">No media found. Upload something to get started.</p>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {media.map((item) => (
                <div key={item.id} className="bg-white p-2 rounded shadow border border-gray-200 relative group">
                    <div className="aspect-video bg-gray-200 rounded overflow-hidden relative mb-2">
                        {item.type === 'image' ? (
                            <img src={item.url} alt={item.filename} className="w-full h-full object-cover" />
                        ) : (
                            <video src={item.url} className="w-full h-full object-cover" controls />
                        )}

                        {/* Overlay Delete Button on Hover */}
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => handleDelete(item.id)}
                                disabled={deletingId === item.id}
                                className="bg-red-600 text-white p-1 rounded-full hover:bg-red-700 shadow-sm"
                                title="Delete Media"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="px-2 pb-2">
                        <p className="text-sm font-medium text-gray-900 truncate" title={item.filename}>{item.filename}</p>
                        <p className="text-xs text-gray-500 flex justify-between">
                            <span>{item.type.toUpperCase()}</span>
                            {deletingId === item.id && <span className="text-red-500">Deleting...</span>}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
