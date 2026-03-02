import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'transactionClass',
  standalone: true
})
export class TransactionClassPipe implements PipeTransform {
  transform(amount: number): string {
    return amount >= 0 ? 'is-credit' : 'is-debit';
  }
}
