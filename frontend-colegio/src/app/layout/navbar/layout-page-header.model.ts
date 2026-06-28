export interface LayoutPageHeader {
  title: string;
  subtitle: string;
}

export const LAYOUT_PAGE_HEADERS: Record<string, LayoutPageHeader> = {
  '/matriculas': {
    title: 'Matrículas',
    subtitle: 'Registro y consulta de matrículas',
  },
  '/alumnos': {
    title: 'Alumnos',
    subtitle: 'Gestión de alumnos registrados',
  },
  '/tutores': {
    title: 'Tutores',
    subtitle: 'Administración de tutores',
  },
  '/grados': {
    title: 'Grados',
    subtitle: 'Catálogo de grados escolares',
  },
  '/reportes': {
    title: 'Reportes',
    subtitle: 'Consultas e informes del sistema',
  },
  '/usuarios': {
    title: 'Usuarios',
    subtitle: 'Administración de cuentas del sistema',
  },
};

export function resolveLayoutPageHeader(url: string): LayoutPageHeader | null {
  const path = url.split('?')[0].split('#')[0] || '/';
  return LAYOUT_PAGE_HEADERS[path] ?? null;
}
