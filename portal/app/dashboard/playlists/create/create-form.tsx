'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreatePlaylistForm({ mediaList }: { mediaList: any[] }) {
    const [name, setName] = useState("");
    const [selectedItems, setSelectedItems] = useState<{ mediaId: string, duration: number, filename: string }[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const addItem = (media: any) => {
        setSelectedItems([...selectedItems, { mediaId: media.id, duration: media.duration, filename: media.filename }]);
    };

    const removeItem = (index: number) => {
        const newItems = [...selectedItems];
        newItems.splice(index, 1);
        setSelectedItems(newItems);
    };

    const updateDuration = (index: number, duration: number) => {
        const newItems = [...selectedItems];
        newItems[index].duration = duration;
        setSelectedItems(newItems);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch("/api/playlists", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    items: selectedItems.map(({ mediaId, duration }) => ({ mediaId, duration }))
                }),
            });
            if (res.ok) {
                router.push("/dashboard/playlists");
                router.refresh();
            } else {
                alert("Failed to create playlist");
            }
        } catch (e) {
            alert("Error creating playlist");
        }
        setIsSubmitting(false);
    };

    return (
        <div className="flex gap-8">
            {/* Form Side */}
            <div className="w-1/2">
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Playlist Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black"
                            placeholder="My Awesome Playlist"
                        />
                    </div>

                    <div className="mb-4">
                        <h3 className="font-medium text-gray-900 mb-2">Selected Items</h3>
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {selectedItems.map((item, index) => (
                                <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded border">
                                    <span className="text-sm truncate w-1/2 text-gray-700">{item.filename}</span>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            value={item.duration}
                                            onChange={(e) => updateDuration(index, parseInt(e.target.value))}
                                            className="w-16 p-1 border rounded text-xs text-black"
                                            min="1"
                                        />
                                        <span className="text-xs text-gray-500">sec</span>
                                        <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700">
                                            &times;
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {selectedItems.length === 0 && <p className="text-sm text-gray-500 italic">No items added.</p>}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting || selectedItems.length === 0}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                        >
                            {isSubmitting ? "Saving..." : "Save Playlist"}
                        </button>
                    </div>
                </form>
            </div>

            {/* Media Selector Side */}
            <div className="w-1/2">
                <h3 className="font-bold text-gray-900 mb-4">Available Media</h3>
                <div className="grid grid-cols-2 gap-4">
                    {mediaList.map((media) => (
                        <div key={media.id} className="bg-white p-2 rounded shadow cursor-pointer hover:ring-2 hover:ring-blue-500" onClick={() => addItem(media)}>
                            <div className="aspect-video bg-gray-200 rounded overflow-hidden mb-2">
                                {media.type === 'image' ? (
                                    <img src={media.url} className="w-full h-full object-cover" />
                                ) : (
                                    <video src={media.url} className="w-full h-full object-cover" />
                                )}
                            </div>
                            <p className="text-xs text-gray-700 truncate">{media.filename}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
