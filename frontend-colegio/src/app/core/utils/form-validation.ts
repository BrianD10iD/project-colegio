export const DNI_LENGTH = 8;
export const PHONE_LENGTH = 9;

export function limitDigits(value: string, maxLength: number): string {
  return value.replace(/\D/g, '').slice(0, maxLength);
}

export function validateDni(dni: string): string | null {
  const normalized = limitDigits(dni, DNI_LENGTH);
  if (!normalized) {
    return 'El DNI es obligatorio.';
  }
  if (normalized.length !== DNI_LENGTH) {
    return `El DNI debe tener exactamente ${DNI_LENGTH} dígitos.`;
  }
  return null;
}

export function validatePhone(telefono: string, required = true): string | null {
  const normalized = limitDigits(telefono, PHONE_LENGTH);
  if (!normalized) {
    return required ? 'El teléfono es obligatorio.' : null;
  }
  if (normalized.length !== PHONE_LENGTH) {
    return `El teléfono debe tener exactamente ${PHONE_LENGTH} dígitos.`;
  }
  return null;
}

export function hasDuplicateDni(
  items: { id?: number; dni: string }[],
  dni: string,
  excludeId?: number | null
): boolean {
  const target = limitDigits(dni, DNI_LENGTH);
  return items.some((item) => {
    if (excludeId != null && item.id === excludeId) {
      return false;
    }
    return limitDigits(item.dni, DNI_LENGTH) === target;
  });
}

export function hasDuplicateUsername(
  items: { id: number; username: string }[],
  username: string,
  excludeId?: number | null
): boolean {
  const target = username.trim().toLowerCase();
  return items.some((item) => {
    if (excludeId != null && item.id === excludeId) {
      return false;
    }
    return item.username.trim().toLowerCase() === target;
  });
}

export function hasDuplicateGrado(
  items: { id?: number; nombre: string; seccion: string }[],
  nombre: string,
  seccion: string,
  excludeId?: number | null
): boolean {
  const targetNombre = nombre.trim().toLowerCase();
  const targetSeccion = seccion.trim().toLowerCase();
  return items.some((item) => {
    if (excludeId != null && item.id === excludeId) {
      return false;
    }
    return (
      item.nombre.trim().toLowerCase() === targetNombre &&
      item.seccion.trim().toLowerCase() === targetSeccion
    );
  });
}

export function hasActiveMatriculaDni(items: { alumno: { dni: string }; estado: string }[], dni: string): boolean {
  const target = limitDigits(dni, DNI_LENGTH);
  return items.some(
    (item) => item.estado === 'ACTIVA' && limitDigits(item.alumno.dni, DNI_LENGTH) === target
  );
}
