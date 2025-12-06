import { auth, signOut } from '@/auth';

export default async function Page() {
    const session = await auth();

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex flex-shrink-0 items-center">
                                <span className="text-xl font-bold text-blue-600">StreamAd</span>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <div className="mr-4 text-sm text-gray-700">
                                {session?.user?.email}
                            </div>
                            <form
                                action={async () => {
                                    'use server';
                                    await signOut();
                                }}
                            >
                                <button className="rounded-md bg-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300">
                                    Sign Out
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </nav>
            <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="h-96 rounded-lg border-4 border-dashed border-gray-200 p-4">
                        <h2 className="text-2xl font-bold mb-4 text-black">Dashboard</h2>
                        <p className="text-gray-600">Welcome to your digital signage control center.</p>
                        {/* Device stats here */}
                    </div>
                </div>
            </main>
        </div>
    );
}
