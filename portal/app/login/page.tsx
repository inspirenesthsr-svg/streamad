'use client'

import { authenticate } from '@/app/lib/actions';
import { useActionState } from 'react';

export default function Page() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined,
    );

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-md">
                <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
                    StreamAd Login
                </h1>
                <form action={formAction} className="flex flex-col space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="email">
                            Email
                        </label>
                        <input
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-black"
                            id="email"
                            type="email"
                            name="email"
                            placeholder="admin@streamad.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="password">
                            Password
                        </label>
                        <input
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-black"
                            id="password"
                            type="password"
                            name="password"
                            placeholder="******"
                            required
                            minLength={6}
                        />
                    </div>
                    {errorMessage && (
                        <div className="text-sm text-red-500">
                            {errorMessage}
                        </div>
                    )}
                    <button
                        className="w-full rounded-md bg-blue-600 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                        aria-disabled={isPending}
                    >
                        {isPending ? 'Logging in...' : 'Log in'}
                    </button>
                </form>
            </div>
        </div>
    );
}
