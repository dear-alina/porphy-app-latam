import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { DayCircle } from './day-circle';
import type { DayLevel } from './day-level';

// On Android a circle that was dashed stays dashed unless the new style names its borderStyle (08-12-2026).
describe('DayCircle', () => {
  it.each(['clear', 'other', 'low', 'mid', 'high'] as DayLevel[])('%s names a solid border', async (level) => {
    await render(<DayCircle day={4} level={level} er={false} hospital={false} />);
    const circle = screen.toJSON() as unknown as { props: { style: unknown } }; // the circle is the root view
    expect(StyleSheet.flatten(circle.props.style as never).borderStyle).toBe('solid');
  });

  it('a day without a log is dashed', async () => {
    await render(<DayCircle day={4} level="none" er={false} hospital={false} />);
    const circle = screen.toJSON() as unknown as { props: { style: unknown } };
    expect(StyleSheet.flatten(circle.props.style as never).borderStyle).toBe('dashed');
  });
});
