import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Account } from '../../models/account.model';
import { Profile } from '../../models/profile.model';
import { Transaction } from '../../models/transaction.model';
import { LoanConfig } from '../../models/loan.model';

@Injectable({ providedIn: 'root' })
export class BankApiService {
  private readonly baseUrl = 'http://localhost:3000';

  constructor(private readonly http: HttpClient) {}

  getProfile(): Observable<Profile> {
    return this.http.get<Profile>(`${this.baseUrl}/profile`);
  }

  patchProfile(payload: Partial<Profile>): Observable<Profile> {
    return this.http.patch<Profile>(`${this.baseUrl}/profile`, payload);
  }

  getAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.baseUrl}/accounts`);
  }

  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.baseUrl}/transactions`);
  }

  postTransaction(payload: Transaction): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.baseUrl}/transactions`, payload);
  }

  getLoanConfig(): Observable<LoanConfig> {
    return this.http.get<LoanConfig>(`${this.baseUrl}/loan-config/1`);
  }
}
