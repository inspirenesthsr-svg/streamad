import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');
            if (isOnDashboard) {
                if (isLoggedIn) return true;
                return false; // Redirect unauthenticated users to login page
            } else if (isLoggedIn) {
                // If logged in and on login page, redirect to dashboard?
                // Actually next-auth handles redirect if we return Response.redirect here?
                // But usually middleware does this.
                // For now, simple protection.
                return true;
            }
            return true;
        },
    },
    providers: [],
} satisfies NextAuthConfig;
