import { signal } from '@angular/core';

export class ClientPaginationState {
  readonly page = signal(0);
  readonly size = signal(10);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly first = signal(true);
  readonly last = signal(true);

  updateTotal(count: number): void {
    const size = this.size();
    const totalPages = count === 0 ? 0 : Math.ceil(count / size);
    let page = this.page();

    if (totalPages === 0) {
      page = 0;
    } else if (page >= totalPages) {
      page = totalPages - 1;
    }

    this.page.set(page);
    this.totalElements.set(count);
    this.totalPages.set(totalPages);
    this.first.set(page === 0);
    this.last.set(totalPages === 0 || page >= totalPages - 1);
  }

  setPage(page: number): void {
    const totalPages = this.totalPages();
    const safePage = totalPages === 0 ? 0 : Math.min(Math.max(page, 0), totalPages - 1);
    this.page.set(safePage);
    this.first.set(safePage === 0);
    this.last.set(totalPages === 0 || safePage >= totalPages - 1);
  }

  resetPage(): void {
    this.setPage(0);
  }
}
