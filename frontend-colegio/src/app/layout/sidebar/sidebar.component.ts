import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SidebarService } from '../../core/services/sidebar.service';
import { ADMIN_NAV, AUXILIAR_NAV } from './layout-nav.model';

function roleLabel(role: string): string {
  if (role === 'ADMIN') {
    return 'Administrador';
  }
  if (role === 'AUXILIAR') {
    return 'Auxiliar';
  }
  return role;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  readonly auth = inject(AuthService);
  readonly sidebar = inject(SidebarService);

  readonly navItems = computed(() => (this.auth.isAdmin() ? ADMIN_NAV : AUXILIAR_NAV));

  readonly userDisplayName = computed(() => {
    const user = this.auth.currentUser();
    return user?.username?.toUpperCase() ?? 'USUARIO';
  });

  readonly userRole = computed(() => roleLabel(this.auth.currentUser()?.role ?? 'AUXILIAR'));

  onNavigate(): void {
    if (typeof globalThis.window !== 'undefined' && globalThis.window.innerWidth < 992) {
      this.sidebar.collapse();
    }
  }

  logout(): void {
    this.auth.logout();
  }
}
