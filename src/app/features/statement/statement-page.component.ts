import { Component, inject } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { BankStoreService } from '../../core/store/bank-store.service';
import { TransactionsTableComponent } from '../../shared/components/transactions-table.component';

type StatementFilter = 'all' | 'credit' | 'debit';

@Component({
  selector: 'app-statement-page',
  standalone: true,
  imports: [AsyncPipe, NgClass, TransactionsTableComponent],
  templateUrl: './statement-page.component.html',
  styleUrl: './statement-page.component.scss'
})
export class StatementPageComponent {
  private readonly store = inject(BankStoreService);
  private readonly filterSubject = new BehaviorSubject<StatementFilter>('all');
  readonly filter$ = this.filterSubject.asObservable();

  readonly vm$ = combineLatest([
    this.store.transactions$,
    this.filter$
  ]).pipe(
    map(([transactions, filter]) => {
      const sorted = [...transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      const filtered = sorted.filter((item) => {
        if (filter === 'credit') return item.amount > 0;
        if (filter === 'debit') return item.amount < 0;
        return true;
      });

      return { filter, transactions: filtered };
    })
  );

  constructor() {}

  setFilter(filter: StatementFilter): void {
    this.filterSubject.next(filter);
  }
}
