import Constants from 'expo-constants';

// Replace these values with the HTTPS pages you publish before App Store submission.
const manifestExtra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const APP_URLS = {
  privacyPolicy: manifestExtra.privacyPolicyUrl ?? 'https://YOUR-DOMAIN.example/santa-call/privacy',
  support: manifestExtra.supportUrl ?? 'https://YOUR-DOMAIN.example/santa-call/support',
  supportEmail: manifestExtra.supportEmail ?? 'textitbetatesters@gmail.com',
};
