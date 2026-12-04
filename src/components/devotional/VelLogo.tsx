import Svg, { Circle, Path } from 'react-native-svg';
import palette from '@/theme/palette.json';

type VelLogoProps = {
  size?: number;
  color?: string;
  tone?: keyof typeof palette;
  halo?: boolean;
};

export function VelLogo({
  size = 64,
  color,
  tone = 'goldLight',
  halo = false,
}: VelLogoProps) {
  const tint = color ?? palette[tone];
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
          stroke={tint}
          strokeWidth="1"
          opacity={0.35}
          fill="none"
        />
      ) : null}
      <Path
        d="M40 5 Q30 23 24 33 Q18 46 40 60 Q62 46 56 33 Q50 23 40 5 Z"
        fill={tint}
      />
      <Path
        d="M40 35 V95"
        stroke={tint}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M8 95 Q40 67 72 95"
        stroke={tint}
        strokeWidth="1.2"
        fill="none"
      />
    </Svg>
  );
}
