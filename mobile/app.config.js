export default ({ config }) => ({
    ...config,
    name: config.name || 'DxsoStream',
    slug: config.slug || 'dxsostream',
    extra: {
        ...config.extra,
        EXPO_PUBLIC_PORTAL_URL: process.env.EXPO_PUBLIC_PORTAL_URL || 'http://localhost:3000',
        EXPO_PUBLIC_API_TIMEOUT: process.env.EXPO_PUBLIC_API_TIMEOUT || '30000',
        EXPO_PUBLIC_POLL_INTERVAL: process.env.EXPO_PUBLIC_POLL_INTERVAL || '30000'
    }
});
