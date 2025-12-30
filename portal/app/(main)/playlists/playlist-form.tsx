'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PlaylistItem {
    mediaId: string;
    duration: number;
    filename: string;
}

interface PlaylistFormProps {
    mediaList: any[];
    initialData?: {
        id: string;
        name: string;
        items: PlaylistItem[];
        loop?: boolean;
        scaling?: string;
        transition?: string;
        audioEnabled?: boolean;
    };
}

export default function PlaylistForm({ mediaList, initialData }: PlaylistFormProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [selectedItems, setSelectedItems] = useState<PlaylistItem[]>(initialData?.items || []);
    const [loop, setLoop] = useState(initialData?.loop !== undefined ? initialData.loop : true);
    const [scaling, setScaling] = useState(initialData?.scaling || "cover");
    const [transition, setTransition] = useState(initialData?.transition || "none");
    const [audioEnabled, setAudioEnabled] = useState(initialData?.audioEnabled !== undefined ? initialData.audioEnabled : false);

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

    const moveItem = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === selectedItems.length - 1) return;

        const newItems = [...selectedItems];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        const temp = newItems[targetIndex];
        newItems[targetIndex] = newItems[index];
        newItems[index] = temp;
        setSelectedItems(newItems);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const url = initialData
                ? `/api/playlists/${initialData.id}`
                : "/api/playlists";

            const method = initialData ? "PUT" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    loop,
                    scaling,
                    transition,
                    audioEnabled,
                    items: selectedItems.map(({ mediaId, duration }) => ({ mediaId, duration }))
                }),
            });
            if (res.ok) {
                router.push("/playlists");
                router.refresh();
            } else {
                alert("Failed to save playlist");
            }
        } catch (e) {
            alert("Error saving playlist");
        }
        setIsSubmitting(false);
    };

    return (
        <div className="flex gap-8">
            {/* Form Side */}
            <div className="w-1/2">
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4">
                    <div>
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

                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                        <div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={loop}
                                    onChange={(e) => setLoop(e.target.checked)}
                                    className="rounded text-blue-600"
                                />
                                <span className="text-sm text-gray-700 font-medium">Loop Playlist</span>
                            </label>
                        </div>

                        <div>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={audioEnabled}
                                    onChange={(e) => setAudioEnabled(e.target.checked)}
                                    className="rounded text-blue-600"
                                />
                                <span className="text-sm text-gray-700 font-medium">Music / Audio ON</span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Content Scaling (Auto Fit)</label>
                            <select
                                value={scaling}
                                onChange={(e) => setScaling(e.target.value)}
                                className="w-full text-sm border rounded p-1 text-black"
                            >
                                <option value="cover">Cover (Fill Screen)</option>
                                <option value="contain">Contain (Fit to Screen)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Transition Effect</label>
                            <select
                                value={transition}
                                onChange={(e) => setTransition(e.target.value)}
                                className="w-full text-sm border rounded p-1 text-black"
                            >
                                <option value="none">None</option>
                                <option value="fade">Fade</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-medium text-gray-900 mb-2">Selected Items</h3>
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {selectedItems.map((item, index) => (
                                <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded border">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <div className="flex flex-col">
                                            <button type="button" onClick={() => moveItem(index, 'up')} disabled={index === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
                                            <button type="button" onClick={() => moveItem(index, 'down')} disabled={index === selectedItems.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
                                        </div>
                                        <span className="text-sm truncate text-gray-700">{item.filename}</span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <input
                                            type="number"
                                            value={item.duration}
                                            onChange={(e) => updateDuration(index, parseInt(e.target.value))}
                                            className="w-16 p-1 border rounded text-xs text-black"
                                            min="1"
                                        />
                                        <span className="text-xs text-gray-500">sec</span>
                                        <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 ml-2">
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
                            {isSubmitting ? "Saving..." : (initialData ? "Update Playlist" : "Create Playlist")}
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
