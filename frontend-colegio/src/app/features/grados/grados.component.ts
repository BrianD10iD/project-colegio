import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientPaginationState } from '../../core/utils/client-pagination.state';
import { hasDuplicateGrado } from '../../core/utils/form-validation';
import { removeById, sortGrados, upsertById } from '../../core/utils/list-state.util';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { FormModalComponent } from '../../shared/components/form-modal/form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PaginatorComponent } from '../../shared/components/paginator/paginator.component';
import { GradoApiService } from '../../core/services/api.service';
import { Grado } from '../../core/models/colegio.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-grados',
  standalone: true,
  imports: [FormsModule, PageShellComponent, FormModalComponent, ConfirmDialogComponent, PaginatorComponent],
  templateUrl: './grados.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GradosComponent implements OnInit {
  private readonly api = inject(GradoApiService);
  private readonly toast = inject(ToastService);

  readonly pagination = new ClientPaginationState();
  readonly allItems = signal<Grado[]>([]);
  readonly pagedItems = computed(() => {
    const start = this.pagination.page() * this.pagination.size();
    return this.allItems().slice(start, start + this.pagination.size());
  });
  readonly modalOpen = signal(false);
  readonly deleteDialogOpen = signal(false);
  readonly editId = signal<number | null>(null);
  readonly itemToDelete = signal<Grado | null>(null);
  form: Grado = { nombre: '', seccion: '' };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.listar().subscribe({
      next: (d) => this.syncItems(d),
      error: (e) => this.toast.showError(e),
    });
  }

  private syncItems(data: Grado[]): void {
    const sorted = sortGrados(data);
    this.allItems.set(sorted);
    this.pagination.updateTotal(sorted.length);
  }

  onPageChange(page: number): void {
    this.pagination.setPage(page);
  }

  openNew(): void {
    this.form = { nombre: '', seccion: '' };
    this.editId.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Grado): void {
    this.form = { ...item };
    this.editId.set(item.id ?? null);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  save(): void {
    const err = this.validateForm();
    if (err) {
      this.toast.show('danger', err.title, err.message, 5000);
      return;
    }
    const id = this.editId();
    (id ? this.api.actualizar(id, this.form) : this.api.crear(this.form)).subscribe({
      next: (saved) => {
        this.toast.show('success', id ? 'Grado actualizado' : 'Grado registrado', id ? 'Los datos se guardaron correctamente.' : 'El grado se registró correctamente.');
        this.closeModal();
        const next = sortGrados(upsertById(this.allItems(), saved, id));
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  openDeleteDialog(item: Grado): void {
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
        this.toast.show('success', 'Grado eliminado', 'El registro se eliminó correctamente.');
        this.closeDeleteDialog();
        const next = removeById(this.allItems(), item.id!);
        this.allItems.set(next);
        this.pagination.updateTotal(next.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  deleteMessage(item: Grado): string {
    return `¿Eliminar el grado ${item.nombre} - ${item.seccion}?`;
  }

  private validateForm(): { title: string; message: string } | null {
    if (!this.form.nombre.trim() || !this.form.seccion.trim()) {
      return { title: 'Datos incompletos', message: 'Complete nombre y sección del grado.' };
    }
    if (hasDuplicateGrado(this.allItems(), this.form.nombre, this.form.seccion, this.editId())) {
      return { title: 'Grado duplicado', message: 'Ya existe un grado con ese nombre y sección.' };
    }
    return null;
  }
}
