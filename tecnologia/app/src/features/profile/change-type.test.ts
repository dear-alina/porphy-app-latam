import { ALL_PROFILES, profileTypeOf, type PorphyriaType } from '@/shared/domain/profile';
import { LIGHT_EFFECT_TEXT, TYPE_GROUPS, choiceLabel, lightEffectOf, porphyriaFor } from './change-type';

describe('changing the type', () => {
  it('the list holds the eleven profiles once', () => {
    const listed = TYPE_GROUPS.flatMap((g) => g.items);
    expect([...listed].sort()).toEqual([...ALL_PROFILES].sort());
  });

  it.each(ALL_PROFILES)('%s round-trips to the same profile type', (type) => {
    expect(profileTypeOf(porphyriaFor(type))).toBe(type);
  });

  it('a diagnosed type starts without year or tests', () => {
    expect(porphyriaFor('PCT')).toEqual({ diagnosed: true, type: 'PCT', year: null, tests: [] });
  });

  it('a family has no diagnosis', () => {
    expect(porphyriaFor('cutaneous-general')).toEqual({ diagnosed: false, family: 'cutaneous' });
    expect(porphyriaFor('hepatic-general')).toEqual({ diagnosed: false, family: 'hepatic' });
  });

  it('labels use the glossary names', () => {
    expect(choiceLabel('PCT')).toBe('PCT · Porfiria cutánea tarda');
    expect(choiceLabel('cutaneous-general')).toBe('Porfiria cutánea, sin diagnóstico');
  });

  const effects: [PorphyriaType, string][] = [
    ['CEP', 'shows'],
    ['PCT', 'shows'],
    ['HEP', 'shows'],
    ['VP', 'shows'],
    ['HCP', 'shows'],
    ['cutaneous-general', 'shows'],
    ['EPP', 'shows-without-index'],
    ['XLP', 'shows-without-index'],
    ['AIP', 'hidden'],
    ['ADP', 'hidden'],
    ['hepatic-general', 'hidden'],
  ];
  it.each(effects)('the light after changing to %s: %s', (type, effect) => {
    expect(lightEffectOf(type)).toBe(effect);
    expect(LIGHT_EFFECT_TEXT[lightEffectOf(type)]).toBeTruthy();
  });
});
