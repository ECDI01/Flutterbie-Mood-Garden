import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { WHEEL } from '../lib/data';
import { C, F } from '../lib/theme';

const cx = 150, cy = 150, R = 140, r = 58;
const pt = (a: number, rad: number) => `${cx + rad * Math.cos(a)} ${cy + rad * Math.sin(a)}`;
const seg = (i: number) => {
  const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
  return `M${pt(a0, r)} L${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 0 0 ${pt(a0, r)}Z`;
};
const lab = (i: number) => {
  const a = ((i + 0.5) / 6) * Math.PI * 2 - Math.PI / 2;
  return [cx + 99 * Math.cos(a), cy + 99 * Math.sin(a)];
};

export function EmotionWheel({ value, onPick, size = 280 }: { value: number | null; onPick: (i: number | null) => void; size?: number }) {
  const core = value != null ? WHEEL[value] : null;
  return (
    <Svg viewBox="0 0 300 300" width={size} height={size} accessibilityLabel="Emotion wheel">
      {WHEEL.map((w, i) => (
        <G key={w.n} onPress={() => onPick(value === i ? null : i)}>
          <Path d={seg(i)} fill={w.c} opacity={value == null || value === i ? 1 : 0.4} stroke={C.card} strokeWidth={3} />
          <SvgText x={lab(i)[0]} y={lab(i)[1] + 5} textAnchor="middle" fontSize={15} fontFamily={F.heavy} fill="#2a3a31">
            {w.n}
          </SvgText>
        </G>
      ))}
      <Circle cx={150} cy={150} r={52} fill={C.card} />
      <SvgText x={150} y={146} textAnchor="middle" fontSize={13} fontFamily={F.bold} fill={C.ink}>
        {core ? core.n : 'Tap a'}
      </SvgText>
      <SvgText x={150} y={164} textAnchor="middle" fontSize={13} fontFamily={F.bold} fill={C.ink}>
        {core ? 'feels like…' : 'feeling'}
      </SvgText>
    </Svg>
  );
}
