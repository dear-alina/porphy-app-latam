import { FlexWidget, ImageWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetView } from './widget-view';

const INK = '#221B47';
const UNIT = '#6B5A2A';
const PORPHY = require('../../assets/widget/porphy-point-happy.png') as number;
const PORPHY_MIRROR = require('../../assets/widget/porphy-point-happy-mirror.png') as number;
const PORPHY_RATIO = 373 / 480;

// The yellow wave at the foot and Porphy's shadow, drawn to the widget's size (the prototype's `.band` and `.shadow`).
function wave(w: number, h: number, shadow: { cx: number; cy: number; rx: number; ry: number }): string {
  const top = h * 0.7;
  const ry = h * 0.24;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC905"/><stop offset="1" stop-color="#FFA505"/></linearGradient></defs>
<g transform="rotate(-1.6 ${w / 2} ${top + ry})"><ellipse cx="${w / 2}" cy="${top + ry}" rx="${w * 0.68}" ry="${ry}" fill="url(#g)"/><rect x="${-w * 0.2}" y="${top + ry}" width="${w * 1.4}" height="${h}" fill="url(#g)"/></g>
<ellipse cx="${shadow.cx}" cy="${shadow.cy}" rx="${shadow.rx}" ry="${shadow.ry}" fill="rgba(120,70,0,0.26)"/>
</svg>`;
}

// The widget of the prototype in its two sizes (canvas C2): the cream card, the big count and the wave. Measures are the
// canvas', in proportion to the widget's size: 160×160 for the small one, 338×158 for the wide one.
export function LogWidget({ view, width, height, wide }: { view: WidgetView; width: number; height: number; wide: boolean }) {
  const sx = width / (wide ? 338 : 160);
  const sy = height / (wide ? 158 : 160);
  const s = Math.min(sx, sy);
  const porphyH = wide ? 130 * sy : 80 * sy;
  const porphyW = porphyH * PORPHY_RATIO;
  const shadow = wide ? { cx: (30 + 28.5) * sx, cy: height - 17 * sy, rx: 28.5 * sx, ry: 4 * sy } : { cx: width - 39 * sx, cy: height - 30 * sy, rx: 17 * sx, ry: 3 * sy };
  const label = view.kind === 'count' ? `${view.count} ${view.unit}. ${view.status.slice(2)}` : `${view.title}. ${view.action.slice(0, -2)}`;
  const status = view.kind === 'count' ? view.status : view.action;
  const left = wide ? width * 0.47 : 16 * sx;
  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: view.uri }}
      accessibilityLabel={label}
      style={{
        width: 'match_parent',
        height: 'match_parent',
        borderRadius: 22,
        overflow: 'hidden',
        backgroundGradient: { from: '#FFFDF7', to: '#FFF6E6', orientation: 'TOP_BOTTOM' },
        borderWidth: 1,
        borderColor: '#E8D9AE',
      }}>
      <SvgWidget svg={wave(width, height, shadow)} style={{ width, height }} />
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 'match_parent',
          flexDirection: 'row',
          justifyContent: wide ? 'flex-start' : 'flex-end',
          alignItems: 'flex-end',
          paddingLeft: wide ? 16 * sx : 0,
          paddingRight: wide ? 0 : 13 * sx,
          paddingBottom: (wide ? 16 : 30) * sy,
        }}>
        <ImageWidget image={wide ? PORPHY : PORPHY_MIRROR} imageWidth={Math.round(porphyW)} imageHeight={Math.round(porphyH)} />
      </FlexWidget>
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 'match_parent',
          flexDirection: 'column',
          justifyContent: wide ? 'center' : 'flex-start',
          paddingLeft: left,
          paddingRight: 16 * sx,
          paddingTop: wide ? 0 : 15 * sy,
          paddingBottom: wide ? 34 * sy : 0,
          flexGap: 6 * s,
        }}>
        {view.kind === 'count' ? (
          <>
            <TextWidget text={view.count} allowFontScaling={false} style={{ fontSize: (wide ? 60 : 54) * s, fontFamily: 'Inter_600SemiBold', fontWeight: '700', color: INK, letterSpacing: -0.05 }} />
            <TextWidget
              text={view.unit}
              maxLines={2}
              allowFontScaling={false}
              style={{ fontSize: (wide ? 13 : 12) * s, fontFamily: 'Inter_600SemiBold', fontWeight: '700', color: UNIT, width: wide ? 'match_parent' : Math.round(74 * sx) }}
            />
          </>
        ) : (
          <TextWidget text={view.title} allowFontScaling={false} style={{ fontSize: 22 * s, fontFamily: 'JosefinSans_700Bold', color: INK }} />
        )}
      </FlexWidget>
      <FlexWidget style={{ width: 'match_parent', height: 'match_parent', justifyContent: 'flex-end', paddingLeft: left, paddingBottom: (wide ? 17 : 12) * sy }}>
        <TextWidget text={status} allowFontScaling={false} style={{ fontSize: (wide ? 12.5 : 11.5) * s, fontFamily: 'Inter_600SemiBold', fontWeight: '800', color: INK }} />
      </FlexWidget>
    </OverlapWidget>
  );
}
