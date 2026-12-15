import { Linking, Platform } from 'react-native';
import type { Phone } from './phone';

export function createNativePhone(): Phone {
  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      return false;
    }
  };
  return {
    call: (number) => open(`tel:${number}`),
    // Android takes several recipients separated by commas and the text in `?body=`; iOS, in `&body=`.
    message: (numbers, text) => open(`sms:${numbers.join(',')}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(text)}`),
  };
}
