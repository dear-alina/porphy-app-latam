// The Material 3 date picker (@react-native-community/datetimepicker with design="material") needs the app's
// Android theme to inherit from Theme.Material3.DayNight.NoActionBar; otherwise opening it crashes. Expo's
// default is Theme.AppCompat.DayNight.NoActionBar. The Material library already comes with the date picker.
// DayNight follows the phone, as the app does with «Sistema».
const { withAndroidStyles } = require('expo/config-plugins');

const MATERIAL3 = 'Theme.Material3.DayNight.NoActionBar';

module.exports = function withMaterial3Theme(config) {
  return withAndroidStyles(config, (mod) => {
    for (const style of mod.modResults.resources.style ?? []) {
      if (style.$.name === 'AppTheme') style.$.parent = MATERIAL3;
    }
    return mod;
  });
};
