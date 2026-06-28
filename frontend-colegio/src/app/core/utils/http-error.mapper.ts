import { HttpErrorResponse } from '@angular/common/http';

export interface AppError {
  title: string;
  message: string;
}

export function mapHttpError(error: unknown): AppError {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return { title: 'Sin conexión', message: 'No se pudo conectar con el servidor.' };
    }
    const bodyMessage = extractErrorMessage(error.error);
    if (error.status === 401) {
      if (bodyMessage?.toLowerCase().includes('credenciales')) {
        return { title: 'Acceso denegado', message: 'Usuario o contraseña incorrectos.' };
      }
      return { title: 'Sesión expirada', message: 'Inicie sesión nuevamente.' };
    }
    if (error.status === 403) {
      return {
        title: 'Acceso denegado',
        message: bodyMessage ?? 'No tiene permisos para realizar esta acción.',
      };
    }
    if (error.status === 409) {
      return {
        title: 'Registro duplicado',
        message: bodyMessage ?? 'El registro ya existe o viola una restricción de datos.',
      };
    }
    if (error.status === 400) {
      if (bodyMessage) {
        const lower = bodyMessage.toLowerCase();
        if (lower.includes('duplicad') || lower.includes('ya existe')) {
          return { title: 'Registro duplicado', message: bodyMessage };
        }
        return { title: 'Datos inválidos', message: bodyMessage };
      }
      return { title: 'Datos inválidos', message: 'Revise los campos ingresados.' };
    }
    if (bodyMessage) {
      return { title: 'Error', message: bodyMessage };
    }
    if (error.status >= 500) {
      return {
        title: 'Error del servidor',
        message: bodyMessage ?? 'No se pudo completar la operación. Reinicie el backend e intente nuevamente.',
      };
    }
  }
  if (isAppError(error)) {
    return error;
  }
  if (typeof error === 'string' && error.trim()) {
    return { title: 'Error', message: error };
  }
  return { title: 'Error', message: 'Ocurrió un error inesperado.' };
}

function extractErrorMessage(errorBody: unknown): string | null {
  if (typeof errorBody === 'string' && errorBody.trim()) {
    return errorBody.trim();
  }
  if (errorBody && typeof errorBody === 'object') {
    const body = errorBody as { message?: unknown; error?: unknown };
    if (typeof body.message === 'string' && body.message.trim()) {
      return body.message.trim();
    }
    if (typeof body.error === 'string' && body.error.trim() && body.error !== 'Bad Request') {
      return body.error.trim();
    }
  }
  return null;
}

function isAppError(error: unknown): error is AppError {
  return (
    !!error &&
    typeof error === 'object' &&
    'title' in error &&
    'message' in error &&
    typeof (error as AppError).title === 'string' &&
    typeof (error as AppError).message === 'string'
  );
}
