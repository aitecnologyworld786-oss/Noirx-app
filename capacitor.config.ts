// Capacitor configuration for wrapping the compiled NOIRX web app (dist/)
// into installable Android (APK / AAB) and iOS native packages.
// See the in-app Packaging Guide (Settings & Delivery) for step-by-step commands.
const config = {
  appId: 'studio.noirx.app',
  appName: 'NOIRX',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  android: {
    backgroundColor: '#070709',
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: '#070709',
    contentInset: 'automatic',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: '#070709',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#070709',
    },
  },
};

export default config;
