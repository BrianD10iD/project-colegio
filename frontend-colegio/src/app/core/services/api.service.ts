import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest } from '../models/auth.model';
import { Alumno, Grado, Matricula, MatriculaRequest, Rol, Tutor, Usuario, UsuarioRequest, UsuarioUpdateRequest } from '../models/colegio.model';
import { mapHttpError } from '../utils/http-error.mapper';

function parseContentDispositionFilename(disposition: string, fallback: string): string {
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1].trim());
  }
  const quotedMatch = disposition.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) {
    return quotedMatch[1];
  }
  const unquotedMatch = disposition.match(/filename=([^;]+)/i);
  if (unquotedMatch?.[1]) {
    return unquotedMatch[1].trim().replace(/^"|"$/g, '');
  }
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/api/auth/login`, credentials)
      .pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class AlumnoApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/alumno`;

  listar(): Observable<Alumno[]> {
    return this.http.get<Alumno[]>(this.baseUrl).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  crear(payload: Alumno): Observable<Alumno> {
    return this.http.post<Alumno>(this.baseUrl, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  actualizar(id: number, payload: Alumno): Observable<Alumno> {
    return this.http.put<Alumno>(`${this.baseUrl}/${id}`, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class TutorApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/tutor`;

  listar(): Observable<Tutor[]> {
    return this.http.get<Tutor[]>(this.baseUrl).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  crear(payload: Tutor): Observable<Tutor> {
    return this.http.post<Tutor>(this.baseUrl, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  actualizar(id: number, payload: Tutor): Observable<Tutor> {
    return this.http.put<Tutor>(`${this.baseUrl}/${id}`, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class GradoApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/grado`;

  listar(): Observable<Grado[]> {
    return this.http.get<Grado[]>(this.baseUrl).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  crear(payload: Grado): Observable<Grado> {
    return this.http.post<Grado>(this.baseUrl, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  actualizar(id: number, payload: Grado): Observable<Grado> {
    return this.http.put<Grado>(`${this.baseUrl}/${id}`, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class MatriculaApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/matricula`;

  listar(): Observable<Matricula[]> {
    return this.http.get<Matricula[]>(this.baseUrl).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  crear(payload: MatriculaRequest): Observable<Matricula> {
    return this.http.post<Matricula>(this.baseUrl, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  anular(id: number): Observable<Matricula> {
    return this.http.put<Matricula>(`${this.baseUrl}/${id}/anular`, {}).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class UsuarioApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/usuario`;

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.baseUrl).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  crear(payload: UsuarioRequest): Observable<Usuario> {
    return this.http.post<Usuario>(this.baseUrl, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  actualizar(id: number, payload: UsuarioUpdateRequest): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.baseUrl}/${id}`, payload).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class RolApiService {
  private readonly http = inject(HttpClient);

  listar(): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${environment.apiUrl}/api/rol`).pipe(catchError((err) => throwError(() => mapHttpError(err))));
  }
}

@Injectable({ providedIn: 'root' })
export class ReporteApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/reportes`;

  descargar(tipo: 'matriculas' | 'alumnos' | 'tutores' | 'grados'): Observable<{ blob: Blob; filename: string }> {
    const url = `${this.baseUrl}/${tipo}/excel`;
    return this.http.get(url, { responseType: 'blob', observe: 'response' }).pipe(
      map((response) => {
        const disposition = response.headers.get('Content-Disposition') ?? '';
        const filename = parseContentDispositionFilename(disposition, `reporte_${tipo}.xlsx`);
        return { blob: response.body ?? new Blob(), filename };
      }),
      catchError((err) => throwError(() => mapHttpError(err)))
    );
  }
}
