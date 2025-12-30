# DxsoStream - Android TV App Build Guide

## Overview

This guide will help you build and deploy the DxsoStream Android TV app to the Google Play Store.

## Prerequisites

1. **Node.js and npm** - Already installed ✓
2. **Expo Account** - Create a free account at [expo.dev](https://expo.dev)
3. **Google Play Developer Account** - $25 one-time registration fee
4. **EAS CLI** - Install globally: `npm install -g eas-cli`

## Configuration

### Environment Variables

The app uses environment variables for configuration. Update `.env` file with your production settings:

```bash
# Production Portal URL
EXPO_PUBLIC_PORTAL_URL=https://your-production-domain.com

# API Configuration (optional)
EXPO_PUBLIC_API_TIMEOUT=30000
EXPO_PUBLIC_POLL_INTERVAL=30000
```

**Important**: Never commit `.env` to version control. Use `.env.example` as a template.

## Building for Production

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

### Step 3: Configure EAS Project

```bash
cd /Users/sathiya/MyWork/streamad/mobile
eas build:configure
```

This will:
- Create an EAS project
- Update `app.json` with your project ID
- Link your local project to Expo

### Step 4: Build for Android

#### Preview Build (APK for testing)

```bash
npm run build:android:preview
```

This creates an APK file you can install directly on Android devices for testing.

#### Production Build (AAB for Play Store)

```bash
npm run build:android:production
```

This creates an Android App Bundle (AAB) optimized for Play Store submission.

**Note**: The first build will:
- Prompt you to generate a new Android keystore (say YES)
- Store the keystore securely in Expo's servers
- Take 10-20 minutes to complete

### Step 5: Download the Build

Once the build completes, you'll receive a download link. You can also view all builds at:

```bash
eas build:list
```

## Testing the Build

### Install APK on Device

1. Download the preview APK from the build link
2. Transfer to your Android TV device
3. Enable "Install from Unknown Sources" in Settings
4. Install the APK
5. Test all functionality:
   - Device registration with UID
   - Content playback (images and videos)
   - Playlist rotation
   - Network connectivity

## Play Store Submission

### Step 1: Prepare Store Listing

Create the following assets:

1. **App Icon** - 512x512px PNG
2. **Feature Graphic** - 1024x500px
3. **Screenshots** - At least 2 screenshots (1280x720 or higher)
4. **App Description** - Clear description of DxsoStream functionality
5. **Privacy Policy** - Required URL to your privacy policy

### Step 2: Create App on Play Console

1. Go to [Google Play Console](https://play.google.com/console)
2. Create a new app
3. Fill in app details:
   - **App Name**: DxsoStream
   - **Package Name**: com.streamad.tv
   - **Category**: Media & Video

### Step 3: Upload AAB

1. In Play Console, go to "Production" → "Create new release"
2. Upload the AAB file from your production build
3. Fill in release notes
4. Submit for review

### Step 4: Submit Using EAS (Alternative)

You can also submit directly using EAS CLI:

```bash
npm run submit:android
```

This requires a Google Play service account JSON key. See [Expo documentation](https://docs.expo.dev/submit/android/) for setup.

## Updating the App

### Increment Version

Before building a new version, update version in `app.json`:

```json
{
  "expo": {
    "version": "1.0.1",
    "android": {
      "versionCode": 2
    }
  }
}
```

**Important**: 
- `version` is the user-facing version (1.0.0, 1.0.1, etc.)
- `versionCode` must increment by 1 for each Play Store upload

### Build and Submit

```bash
npm run build:android:production
npm run submit:android
```

## Troubleshooting

### Build Fails

- Check `eas build:list` for error logs
- Ensure all dependencies are compatible
- Verify `app.json` configuration is valid

### App Crashes on Launch

- Check environment variables are set correctly
- Verify portal URL is accessible from the device
- Review device logs using `adb logcat`

### Network Issues

- Ensure CORS is configured on your portal server
- Check firewall settings allow mobile app connections
- Verify SSL certificates if using HTTPS

### Portal URL Not Working

The app reads the portal URL from environment variables. To change it:

1. Update `.env` file with new URL
2. Rebuild the app
3. Reinstall on devices

## Environment-Specific Builds

### Development Build

```bash
EXPO_PUBLIC_PORTAL_URL=http://localhost:3000 npm run build:android:preview
```

### Staging Build

```bash
EXPO_PUBLIC_PORTAL_URL=https://staging.streamad.com npm run build:android:preview
```

### Production Build

```bash
EXPO_PUBLIC_PORTAL_URL=https://streamad.com npm run build:android:production
```

## App Configuration Summary

- **Package Name**: `com.streamad.tv`
- **App Name**: DxsoStream
- **Orientation**: Landscape (optimized for TV)
- **Permissions**: INTERNET, ACCESS_NETWORK_STATE
- **Build Type**: 
  - Preview: APK (for testing)
  - Production: AAB (for Play Store)

## Support

For issues with:
- **Expo/EAS**: [Expo Forums](https://forums.expo.dev)
- **Play Store**: [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- **App Functionality**: Check portal server logs and device logs

## Next Steps

1. ✅ Configuration complete
2. ⏳ Install EAS CLI: `npm install -g eas-cli`
3. ⏳ Login to Expo: `eas login`
4. ⏳ Configure project: `eas build:configure`
5. ⏳ Build preview APK: `npm run build:android:preview`
6. ⏳ Test on device
7. ⏳ Build production AAB: `npm run build:android:production`
8. ⏳ Submit to Play Store

---

**Ready to build!** Start with `npm install -g eas-cli` and follow the steps above.
