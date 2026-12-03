import { forwardRef, useState, type ComponentRef, type ReactNode } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { AppText } from "./AppText";
export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  language?: "en" | "ta";
  className?: string;
  containerClassName?: string;
}
export const AppInput = forwardRef<
  ComponentRef<typeof TextInput>,
  AppInputProps
>(function AppInput(
  {
    label,
    error,
    hint,
    required,
    leading,
    trailing,
    language = "en",
    className = "",
    containerClassName = "",
    editable = true,
    onFocus,
    onBlur,
    multiline,
    ...props
  },
  ref,
) {
  const [focused, setFocused] = useState(false);
  return (
    <View className={`gap-2 ${containerClassName}`}>
      {label ? (
        <AppText weight="medium" language={language}>
          {label}
          {required ? " *" : ""}
        </AppText>
      ) : null}
      <View
        className={`flex-row items-center gap-2 rounded-input border bg-surface px-3 ${error ? "border-danger" : focused ? "border-primary" : "border-border"} ${!editable ? "opacity-50" : ""}`}
      >
        {leading}
        <TextInput
          {...props}
          ref={ref}
          editable={editable}
          multiline={multiline}
          textAlignVertical={
            props.textAlignVertical ?? (multiline ? "top" : "center")
          }
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={props.accessibilityHint ?? error ?? hint}
          placeholderClassName={
            props.placeholderTextColor
              ? undefined
              : (props.placeholderClassName ?? "text-muted")
          }
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className={`flex-1 py-3 text-body text-foreground ${language === "ta" ? "font-tamil-regular" : "font-inter-regular"} ${multiline ? "min-h-textarea" : "min-h-control"} ${className}`}
        />
        {trailing}
      </View>
      {error || hint ? (
        <AppText
          variant="caption"
          color={error ? "danger" : "secondary"}
          language={language}
          accessibilityLiveRegion={error ? "polite" : "none"}
        >
          {error || hint}
        </AppText>
      ) : null}
    </View>
  );
});
