import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientPaginationState } from '../../core/utils/client-pagination.state';
import { hasDuplicateUsername } from '../../core/utils/form-validation';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { FormModalComponent } from '../../shared/components/form-modal/form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PaginatorComponent } from '../../shared/components/paginator/paginator.component';
import { RolApiService, UsuarioApiService } from '../../core/services/api.service';
import { Rol, Usuario, UsuarioRequest, UsuarioUpdateRequest } from '../../core/models/colegio.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule, PageShellComponent, FormModalComponent, ConfirmDialogComponent, PaginatorComponent],
  templateUrl: './usuarios.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuariosComponent implements OnInit {
  private readonly api = inject(UsuarioApiService);
  private readonly rolApi = inject(RolApiService);
  private readonly toast = inject(ToastService);

  readonly pagination = new ClientPaginationState();
  readonly allItems = signal<Usuario[]>([]);
  readonly pagedItems = computed(() => {
    const start = this.pagination.page() * this.pagination.size();
    return this.allItems().slice(start, start + this.pagination.size());
  });
  readonly roles = signal<Rol[]>([]);
  readonly modalOpen = signal(false);
  readonly deleteDialogOpen = signal(false);
  readonly editId = signal<number | null>(null);
  readonly itemToDelete = signal<Usuario | null>(null);
  form: UsuarioRequest = this.empty();

  ngOnInit(): void {
    this.load();
    this.rolApi.listar().subscribe({ next: (d) => this.roles.set(d) });
  }

  load(): void {
    this.api.listar().subscribe({
      next: (d) => {
        this.allItems.set(d);
        this.pagination.updateTotal(d.length);
      },
      error: (e) => this.toast.showError(e),
    });
  }

  onPageChange(page: number): void {
    this.pagination.setPage(page);
  }

  openNew(): void {
    this.form = this.empty();
    this.editId.set(null);
    this.modalOpen.set(true);
  }

  openEdit(item: Usuario): void {
    this.form = {
      nombres: item.nombres,
      apellidos: item.apellidos,
      username: item.username,
      password: '',
      rolId: item.rol.id,
    };
    this.editId.set(item.id);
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
    const req = id ? this.api.actualizar(id, this.toUpdatePayload()) : this.api.crear(this.form);
    req.subscribe({
      next: () => {
        this.toast.show('success', id ? 'Usuario actualizado' : 'Usuario registrado', id ? 'Los datos se guardaron correctamente.' : 'El usuario se registró correctamente.');
        this.closeModal();
        this.load();
      },
      error: (e) => this.toast.showError(e),
    });
  }

  openDeleteDialog(item: Usuario): void {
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
        this.toast.show('success', 'Usuario eliminado', 'El registro se eliminó correctamente.');
        this.closeDeleteDialog();
        this.load();
      },
      error: (e) => this.toast.showError(e),
    });
  }

  deleteMessage(item: Usuario): string {
    return `¿Eliminar al usuario ${item.username}?`;
  }

  private validateForm(): { title: string; message: string } | null {
    const f = this.form;
    if (!f.nombres.trim() || !f.apellidos.trim() || !f.username.trim()) {
      return { title: 'Datos incompletos', message: 'Complete nombres, apellidos y nombre de usuario.' };
    }
    if (!f.rolId) {
      return { title: 'Datos incompletos', message: 'Seleccione un rol.' };
    }
    if (!this.editId() && !f.password.trim()) {
      return { title: 'Datos incompletos', message: 'La contraseña es obligatoria al crear un usuario.' };
    }
    if (hasDuplicateUsername(this.allItems(), f.username, this.editId())) {
      return { title: 'Usuario duplicado', message: 'Ya existe un usuario con ese nombre de acceso.' };
    }
    return null;
  }

  private empty(): UsuarioRequest {
    return { nombres: '', apellidos: '', username: '', password: '', rolId: 0 };
  }

  private toUpdatePayload(): UsuarioUpdateRequest {
    const payload: UsuarioUpdateRequest = {
      nombres: this.form.nombres,
      apellidos: this.form.apellidos,
      username: this.form.username,
      rolId: this.form.rolId,
    };
    if (this.form.password) {
      payload.password = this.form.password;
    }
    return payload;
  }
}
