
import { Text, type TextProps } from 'react-native';

type TextVariant =
  | 'display'
  | 'heading'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'caption'
  | 'amount';

type TextColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'gold'
  | 'success'
  | 'warning'
  | 'danger'
  | 'white';

type TextWeight =
  | 'regular'
  | 'medium'
  | 'semibold'
  | 'bold';

type TextLanguage = 'en' | 'ta';

type TextAlign = 'left' | 'center' | 'right';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: TextColor;
  weight?: TextWeight;
  language?: TextLanguage;
  align?: TextAlign;
  className?: string;
}

const variants: Record<TextVariant, string> = {
  display: "text-display",
  heading: "text-heading",
  title: "text-title",
  subtitle: "text-subtitle",
  body: "text-body",
  caption: "text-caption",
  amount: "text-amount",
};

const colors: Record<TextColor, string> = {
  default: 'text-foreground',
  primary: 'text-primary',
  secondary: 'text-muted',
  gold: 'text-gold',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  white: 'text-white',
};

const englishFonts: Record<TextWeight, string> = {
  regular: 'font-inter-regular',
  medium: 'font-inter-medium',
  semibold: 'font-inter-semibold',
  bold: 'font-inter-bold',
};

const tamilFonts: Record<TextWeight, string> = {
  regular: 'font-tamil-regular',
  medium: 'font-tamil-regular',
  semibold: 'font-tamil-bold',
  bold: 'font-tamil-bold',
};

const alignments: Record<TextAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const defaultWeights: Record<TextVariant, TextWeight> = {
  display: 'bold',
  heading: 'bold',
  title: 'semibold',
  subtitle: 'medium',
  body: 'regular',
  caption: 'regular',
  amount: 'bold',
};

export function AppText({
  children,
  variant = 'body',
  color = 'default',
  weight,
  language = 'en',
  align = 'left',
  className = '',
  ...props
}: AppTextProps) {
  const selectedWeight = weight ?? defaultWeights[variant];

  const fontClass =
    language === 'ta'
      ? tamilFonts[selectedWeight]
      : englishFonts[selectedWeight];

  return (
    <Text
      {...props}
      className={[
        variants[variant],
        colors[color],
        fontClass,
        alignments[align],
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </Text>
  );
}
