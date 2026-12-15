import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GroupCard, GroupRow, IconBox, InfoBox, SectionLabel, TagChip } from './blocks';

describe('the pieces the screens share', () => {
  it('a row that opens something is a button with its title and its line', async () => {
    const open = jest.fn();
    await render(
      <GroupCard>
        <GroupRow icon="pill" tone="drug" title="¿Es seguro este fármaco?" subtitle="Consulta la lista" onPress={open} />
        <GroupRow icon="users" tone="community" title="Comunidad UPA" />
      </GroupCard>,
    );
    await fireEvent.press(screen.getByRole('button', { name: '¿Es seguro este fármaco?. Consulta la lista' }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Comunidad UPA')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('the label is a header', async () => {
    await render(<SectionLabel>Accesos rápidos</SectionLabel>);
    expect(screen.getByRole('header', { name: 'Accesos rápidos' })).toBeTruthy();
  });

  it('a tag and a box always say their text', async () => {
    await render(
      <>
        <IconBox icon="file" tone="emergency" />
        <TagChip label="Activo" tone="outline" />
        <InfoBox tone="amber" title="Antes de usar esta lista">
          Consulta siempre a tu médico.
        </InfoBox>
        <InfoBox>
          <Text>Necesita conexión.</Text>
        </InfoBox>
      </>,
    );
    expect(screen.getByText('Activo')).toBeTruthy();
    expect(screen.getByText('Antes de usar esta lista')).toBeTruthy();
    expect(screen.getByText('Consulta siempre a tu médico.')).toBeTruthy();
    expect(screen.getByText('Necesita conexión.')).toBeTruthy();
  });
});
