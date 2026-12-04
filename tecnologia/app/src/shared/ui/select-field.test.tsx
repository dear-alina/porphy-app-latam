import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { normalizeSearch, SelectField } from './select-field';

const OPTIONS = [
  { code: '08', name: 'Cusco' },
  { code: '12', name: 'Junín' },
  { code: '15', name: 'Lima' },
  ...Array.from({ length: 8 }, (_, i) => ({ code: `9${i}`, name: `Opción ${i}` })),
];

function Harness() {
  const [value, setValue] = useState<string | null>(null);
  return <SelectField label="Departamento" options={OPTIONS} value={value} onChange={setValue} />;
}

describe('SelectField', () => {
  it('ignores case and accents when searching', () => {
    expect(normalizeSearch(' JUNÍN ')).toBe('junin');
  });

  it('filters and picks an option', async () => {
    await render(<Harness />);
    await fireEvent.press(screen.getByLabelText('Departamento: Elegir'));
    await fireEvent.changeText(screen.getByLabelText('Buscar departamento'), 'junin');
    expect(screen.queryByText('Lima')).toBeNull();
    await fireEvent.press(screen.getByText('Junín'));
    expect(screen.getByLabelText('Departamento: Junín')).toBeTruthy();
  });
});
