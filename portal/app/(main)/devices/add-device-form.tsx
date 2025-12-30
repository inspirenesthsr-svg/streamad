'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddDeviceForm() {
    const [name, setName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch("/api/devices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });
            if (res.ok) {
                setName("");
                router.refresh(); // Refresh server component
            } else {
                alert("Failed to add device");
            }
        } catch (e) {
            alert("Error adding device");
        }
        setIsSubmitting(false);
    };

    return (
        <form onSubmit={handleSubmit} className="mb-8 p-4 bg-white rounded shadow flex gap-4 items-end">
            <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700">Device Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" // Added text-black
                    placeholder="e.g. Lobby TV"
                />
            </div>
            <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
                {isSubmitting ? "Adding..." : "Add Device"}
            </button>
        </form>
    );
}
