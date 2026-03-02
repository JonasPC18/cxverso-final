import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { BankApiService } from '../services/bank-api.service';
import { Profile } from '../../models/profile.model';
import { Transaction } from '../../models/transaction.model';
import { Account } from '../../models/account.model';

@Injectable({ providedIn: 'root' })
export class BankStoreService {
  private readonly profileSubject = new BehaviorSubject<Profile | null>(null);
  private readonly transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  private readonly accountsSubject = new BehaviorSubject<Account[]>([]);
  private initialized = false;

  readonly profile$ = this.profileSubject.asObservable();
  readonly transactions$ = this.transactionsSubject.asObservable();
  readonly accounts$ = this.accountsSubject.asObservable();

  readonly balance$ = this.profile$.pipe(
    map((profile) => profile?.balance ?? 0)
  );

  constructor(private readonly api: BankApiService) {}

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    forkJoin({
      profile: this.api.getProfile(),
      accounts: this.api.getAccounts(),
      transactions: this.api.getTransactions()
    })
      .pipe(
        tap(({ profile, accounts, transactions }) => {
          this.profileSubject.next(profile);
          this.accountsSubject.next(accounts);
          this.transactionsSubject.next(transactions);
        })
      )
      .subscribe();
  }

  updateProfile(profile: Profile): void {
    this.profileSubject.next(profile);
  }

  updateBalance(balance: number): void {
    const current = this.profileSubject.value;
    if (!current) return;
    this.profileSubject.next({ ...current, balance });
  }

  setTransactions(transactions: Transaction[]): void {
    this.transactionsSubject.next(transactions);
  }

  addTransaction(transaction: Transaction): void {
    const current = this.transactionsSubject.value;
    this.transactionsSubject.next([transaction, ...current]);
  }
}
