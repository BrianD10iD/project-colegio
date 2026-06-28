import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientPaginationState } from '../../core/utils/client-pagination.state';
import {
  DNI_LENGTH,
  hasActiveMatriculaDni,
  hasDuplicateDni,
  limitDigits,
  validateDni,
} from '../../core/utils/form-validation';
import { sortByCodigo, sortGrados, upsertById } from '../../core/utils/list-state.util';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { FormModalComponent } from '../../shared/components/form-modal/form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PaginatorComponent } from '../../shared/components/paginator/paginator.component';
import { AlumnoApiService, GradoApiService, MatriculaApiService, TutorApiService } from '../../core/services/api.service';
import { Alumno, Grado, Matricula, MatriculaRequest, Tutor } from '../../core/models/colegio.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-matriculas',
  standalone: true,
  imports: [FormsModule, DatePipe, PageShellComponent, FormModalComponent, ConfirmDialogComponent, PaginatorComponent],
  templateUrl: './matriculas.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatriculasComponent implements OnInit {
  private readonly api = inject(MatriculaApiService);
  private readonly gradoApi = inject(GradoApiService);
  private readonly tutorApi = inject(TutorApiService);
  private readonly alumnoApi = inject(AlumnoApiService);
  private readonly toast = inject(ToastService);

  protected readonly DNI_LENGTH = DNI_LENGTH;
  protected readonly limitDigits = limitDigits;

  readonly pagination = new ClientPaginationState();
  readonly allItems = signal<Matricula[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly pagedItems = computed(() => {
    const start = this.pagination.page() * this.pagination.size();
    return this.allItems().slice(start, start + this.pagination.size());
  });
  readonly grados = signal<Grado[]>([]);
  readonly tutores = signal<Tutor[]>([]);
  readonly modalOpen = signal(false);
  readonly anularDialogOpen = signal(false);
  readonly itemToAnular = signal<Matricula | null>(null);
  form: MatriculaRequest = this.emptyForm();

  ngOnInit(): void {
    this.load();
    this.gradoApi.listar().subscribe({ next: (d) => this.grados.set(sortGrados(d)) });
    this.tutorApi.listar().subscribe({ next: (d) => this.tutores.set(sortByCodigo(d)) });
    this.alumnoApi.listar().subscribe({ next: (d) => this.alumnos.set(sortByCodigo(d)) });
  }

  load(): void {
    this.api.listar().subscribe({
      next: (d) => {
        const sorted = sortByCodigo(d);
        this.allItems.set(sorted);
        this.pagination.updateTotal(sorted.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  onPageChange(page: number): void {
    this.pagination.setPage(page);
  }

  openNew(): void {
    this.form = this.emptyForm();
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  save(): void {
    this.form.dni = limitDigits(this.form.dni, DNI_LENGTH);
    const err = this.validateForm();
    if (err) {
      this.toast.show('danger', err.title, err.message, 5000);
      return;
    }
    this.api.crear(this.form).subscribe({
      next: (saved) => {
        this.toast.show('success', 'Matrícula registrada', 'La matrícula se registró correctamente.');
        this.closeModal();
        const next = sortByCodigo(upsertById(this.allItems(), saved));
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
        if (saved.alumno?.id) {
          this.alumnos.set(sortByCodigo(upsertById(this.alumnos(), saved.alumno)));
        }
      },
      error: (e) => this.toast.showError(e),
    });
  }

  openAnularDialog(item: Matricula): void {
    this.itemToAnular.set(item);
    this.anularDialogOpen.set(true);
  }

  closeAnularDialog(): void {
    this.anularDialogOpen.set(false);
    this.itemToAnular.set(null);
  }

  confirmAnular(): void {
    const item = this.itemToAnular();
    if (!item?.id) {
      return;
    }
    this.api.anular(item.id).subscribe({
      next: (updated) => {
        this.toast.show('success', 'Matrícula anulada', 'La matrícula se anuló correctamente.');
        this.closeAnularDialog();
        this.allItems.set(sortByCodigo(upsertById(this.allItems(), updated, item.id)));
      },
      error: (e) => this.toast.showError(e),
    });
  }

  anularMessage(item: Matricula): string {
    return `¿Anular la matrícula ${item.codigo} de ${item.alumno.nombres} ${item.alumno.apellidos}?`;
  }

  private validateForm(): { title: string; message: string } | null {
    const f = this.form;
    if (!f.nombres.trim() || !f.apellidos.trim() || !f.fechaNacimiento) {
      return { title: 'Datos incompletos', message: 'Complete nombres, apellidos y fecha de nacimiento.' };
    }
    const dniError = validateDni(f.dni);
    if (dniError) {
      return { title: 'DNI inválido', message: dniError };
    }
    if (hasDuplicateDni(this.alumnos(), f.dni)) {
      return { title: 'DNI duplicado', message: 'Ya existe un alumno registrado con ese DNI.' };
    }
    if (hasActiveMatriculaDni(this.allItems(), f.dni)) {
      return { title: 'Matrícula duplicada', message: 'Ya existe una matrícula activa para este DNI.' };
    }
    if (!f.gradoId || !f.tutorId) {
      return { title: 'Datos incompletos', message: 'Seleccione grado y tutor.' };
    }
    if (!f.anioEscolar.trim()) {
      return { title: 'Datos incompletos', message: 'Indique el año escolar.' };
    }
    return null;
  }

  private emptyForm(): MatriculaRequest {
    const year = new Date().getFullYear();
    return {
      nombres: '',
      apellidos: '',
      dni: '',
      fechaNacimiento: '',
      gradoId: 0,
      tutorId: 0,
      anioEscolar: `${year}-${year + 1}`,
    };
  }
}
