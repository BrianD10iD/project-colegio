export interface LayoutNavItem {
  label: string;
  route: string;
  icon: string;
}

export const ADMIN_NAV: LayoutNavItem[] = [
  { label: 'Matrículas', route: '/matriculas', icon: 'bi-journal-check' },
  { label: 'Alumnos', route: '/alumnos', icon: 'bi-people-fill' },
  { label: 'Tutores', route: '/tutores', icon: 'bi-person-hearts' },
  { label: 'Grados', route: '/grados', icon: 'bi-mortarboard-fill' },
  { label: 'Reportes', route: '/reportes', icon: 'bi-file-earmark-bar-graph-fill' },
  { label: 'Usuarios', route: '/usuarios', icon: 'bi-gear-fill' },
];

export const AUXILIAR_NAV: LayoutNavItem[] = [
  { label: 'Matrículas', route: '/matriculas', icon: 'bi-journal-check' },
  { label: 'Alumnos', route: '/alumnos', icon: 'bi-people-fill' },
  { label: 'Tutores', route: '/tutores', icon: 'bi-person-hearts' },
  { label: 'Grados', route: '/grados', icon: 'bi-mortarboard-fill' },
  { label: 'Reportes', route: '/reportes', icon: 'bi-file-earmark-bar-graph-fill' },
];
