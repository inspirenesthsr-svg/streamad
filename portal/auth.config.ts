import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            // Define protected paths
            const isOnLogin = nextUrl.pathname.startsWith('/login');
            // If on login page and logged in, redirect to home
            if (isOnLogin) {
                if (isLoggedIn) {
                    return Response.redirect(new URL('/', nextUrl));
                }
                return true; // Allow access to login page
            }

            // For all other pages (except those excluded by middleware regex), require auth
            if (!isLoggedIn) {
                return false; // Redirect to login
            }

            return true;
        },
    },
    providers: [],
} satisfies NextAuthConfig;
