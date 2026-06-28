import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-paginator',
  standalone: true,
  templateUrl: './paginator.component.html',
  styleUrl: './paginator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorComponent {
  readonly page = input(0);
  readonly size = input(10);
  readonly totalElements = input(0);
  readonly totalPages = input(0);
  readonly first = input(true);
  readonly last = input(true);
  readonly pageSizeOptions = input<number[]>([10]);

  readonly showSizeSelector = computed(() => this.pageSizeOptions().length > 1);

  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();

  readonly rangeLabel = computed(() => {
    const total = this.totalElements();
    if (total === 0) {
      return '0 registros';
    }
    const from = this.page() * this.size() + 1;
    const to = Math.min(from + this.size() - 1, total);
    return `${from}-${to} de ${total}`;
  });

  readonly currentPageLabel = computed(() => `${this.page() + 1} / ${Math.max(this.totalPages(), 1)}`);

  goPrevious(): void {
    if (this.first()) {
      return;
    }
    this.pageChange.emit(this.page() - 1);
  }

  goNext(): void {
    if (this.last()) {
      return;
    }
    this.pageChange.emit(this.page() + 1);
  }

  onSizeChange(raw: string): void {
    const nextSize = Number(raw);
    if (!Number.isFinite(nextSize) || nextSize <= 0 || nextSize === this.size()) {
      return;
    }
    this.sizeChange.emit(nextSize);
  }
}
