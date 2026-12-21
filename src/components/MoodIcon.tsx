import { Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { moodFaceSvg } from '../lib/art';
import { MOODS } from '../lib/data';
import { MoodScale } from '../lib/store';

export function MoodIcon({ level, size = 50, scale }: { level: number; size?: number; scale: MoodScale }) {
  if (scale === 'emoji')
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={{ fontSize: size * 0.7, lineHeight: size, textAlign: 'center', includeFontPadding: false }}>
          {MOODS[level].e}
        </Text>
      </View>
    );
  if (scale === 'colours') return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: MOODS[level].c }} />;
  return <SvgXml xml={moodFaceSvg(level)} width={size} height={size} />;
}
