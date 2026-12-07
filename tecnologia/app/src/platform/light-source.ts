import type { Cell, LightReading } from '@/shared/domain/light';

// Today's light for a cell, from our own service GET /v1/luz (ADR-005). The provider behind it never sees
// the phone. Rejects when it cannot get it: no network, no session, service down or too slow.
export type LightSource = {
  today(cell: Cell): Promise<LightReading>;
};
