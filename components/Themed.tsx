//E:\Freshify\FreshiFy_Mobile_App_frontend\components\Themed.tsx
import { Text as DefaultText, View as DefaultView } from 'react-native';
import { Palettes as Colors } from '@/constants/Colors';
import { useColorScheme } from './useColorScheme';

type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = ThemeProps & DefaultText['props'];
export type ViewProps = ThemeProps & DefaultView['props'];

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light
) {
  const scheme = useColorScheme() ?? 'light';
  const palette = scheme === 'dark' ? Colors.dark : Colors.light;

  // Prefer explicit overrides when provided
  const colorFromProps = scheme === 'dark' ? props.dark : props.light;
  return colorFromProps ?? palette[colorName];
}

export function Text(props: TextProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  return <DefaultText style={[{ color }, style]} {...otherProps} />;
}

export function View(props: ViewProps) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    'background'
  );
  return <DefaultView style={[{ backgroundColor }, style]} {...otherProps} />;
}

