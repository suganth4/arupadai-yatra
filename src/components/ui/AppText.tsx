import { Text, type TextProps } from "react-native";
export type TextVariant =
  | "display"
  | "heading"
  | "title"
  | "subtitle"
  | "body"
  | "small"
  | "caption"
  | "amount";
export type TextColor =
  | "default"
  | "primary"
  | "secondary"
  | "gold"
  | "goldLight"
  | "success"
  | "warning"
  | "danger"
  | "white";
export type TextWeight = "regular" | "medium" | "semibold" | "bold";
export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: TextColor;
  weight?: TextWeight;
  language?: "en" | "ta";
  align?: "left" | "center" | "right";
  className?: string;
}
const variants: Record<TextVariant, string> = {
  display: "text-display",
  heading: "text-heading",
  title: "text-title",
  subtitle: "text-subtitle",
  body: "text-body",
  small: "text-small",
  caption: "text-caption",
  amount: "text-amount",
};
const colors: Record<TextColor, string> = {
  default: "text-foreground",
  primary: "text-primary",
  secondary: "text-muted",
  gold: "text-gold",
  goldLight: "text-gold-light",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  white: "text-surface",
};
const english: Record<TextWeight, string> = {
  regular: "font-inter-regular",
  medium: "font-inter-medium",
  semibold: "font-inter-semibold",
  bold: "font-inter-bold",
};
const tamil: Record<TextWeight, string> = {
  regular: "font-tamil-regular",
  medium: "font-tamil-regular",
  semibold: "font-tamil-bold",
  bold: "font-tamil-bold",
};
const defaults: Record<TextVariant, TextWeight> = {
  display: "bold",
  heading: "bold",
  title: "semibold",
  subtitle: "medium",
  body: "regular",
  small: "regular",
  caption: "regular",
  amount: "bold",
};
const alignment = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};
export function AppText({
  children,
  variant = "body",
  color = "default",
  weight,
  language = "en",
  align = "left",
  className = "",
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      className={`${variants[variant]} ${colors[color]} ${(language === "ta" ? tamil : english)[weight ?? defaults[variant]]} ${alignment[align]} ${className}`}
    >
      {children}
    </Text>
  );
}
