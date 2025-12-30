'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadMediaForm() {
    const [isUploading, setIsUploading] = useState(false);
    const router = useRouter();

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;

        setIsUploading(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await fetch("/api/media", {
                method: "POST",
                body: formData,
            });
            if (res.ok) {
                router.refresh();
            } else {
                const text = await res.text();
                try {
                    const json = JSON.parse(text);
                    alert(`Upload failed: ${json.error}`);
                } catch {
                    alert(`Upload failed: ${res.status} ${res.statusText} - ${text.substring(0, 100)}`);
                }
            }
        } catch (error) {
            alert("Error uploading file: " + (error as Error).message);
        }
        setIsUploading(false);
        // Clear input? Difficult with React state if not controlled, but file input is tricky.
        // We'll just leave it or reset refs if needed.
        e.target.value = "";
    };

    return (
        <div className="mb-8 p-4 bg-white rounded shadow">
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload New Media (Image/Video)</label>
            <div className="flex items-center gap-4">
                <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleUpload}
                    disabled={isUploading}
                    className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100"
                />
                {isUploading && <span className="text-gray-500 text-sm">Uploading...</span>}
            </div>
        </div>
    );
}
