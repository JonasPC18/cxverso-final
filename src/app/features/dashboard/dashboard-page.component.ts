import { Component, EventEmitter, Output, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { BankStoreService } from '../../core/store/bank-store.service';
import { SummaryCardComponent } from '../../shared/components/summary-card.component';
import { TransactionsTableComponent } from '../../shared/components/transactions-table.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [AsyncPipe, SummaryCardComponent, TransactionsTableComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent {
  private readonly store = inject(BankStoreService);
  @Output() viewAll = new EventEmitter<void>();
  readonly vm$ = combineLatest([
    this.store.profile$,
    this.store.transactions$
  ]).pipe(
    map(([profile, transactions]) => {
      const now = new Date();
      const month = now.getMonth();
      const year = now.getFullYear();

      const monthly = transactions.filter((item) => {
        const date = new Date(item.date);
        return date.getMonth() === month && date.getFullYear() === year;
      });

      const receipts = monthly
        .filter((item) => item.amount > 0)
        .reduce((sum, item) => sum + item.amount, 0);

      const expenses = monthly
        .filter((item) => item.amount < 0)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

      const latest = [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);

      return {
        name: profile?.name ?? 'Cliente',
        balance: profile?.balance ?? 0,
        receipts,
        expenses,
        latest
      };
    })
  );

  constructor() {}
}
