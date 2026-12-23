import type { ExpoConfig } from 'expo/config';

/**
 * Everything that makes this *your* app comes from environment variables (see README.md): set them in eas.json or in your shell.
 * APP_SERVER_URL ties the app to one server: people then start at the sign-in instead of typing an address.
 */
const env = process.env;
const name = env.APP_NAME || 'GoAlto CRM';
const bundleId = env.APP_BUNDLE_ID || 'com.goaltocrm.app';
const server = (env.APP_SERVER_URL || '').replace(/\/+$/, '');
if (server && !/^https:\/\/[^/]+$/.test(server)) throw new Error('APP_SERVER_URL must look like https://crm.example.com');

const config: ExpoConfig = {
  name,
  slug: env.EAS_PROJECT_SLUG || 'goalto-crm',
  ...(env.EXPO_OWNER ? { owner: env.EXPO_OWNER } : {}),
  version: '1.0.0',
  scheme: 'goaltocrm',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  platforms: ['ios', 'web'],
  ios: {
    bundleIdentifier: bundleId,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      CFBundleLocalizations: ['en', 'es'],
      // The full app opens in a web view; photos and files are attached there. iOS ends an app that asks without these texts.
      NSCameraUsageDescription: 'Take a photo to attach it to a message, task or contact.',
      NSMicrophoneUsageDescription: 'Record voice notes and make calls.',
      NSPhotoLibraryUsageDescription: 'Choose a photo to attach it to a message, task or contact.',
    },
  },
  locales: { en: './locales/en.json', es: './locales/es.json' },
  web: { bundler: 'metro', output: 'single', favicon: './assets/icon.png' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-localization',
    'expo-web-browser',
    ['expo-local-authentication', { faceIDPermission: 'Unlock the app with Face ID.' }],
    ['expo-notifications', { mode: 'production' }],
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 120, backgroundColor: '#ffffff', dark: { image: './assets/splash.png', backgroundColor: '#0b1220' } }],
  ],
  experiments: { typedRoutes: true },
  extra: { server, privacyUrl: env.APP_PRIVACY_URL || '', ...(env.EAS_PROJECT_ID ? { eas: { projectId: env.EAS_PROJECT_ID } } : {}) },
};
export default config;
