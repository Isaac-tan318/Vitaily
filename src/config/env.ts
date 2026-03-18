import Constants from 'expo-constants';

type ExtraConfig = {
  apiUrl?: string;
  googleWebClientId?: string;
  googleIosClientId?: string;
  googleAndroidClientId?: string;
  demoAccessCode?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExtraConfig;

function required(value: string | undefined, key: string) {
  if (!value) {
    throw new Error(`Missing required config: ${key}`);
  }

  return value;
}

export const env = {
  apiUrl: extra.apiUrl ?? process.env.EXPO_PUBLIC_API_URL ?? '',
  googleWebClientId: extra.googleWebClientId ?? process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  googleIosClientId: extra.googleIosClientId ?? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  googleAndroidClientId:
    extra.googleAndroidClientId ?? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
  demoAccessCode: extra.demoAccessCode ?? process.env.EXPO_PUBLIC_DEMO_ACCESS_CODE ?? 'vitaily-demo',
  requireApiUrl() {
    return required(this.apiUrl, 'EXPO_PUBLIC_API_URL');
  },
};
