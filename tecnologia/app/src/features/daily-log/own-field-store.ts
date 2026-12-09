import type { LocalDb, ServerResult, Unsubscribe } from '@/platform/local-db';
import type { FieldKind, OwnField } from '@/shared/domain/profile';
import type { LocalDate } from './daily-entry';

// The person's own fields (RF-17), one document each in patients/{uid}/fields/{code}. They go through the
// phone's cache like the days: they open without network, and leave the phone only with the copy in the
// cloud on (EQ-02).
export function createOwnFieldStore(db: LocalDb, uid: string, now: () => number) {
  const fields = `patients/${uid}/fields`;
  const path = (code: string) => `${fields}/${code}`;
  const write = (field: OwnField): Promise<ServerResult> => db.set(path(field.code), field).server;

  return {
    observe(listener: (fields: readonly OwnField[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<OwnField>(fields, (docs) => listener([...docs.values()].sort((a, b) => a.createdAt - b.createdAt)), onError);
    },
    // A suggestion keeps its code, so it is known as added; her own name gets `own-{createdAt}`.
    add(input: { label: string; kind: FieldKind; block: OwnField['block']; onlyDay: LocalDate | null; code?: string; conditionId?: string }): OwnField {
      const createdAt = now();
      const field: OwnField = {
        code: input.code ?? `own-${createdAt}`,
        label: input.label.trim(),
        kind: input.kind,
        block: input.block,
        ...(input.conditionId ? { conditionId: input.conditionId } : {}),
        onlyDay: input.onlyDay,
        archived: false,
        createdAt,
      };
      void write(field);
      return field;
    },
    // Only the name changes: the code, and so everything logged, stays with the field.
    rename(field: OwnField, label: string): OwnField {
      const next = { ...field, label: label.trim() };
      void write(next);
      return next;
    },
    // «Quitar del registro diario»: no longer asked; the days keep what was logged.
    archive(field: OwnField): void {
      void write({ ...field, archived: true });
    },
    remove(field: OwnField): void {
      void db.remove(path(field.code)).server;
    },
    // «Borrar todo» when the type changes: her symptoms and feelings go; the fields of another condition stay
    // with it (spec home, «Cambiar el tipo desde Perfil»). Read once from the cache.
    removeSymptomsAndFeelings(): Promise<number> {
      return new Promise((resolve, reject) => {
        let done = false;
        let unsubscribe: Unsubscribe | null = null;
        unsubscribe = db.observeCollection<OwnField>(
          fields,
          (docs) => {
            if (done) return;
            done = true;
            const gone = [...docs.values()].filter((f) => f.block === 'symptoms' || f.block === 'mood');
            for (const f of gone) void db.remove(path(f.code)).server;
            if (unsubscribe) unsubscribe();
            resolve(gone.length);
          },
          (error) => {
            if (done) return;
            done = true;
            if (unsubscribe) unsubscribe();
            reject(error);
          },
        );
        if (done && unsubscribe) unsubscribe();
      });
    },
  };
}

export type OwnFieldStore = ReturnType<typeof createOwnFieldStore>;

// The own fields a day shows in a block: not archived, and the one-day ones only on their day.
export function ownFieldsOn(fields: readonly OwnField[], date: LocalDate, block: OwnField['block'], conditionId?: string): OwnField[] {
  return fields.filter(
    (f) => f.block === block && (conditionId === undefined || f.conditionId === conditionId) && !f.archived && (f.onlyDay === null || f.onlyDay === date),
  );
}
