import { Injectable } from '@angular/core';
import { Observable, throwError, forkJoin } from 'rxjs';
import { switchMap, take, map, tap } from 'rxjs/operators';
import { BankApiService } from './bank-api.service';
import { BankStoreService } from '../store/bank-store.service';
import { Transaction } from '../../models/transaction.model';

export interface TransferRequest {
  destination: string;
  amount: number;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class TransferService {
  constructor(
    private readonly api: BankApiService,
    private readonly store: BankStoreService
  ) {}

  executeTransfer(request: TransferRequest): Observable<Transaction> {
    if (!request.destination || request.destination.trim().length < 3) {
      return throwError(() => new Error('Conta destino invalida.'));
    }

    if (request.amount <= 0) {
      return throwError(() => new Error('Valor deve ser maior que zero.'));
    }

    return this.store.profile$.pipe(
      take(1),
      switchMap((profile) => {
        if (!profile) {
          return throwError(() => new Error('Perfil nao carregado.'));
        }

        if (profile.balance < request.amount) {
          return throwError(() => new Error('Saldo insuficiente.'));
        }

        const transaction: Transaction = {
          date: new Date().toISOString(),
          description: `${request.description} (Para: ${request.destination.trim()})`,
          amount: -Math.abs(request.amount)
        };

        const newBalance = profile.balance - request.amount;

        return forkJoin({
          created: this.api.postTransaction(transaction),
          updated: this.api.patchProfile({ balance: newBalance })
        }).pipe(
          tap(({ created, updated }) => {
            this.store.addTransaction(created);
            this.store.updateProfile(updated);
          }),
          map(({ created }) => created)
        );
      })
    );
  }
}
