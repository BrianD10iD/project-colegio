export interface Rol {
  id: number;
  nombre: string;
}

export interface Usuario {
  id: number;
  codigo?: string;
  nombres: string;
  apellidos: string;
  username: string;
  rol: Rol;
}

export interface UsuarioRequest {
  nombres: string;
  apellidos: string;
  username: string;
  password: string;
  rolId: number;
}

export interface UsuarioUpdateRequest {
  nombres: string;
  apellidos: string;
  username: string;
  password?: string;
  rolId: number;
}

export interface Alumno {
  id?: number;
  codigo?: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  dni: string;
  grado?: Grado;
  tutor?: Tutor;
}

export interface Tutor {
  id?: number;
  codigo?: string;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string;
  direccion: string;
  email: string;
  parentesco: string;
}

export interface Grado {
  id?: number;
  codigo?: string;
  nombre: string;
  seccion: string;
}

export interface Matricula {
  id: number;
  codigo?: string;
  alumno: Alumno;
  grado: Grado;
  tutor: Tutor;
  fechaMatricula: string;
  anioEscolar: string;
  estado: string;
}

export interface MatriculaRequest {
  nombres: string;
  apellidos: string;
  dni: string;
  fechaNacimiento: string;
  gradoId: number;
  tutorId: number;
  anioEscolar: string;
}
