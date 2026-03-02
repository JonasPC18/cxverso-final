import { Component, Input } from '@angular/core';
import { CurrencyPipe, DatePipe, NgFor, NgIf, NgClass } from '@angular/common';
import { Transaction } from '../../models/transaction.model';
import { TransactionClassPipe } from '../pipes/transaction-class.pipe';

@Component({
  selector: 'app-transactions-table',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, CurrencyPipe, TransactionClassPipe],
  templateUrl: './transactions-table.component.html',
  styleUrl: './transactions-table.component.scss'
})
export class TransactionsTableComponent {
  @Input({ required: true }) transactions: Transaction[] = [];
}
