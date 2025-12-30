import { auth } from '@/auth';

export default async function Page() {
    const session = await auth();

    return (
        <div className="space-y-6">
            <div className="rounded-xl bg-white p-8 shadow-sm border border-gray-200">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h2>
                <p className="text-lg text-gray-600">
                    Welcome back! Here's what's happening with your digital signage today.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stats cards could go here */}
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Active Devices</h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
                </div>
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Playlists</h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
                </div>
                <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Media Files</h3>
                    <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
                </div>
            </div>
        </div>
    );
}
