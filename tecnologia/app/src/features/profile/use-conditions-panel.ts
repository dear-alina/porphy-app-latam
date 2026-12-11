import { useState } from 'react';
import { CONDITION_COLORS, conditionId, conditionName, dotOf, nextColor, useConditions, type ConditionColor } from '@/features/daily-log';

type Sheet = { readonly mode: 'add' | 'edit'; readonly id: string | null; readonly name: string; readonly color: ConditionColor; readonly from: { name: string; color: ConditionColor } | null };

// «Otras enfermedades» in «Mi salud»: the same list the log uses (RF-07), so a change in one place shows in
// the other. Tapping one opens «Editar enfermedad»; «Más opciones» archives it, and «Archivadas» restores.
export function useConditionsPanel(say: (text: string) => void) {
  const { store, conditions } = useConditions();
  const list = conditions ?? [];
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [showArchived, setShowArchived] = useState(false); // «Archivadas (n)» starts folded (decision 23)

  // A name already in the list is not added twice: an archived one is offered back, an active one is told.
  const typedId = sheet ? conditionId(sheet.name) : null;
  const twin = sheet && sheet.name.trim() ? list.find((c) => c.id === typedId && c.id !== sheet.id) : undefined;
  const nameError = !sheet ? null : twin && !twin.archived ? 'Ya está en tu lista.' : twin && sheet.mode === 'edit' ? 'Ya la tienes en Archivadas.' : null;
  const restoring = sheet?.mode === 'add' && twin?.archived ? twin : null;
  const changed = !!sheet && (sheet.from === null || conditionName(sheet.name) !== sheet.from.name || sheet.color !== sheet.from.color);

  return {
    active: list.filter((c) => !c.archived).map((c) => ({ id: c.id, name: c.name, dot: dotOf(c.color), color: CONDITION_COLORS.find((o) => o.id === c.color)?.label ?? '' })),
    archived: list.filter((c) => c.archived).map((c) => ({ id: c.id, name: c.name, dot: dotOf(c.color), color: CONDITION_COLORS.find((o) => o.id === c.color)?.label ?? '' })),
    showArchived,
    toggleArchived: () => setShowArchived((v) => !v),
    sheet: sheet
      ? {
          title: sheet.mode === 'add' ? 'Añadir una enfermedad' : 'Editar enfermedad',
          name: sheet.name,
          color: sheet.color,
          colors: CONDITION_COLORS,
          savedAs: sheet.name.trim() && !nameError ? `Se guarda como «${conditionName(sheet.name)}»` : null,
          nameError,
          // «Restaurar «Asma»» instead of creating another one.
          saveTitle: restoring ? `Restaurar «${restoring.name}»` : 'Guardar',
          canSave: !!sheet.name.trim() && !nameError && changed,
        }
      : null,
    openAdd: () => setSheet({ mode: 'add', id: null, name: '', color: nextColor(list), from: null }),
    openEdit: (id: string) => {
      const c = list.find((x) => x.id === id);
      if (c) setSheet({ mode: 'edit', id, name: c.name, color: c.color, from: { name: c.name, color: c.color } });
    },
    close: () => setSheet(null),
    setName: (name: string) => setSheet((s) => (s ? { ...s, name } : s)),
    setColor: (color: ConditionColor) => setSheet((s) => (s ? { ...s, color } : s)),
    save: () => {
      if (!sheet || !sheet.name.trim() || nameError) return;
      if (restoring) {
        store.restore(list, restoring.id);
        say(`${restoring.name} restaurada · vuelve a tu registro`);
      } else if (sheet.mode === 'add') {
        store.add(list, sheet.name, sheet.color);
        say('Enfermedad añadida');
      } else if (sheet.id && store.update(list, sheet.id, { name: sheet.name, color: sheet.color }) === 'saved') say('Guardado');
      setSheet(null);
    },
    archive: (id: string) => {
      const c = list.find((x) => x.id === id);
      store.archive(list, id);
      if (c) say(`${c.name} archivada · lo anotado se queda`);
    },
    restore: (id: string) => {
      const c = list.find((x) => x.id === id);
      store.restore(list, id);
      if (c) say(`${c.name} restaurada · vuelve a tu registro`);
    },
  };
}

export type ConditionsPanelViewModel = ReturnType<typeof useConditionsPanel>;
