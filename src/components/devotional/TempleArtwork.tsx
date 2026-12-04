import Svg, { Path } from 'react-native-svg';
import palette from '@/theme/palette.json';

export function TempleArtwork({ size = 46 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60" fill="none">
      <Path
        d="M10 52h40M13 47h34v5H13zM17 40h26v7H17zM20 33h20v7H20zM23 26h14v7H23zM26 19h8v7h-8zM30 10v9M27 13h6M26 52v-9h8v9M17 40h-4m34 0h-4M20 33h-3m26 0h-3M23 26h-3m20 0h-3"
        stroke={palette.primary}
        strokeWidth={1.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
