import type { FieldKind, OwnField } from '@/domain/log/log-layout';
import { newId } from '../ids';

// The person's own fields: save, rename, archive and delete (RF-17).
export type OwnFieldRepository = {
  active(): readonly OwnField[];
  add(label: string, kind: FieldKind): OwnField;
  rename(code: string, label: string): void;
  archive(code: string): void;
  remove(code: string): void;
};

export function createMemoryOwnFieldRepository(seed: readonly OwnField[] = []): OwnFieldRepository {
  let fields = [...seed];
  return {
    active: () => fields.filter((f) => !f.archived),
    add(label, kind) {
      const field: OwnField = { code: `own-${newId()}`, label, kind, archived: false };
      fields = [...fields, field];
      return field;
    },
    rename(code, label) {
      fields = fields.map((f) => (f.code === code ? { ...f, label } : f));
    },
    archive(code) {
      fields = fields.map((f) => (f.code === code ? { ...f, archived: true } : f));
    },
    remove(code) {
      fields = fields.filter((f) => f.code !== code);
    },
  };
}
