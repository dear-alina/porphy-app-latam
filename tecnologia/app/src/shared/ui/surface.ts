import { createContext, useContext } from 'react';
import { useTheme, type Colors } from './theme';

// The surface a control sits on: the screen, a sheet or a dialog. The outlined field cuts its border under the
// label with this color, so the label reads well on every surface.
export type SurfaceRole = 'surface' | 'surfaceContainerLow' | 'surfaceContainerHigh';

export const SurfaceContext = createContext<SurfaceRole>('surface');

export function useSurfaceColor(): Colors[SurfaceRole] {
  const role = useContext(SurfaceContext);
  return useTheme().colors[role];
}
