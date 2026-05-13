import { Capacitor } from '@capacitor/core';

export const PLATFORM = {
  isMobile: Capacitor.isNativePlatform(),
  isElectron: navigator.userAgent.toLowerCase().includes('electron'),
  isWeb: !Capacitor.isNativePlatform() && !navigator.userAgent.toLowerCase().includes('electron'),
  name: Capacitor.getPlatform() // 'ios', 'android', or 'web'
};

export const getApiUrl = () => {
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:5000/api';
  }
  return process.env.REACT_APP_API_URL || 'https://your-production-api.com/api';
};
