import { Grado } from '../models/colegio.model';

export function sortByCodigo<T extends { codigo?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.codigo ?? '').localeCompare(b.codigo ?? '', undefined, { numeric: true }));
}

export function sortGrados(items: Grado[]): Grado[] {
  return [...items].sort((a, b) => {
    const byNombre = a.nombre.localeCompare(b.nombre);
    if (byNombre !== 0) {
      return byNombre;
    }
    return a.seccion.localeCompare(b.seccion);
  });
}

export function upsertById<T extends { id?: number }>(items: T[], item: T, replaceId?: number | null): T[] {
  const targetId = replaceId ?? item.id;
  if (targetId == null) {
    return [...items, item];
  }
  const index = items.findIndex((entry) => entry.id === targetId);
  if (index === -1) {
    return [...items, item];
  }
  const next = [...items];
  next[index] = item;
  return next;
}

export function removeById<T extends { id?: number }>(items: T[], id: number): T[] {
  return items.filter((entry) => entry.id !== id);
}
