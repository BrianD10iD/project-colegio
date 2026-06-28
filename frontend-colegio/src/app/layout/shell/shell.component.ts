import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarService } from '../../core/services/sidebar.service';
import { ToastService } from '../../core/services/toast.service';
import { TailgridsAlertComponent } from '../../shared/components/tailgrids-alert/tailgrids-alert.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NavbarComponent, TailgridsAlertComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'shell-host',
    '[class.sidebar-collapsed]': 'sidebar.collapsed()',
  },
})
export class ShellComponent {
  readonly sidebar = inject(SidebarService);
  protected readonly toast = inject(ToastService);

  closeSidebar(): void {
    this.sidebar.collapse();
  }
}
