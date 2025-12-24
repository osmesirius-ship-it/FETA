import * as Font from 'expo-font';

export const loadFonts = async () => {
  await Font.loadAsync({
    'DancingScript-Bold': require('../../assets/fonts/DancingScript-Bold.ttf'),
    'DancingScript-Regular': require('../../assets/fonts/DancingScript-Regular.ttf'),
  });
};

export const Fonts = {
  bold: 'DancingScript-Bold',
  regular: 'DancingScript-Regular',
};
