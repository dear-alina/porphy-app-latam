import * as WebBrowser from 'expo-web-browser';
import type { Browser } from './browser';

export function createExpoBrowser(): Browser {
  return {
    async open(url) {
      await WebBrowser.openBrowserAsync(url);
    },
  };
}
