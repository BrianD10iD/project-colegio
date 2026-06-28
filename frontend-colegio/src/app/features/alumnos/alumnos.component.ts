import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientPaginationState } from '../../core/utils/client-pagination.state';
import {
  DNI_LENGTH,
  hasDuplicateDni,
  limitDigits,
  validateDni,
} from '../../core/utils/form-validation';
import { removeById, sortByCodigo, upsertById } from '../../core/utils/list-state.util';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { FormModalComponent } from '../../shared/components/form-modal/form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PaginatorComponent } from '../../shared/components/paginator/paginator.component';
import { AlumnoApiService } from '../../core/services/api.service';
import { Alumno } from '../../core/models/colegio.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-alumnos',
  standalone: true,
  imports: [FormsModule, DatePipe, PageShellComponent, FormModalComponent, ConfirmDialogComponent, PaginatorComponent],
  templateUrl: './alumnos.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlumnosComponent implements OnInit {
  private readonly api = inject(AlumnoApiService);
  private readonly toast = inject(ToastService);

  protected readonly DNI_LENGTH = DNI_LENGTH;
  protected readonly limitDigits = limitDigits;

  readonly pagination = new ClientPaginationState();
  readonly allItems = signal<Alumno[]>([]);
  readonly pagedItems = computed(() => {
    const start = this.pagination.page() * this.pagination.size();
    return this.allItems().slice(start, start + this.pagination.size());
  });
  readonly modalOpen = signal(false);
  readonly deleteDialogOpen = signal(false);
  readonly editId = signal<number | null>(null);
  readonly itemToDelete = signal<Alumno | null>(null);
  form: Alumno = this.empty();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.listar().subscribe({
      next: (data) => this.syncItems(data),
      error: (err) => this.toast.showError(err),
    });
  }

  private syncItems(data: Alumno[]): void {
    const sorted = sortByCodigo(data);
    this.allItems.set(sorted);
    this.pagination.updateTotal(sorted.length);
  }

  onPageChange(page: number): void {
    this.pagination.setPage(page);
  }

  openNew(): void {
    this.form = this.empty();
    this.editId.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Alumno): void {
    this.form = { ...item, fechaNacimiento: item.fechaNacimiento?.substring(0, 10) ?? '', dni: limitDigits(item.dni, DNI_LENGTH) };
    this.editId.set(item.id ?? null);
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
    const id = this.editId();
    const req = id ? this.api.actualizar(id, this.form) : this.api.crear(this.form);
    req.subscribe({
      next: (saved) => {
        this.toast.show('success', id ? 'Alumno actualizado' : 'Alumno registrado', id ? 'Los datos se guardaron correctamente.' : 'El alumno se registró correctamente.');
        this.closeModal();
        const next = sortByCodigo(upsertById(this.allItems(), saved, id));
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (err) => this.toast.showError(err),
    });
  }

  openDeleteDialog(item: Alumno): void {
    this.itemToDelete.set(item);
    this.deleteDialogOpen.set(true);
  }

  closeDeleteDialog(): void {
    this.deleteDialogOpen.set(false);
    this.itemToDelete.set(null);
  }

  confirmDelete(): void {
    const item = this.itemToDelete();
    if (!item?.id) {
      return;
    }
    this.api.eliminar(item.id).subscribe({
      next: () => {
        this.toast.show('success', 'Alumno eliminado', 'El registro se eliminó correctamente.');
        this.closeDeleteDialog();
        const next = removeById(this.allItems(), item.id!);
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (err) => this.toast.showError(err),
    });
  }

  deleteMessage(item: Alumno): string {
    return `¿Eliminar al alumno ${item.nombres} ${item.apellidos}?`;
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
    if (hasDuplicateDni(this.allItems(), f.dni, this.editId())) {
      return { title: 'DNI duplicado', message: 'Ya existe un alumno registrado con ese DNI.' };
    }
    return null;
  }

  private empty(): Alumno {
    return { nombres: '', apellidos: '', dni: '', fechaNacimiento: '' };
  }
}
