import type { LucideIcon, LucideProps } from "lucide-react-native";
import { cssInterop } from "nativewind";

type AppIconProps = Omit<LucideProps, "className"> & {
  icon: LucideIcon;
  className?: string;
};

// Convert the NativeWind text colour to Lucide's native color prop.
function IconView({ icon: Icon, ...props }: Omit<AppIconProps, "className">) {
  return <Icon {...props} />;
}

const StyledIcon = cssInterop(IconView, {
  className: {
    target: false,
    nativeStyleToProp: { color: true },
  },
});

export function AppIcon({
  className = "text-primary",
  color,
  ...props
}: AppIconProps) {
  return (
    <StyledIcon
      {...props}
      color={color}
      className={color ? undefined : className}
    />
  );
}
