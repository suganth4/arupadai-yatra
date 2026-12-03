import { cssInterop } from "nativewind";
import Svg, { Circle, Path } from "react-native-svg";

type VelLogoProps = {
  size?: number;
  color?: string;
  className?: string;
  halo?: boolean;
};

function VelArtwork({
  size = 64,
  color,
  halo = false,
}: Omit<VelLogoProps, "className">) {
  return (
    <Svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 80 100"
      accessible
      accessibilityLabel="Murugan Vel"
    >
      {halo ? (
        <Circle
          cx="40"
          cy="43"
          r="36"
          stroke={color}
          strokeWidth="1"
          opacity={0.35}
          fill="none"
        />
      ) : null}
      <Path
        d="M40 5 Q30 23 24 33 Q18 46 40 60 Q62 46 56 33 Q50 23 40 5 Z"
        fill={color}
      />
      <Path
        d="M40 35 V95"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M8 95 Q40 67 72 95"
        stroke={color}
        strokeWidth="1.2"
        fill="none"
      />
    </Svg>
  );
}

const StyledVel = cssInterop(VelArtwork, {
  className: { target: false, nativeStyleToProp: { color: true } },
});

export function VelLogo({ className, color, ...props }: VelLogoProps) {
  // Keep the existing explicit color prop for caller overrides.
  return (
    <StyledVel
      {...props}
      color={color}
      className={color ? undefined : (className ?? "text-gold-light")}
    />
  );
}
