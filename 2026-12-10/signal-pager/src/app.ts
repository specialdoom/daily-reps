import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';

interface Product {
  id: number;
  name: string;
  category: string;
}

const CATEGORIES = ['all', 'books', 'games', 'tools'] as const;
const PAGE_SIZE = 4;

const PRODUCTS: Product[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  category: CATEGORIES[(i % 3) + 1],
}));

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Catalogue</h1>

    <div role="group" aria-label="Category">
      @for (c of categories; track c) {
        <button type="button" [attr.aria-pressed]="c === category()" (click)="category.set(c)">
          {{ c }}
        </button>
      }
    </div>

    <ul>
      @for (p of pageItems(); track p.id) {
        <li>
          <button type="button" [attr.aria-current]="p.id === selectedId()" (click)="selectedId.set(p.id)">
            {{ p.name }} ({{ p.category }})
          </button>
        </li>
      } @empty {
        <li>No items on this page.</li>
      }
    </ul>

    <nav aria-label="Pagination">
      <button type="button" (click)="page.set(page() - 1)" [disabled]="page() <= 1">Prev</button>
      <span>Page {{ page() }} of {{ pageCount() }}</span>
      <button type="button" (click)="page.set(page() + 1)" [disabled]="page() >= pageCount()">Next</button>
    </nav>

    <p>Selected: {{ selectedId() ?? 'none' }}</p>
  `,
})
export class App {
  protected readonly categories = CATEGORIES;

  protected readonly category = signal<string>('all');
  protected readonly page = signal(1);
  protected readonly selectedId = signal<number | null>(null);

  protected readonly filtered = computed(() =>
    this.category() === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === this.category()),
  );
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  protected readonly pageItems = computed(() =>
    this.filtered().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE),
  );

  constructor() {
    // TODO: these two effects are the "sync state with an effect" smell.
    effect(() => {
      this.category();
      this.page.set(1);
    });
    effect(() => {
      const ids = this.filtered().map((p) => p.id);
      if (!ids.includes(this.selectedId() ?? -1)) this.selectedId.set(null);
    });
  }
}
