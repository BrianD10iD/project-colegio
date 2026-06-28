import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PageShellComponent } from '../../shared/components/page-shell/page-shell.component';
import { ReporteApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

interface ReportCard {
  tipo: 'matriculas' | 'alumnos' | 'tutores' | 'grados';
  label: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [PageShellComponent],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportesComponent {
  private readonly api = inject(ReporteApiService);
  private readonly toast = inject(ToastService);

  readonly cards: ReportCard[] = [
    {
      tipo: 'matriculas',
      label: 'Matrículas',
      description: 'Descargar listado de matrículas en Excel',
      icon: 'bi-journal-check',
    },
    {
      tipo: 'alumnos',
      label: 'Alumnos',
      description: 'Descargar listado de alumnos en Excel',
      icon: 'bi-people-fill',
    },
    {
      tipo: 'tutores',
      label: 'Tutores',
      description: 'Descargar listado de tutores en Excel',
      icon: 'bi-person-hearts',
    },
    {
      tipo: 'grados',
      label: 'Grados',
      description: 'Descargar catálogo de grados en Excel',
      icon: 'bi-mortarboard-fill',
    },
  ];

  download(tipo: ReportCard['tipo']): void {
    this.api.descargar(tipo).subscribe({
      next: ({ blob, filename }) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: (e) => this.toast.showError(e),
    });
  }
}
