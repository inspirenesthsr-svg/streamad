'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeviceList({ devices, playlists }: { devices: any[], playlists: any[] }) {
    const router = useRouter();
    const [assigningId, setAssigningId] = useState<string | null>(null);
    const [selectedPlaylist, setSelectedPlaylist] = useState<string>("");
    const [isSaving, setIsSaving] = useState(false);

    const handleAssign = async (deviceId: string) => {
        if (!selectedPlaylist) return;
        setIsSaving(true);
        try {
            const res = await fetch("/api/schedules", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ deviceId, playlistId: selectedPlaylist }),
            });
            if (res.ok) {
                alert("Playlist assigned!");
                setAssigningId(null);
                setSelectedPlaylist("");
                router.refresh();
            } else {
                alert("Failed to assign");
            }
        } catch (e) {
            alert("Error");
        }
        setIsSaving(false);
    };

    const handleDelete = async (deviceId: string) => {
        if (!confirm("Are you sure you want to delete this device? This action cannot be undone.")) return;

        try {
            const res = await fetch(`/api/devices/${deviceId}`, {
                method: "DELETE",
            });
            if (res.ok) {
                alert("Device deleted");
                router.refresh();
            } else {
                alert("Failed to delete device");
            }
        } catch (e) {
            alert("Error deleting device");
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devices.map((device) => {
                // Find active schedule if included? We didn't include it in fetch yet.
                // Assuming we just show ability to assign.
                return (
                    <div key={device.id} className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">{device.name}</h3>
                            <button
                                onClick={() => handleDelete(device.id)}
                                className="text-red-500 hover:text-red-700 p-1"
                                title="Delete Device"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className={`px-2 py-1 text-xs rounded-full ${device.status === 'online' ? 'bg-green-100 text-green-800' :
                                device.status === 'playing' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                {device.status}
                            </span>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">UID (Pairing Code)</p>
                                <p className="text-2xl font-mono font-bold text-blue-600 tracking-wider">
                                    {device.uid}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                {assigningId === device.id ? (
                                    <div className="space-y-2">
                                        <select
                                            value={selectedPlaylist}
                                            onChange={(e) => setSelectedPlaylist(e.target.value)}
                                            className="w-full text-sm border rounded p-1 text-black"
                                        >
                                            <option value="">Select Playlist...</option>
                                            {playlists.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleAssign(device.id)}
                                                disabled={isSaving || !selectedPlaylist}
                                                className="bg-blue-600 text-white text-xs px-2 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={() => setAssigningId(null)}
                                                className="text-gray-500 text-xs px-2 py-1"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setAssigningId(device.id)}
                                        className="text-blue-600 text-sm hover:underline"
                                    >
                                        Assign Playlist
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
            {devices.length === 0 && (
                <p className="text-gray-500 col-span-full text-center py-8">No devices found. Add one to get started.</p>
            )}
        </div>
    );
}
