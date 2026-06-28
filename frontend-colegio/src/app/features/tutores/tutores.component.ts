import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientPaginationState } from '../../core/utils/client-pagination.state';
import {
  DNI_LENGTH,
  PHONE_LENGTH,
  hasDuplicateDni,
  limitDigits,
  validateDni,
  validatePhone,
} from '../../core/utils/form-validation';
import { removeById, sortByCodigo, upsertById } from '../../core/utils/list-state.util';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { FormModalComponent } from '../../shared/components/form-modal/form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PaginatorComponent } from '../../shared/components/paginator/paginator.component';
import { TutorApiService } from '../../core/services/api.service';
import { Tutor } from '../../core/models/colegio.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-tutores',
  standalone: true,
  imports: [FormsModule, PageShellComponent, FormModalComponent, ConfirmDialogComponent, PaginatorComponent],
  templateUrl: './tutores.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutoresComponent implements OnInit {
  private readonly api = inject(TutorApiService);
  private readonly toast = inject(ToastService);

  protected readonly DNI_LENGTH = DNI_LENGTH;
  protected readonly PHONE_LENGTH = PHONE_LENGTH;
  protected readonly limitDigits = limitDigits;

  readonly pagination = new ClientPaginationState();
  readonly allItems = signal<Tutor[]>([]);
  readonly pagedItems = computed(() => {
    const start = this.pagination.page() * this.pagination.size();
    return this.allItems().slice(start, start + this.pagination.size());
  });
  readonly modalOpen = signal(false);
  readonly deleteDialogOpen = signal(false);
  readonly editId = signal<number | null>(null);
  readonly itemToDelete = signal<Tutor | null>(null);
  form: Tutor = this.empty();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.listar().subscribe({
      next: (d) => this.syncItems(d),
      error: (e) => this.toast.showError(e),
    });
  }

  private syncItems(data: Tutor[]): void {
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

  openEdit(item: Tutor): void {
    this.form = {
      ...item,
      dni: limitDigits(item.dni, DNI_LENGTH),
      telefono: limitDigits(item.telefono, PHONE_LENGTH),
    };
    this.editId.set(item.id ?? null);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  save(): void {
    this.form.dni = limitDigits(this.form.dni, DNI_LENGTH);
    this.form.telefono = limitDigits(this.form.telefono, PHONE_LENGTH);
    const err = this.validateForm();
    if (err) {
      this.toast.show('danger', err.title, err.message, 5000);
      return;
    }
    const id = this.editId();
    (id ? this.api.actualizar(id, this.form) : this.api.crear(this.form)).subscribe({
      next: (saved) => {
        this.toast.show('success', id ? 'Tutor actualizado' : 'Tutor registrado', id ? 'Los datos se guardaron correctamente.' : 'El tutor se registró correctamente.');
        this.closeModal();
        const next = sortByCodigo(upsertById(this.allItems(), saved, id));
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  openDeleteDialog(item: Tutor): void {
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
        this.toast.show('success', 'Tutor eliminado', 'El registro se eliminó correctamente.');
        this.closeDeleteDialog();
        const next = removeById(this.allItems(), item.id!);
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  deleteMessage(item: Tutor): string {
    return `¿Eliminar al tutor ${item.nombres} ${item.apellidos}?`;
  }

  private validateForm(): { title: string; message: string } | null {
    const f = this.form;
    if (!f.nombres.trim() || !f.apellidos.trim()) {
      return { title: 'Datos incompletos', message: 'Complete nombres y apellidos.' };
    }
    const dniError = validateDni(f.dni);
    if (dniError) {
      return { title: 'DNI inválido', message: dniError };
    }
    const phoneError = validatePhone(f.telefono);
    if (phoneError) {
      return { title: 'Teléfono inválido', message: phoneError };
    }
    if (hasDuplicateDni(this.allItems(), f.dni, this.editId())) {
      return { title: 'DNI duplicado', message: 'Ya existe un tutor registrado con ese DNI.' };
    }
    return null;
  }

  private empty(): Tutor {
    return { nombres: '', apellidos: '', dni: '', telefono: '', direccion: '', email: '', parentesco: '' };
  }
}
