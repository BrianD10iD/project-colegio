import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { SidebarService } from '../../core/services/sidebar.service';
import { resolveLayoutPageHeader } from './layout-page-header.model';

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
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly sidebar = inject(SidebarService);
  private readonly router = inject(Router);
  private readonly profileRef = viewChild<ElementRef<HTMLElement>>('profileMenuHost');

  readonly profileOpen = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  readonly pageHeader = computed(() => resolveLayoutPageHeader(this.currentUrl()));

  readonly userDisplayName = computed(() => {
    const user = this.auth.currentUser();
    const name = user?.username ?? 'Usuario';
    return name.charAt(0).toUpperCase() + name.slice(1);
  });

  readonly userRoleLabel = computed(() => roleLabel(this.auth.currentUser()?.role ?? 'AUXILIAR'));

  onToggleSidebar(): void {
    this.sidebar.toggle();
  }

  onToggleProfile(event: MouseEvent): void {
    event.stopPropagation();
    this.profileOpen.update((value) => !value);
  }

  logout(): void {
    this.profileOpen.set(false);
    this.auth.logout();
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.profileOpen()) {
      return;
    }

    const host = this.profileRef()?.nativeElement;
    const target = event.target as Node;
    if (host && !host.contains(target)) {
      this.profileOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.profileOpen.set(false);
  }
}
