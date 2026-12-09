import type { LocalDb, Unsubscribe } from '@/platform/local-db';
import { conditionId, conditionName, nextColor, type Condition, type ConditionColor } from './condition';

export type AddResult = 'added' | 'exists' | 'restored';

// The other conditions, one document each in patients/{uid}/conditions/{id}: saved with the account, through
// the phone's cache like the days (EQ-02).
export function createConditionStore(db: LocalDb, uid: string, now: () => number) {
  const conditions = `patients/${uid}/conditions`;
  const write = (c: Condition) => void db.set(`${conditions}/${c.id}`, c).server;

  return {
    observe(listener: (conditions: readonly Condition[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<Condition>(conditions, (docs) => listener([...docs.values()].sort((a, b) => a.createdAt - b.createdAt)), onError);
    },
    // «Añadir una enfermedad»: a new one, one already there, or one that was taken out and comes back.
    add(current: readonly Condition[], name: string, color: ConditionColor): { result: AddResult; condition: Condition } {
      const id = conditionId(name);
      const found = current.find((c) => c.id === id);
      if (found && !found.archived) return { result: 'exists', condition: found };
      if (found) {
        const back = { ...found, archived: false, color };
        write(back);
        return { result: 'restored', condition: back };
      }
      const condition: Condition = { id, name: conditionName(name), color, archived: false, createdAt: now() };
      write(condition);
      return { result: 'added', condition };
    },
    // «Editar enfermedad» in Perfil: the id stays, so what was logged keeps its condition. A name another
    // condition already has is refused.
    update(current: readonly Condition[], id: string, change: { name: string; color: ConditionColor }): 'saved' | 'exists' | 'missing' {
      const found = current.find((c) => c.id === id);
      if (!found) return 'missing';
      const clash = current.find((c) => c.id !== id && c.id === conditionId(change.name));
      if (clash) return 'exists';
      write({ ...found, name: conditionName(change.name), color: change.color });
      return 'saved';
    },
    // Out of the log, with what was logged kept; «Restaurar» brings it back.
    archive(current: readonly Condition[], id: string): void {
      const found = current.find((c) => c.id === id);
      if (found && !found.archived) write({ ...found, archived: true });
    },
    restore(current: readonly Condition[], id: string): void {
      const found = current.find((c) => c.id === id);
      if (found && found.archived) write({ ...found, archived: false });
    },
    // The conditions written at onboarding (`otherConditions`) come to the log once, with stable ids.
    seedFromProfile(current: readonly Condition[], names: readonly string[]): void {
      let list = [...current];
      let t = now();
      for (const name of names) {
        if (!name.trim() || list.some((c) => c.id === conditionId(name))) continue;
        const condition: Condition = { id: conditionId(name), name: conditionName(name), color: nextColor(list), archived: false, createdAt: (t += 1) };
        write(condition);
        list = [...list, condition];
      }
    },
  };
}

export type ConditionStore = ReturnType<typeof createConditionStore>;
