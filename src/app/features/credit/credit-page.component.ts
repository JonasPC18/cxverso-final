import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { startWith, map, shareReplay, take, switchMap, catchError } from 'rxjs/operators';
import { combineLatest, forkJoin, EMPTY, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BankApiService } from '../../core/services/bank-api.service';
import { BankStoreService } from '../../core/store/bank-store.service';
import { CreditCalculatorService } from '../../core/services/credit-calculator.service';
import { Transaction } from '../../models/transaction.model';

@Component({
  selector: 'app-credit-page',
  standalone: true,
  imports: [
    AsyncPipe,
    CurrencyPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './credit-page.component.html',
  styleUrl: './credit-page.component.scss'
})
export class CreditPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(BankApiService);
  private readonly store = inject(BankStoreService);
  private readonly calculator = inject(CreditCalculatorService);
  private readonly installments = Array.from({ length: 12 }, (_, i) => i + 1);

  loading = false;
  successMessage = '';
  rate = 2.1;

  readonly form = this.fb.group({
    amount: [null as number | null, [Validators.required, Validators.min(100)]],
    installments: [1, [Validators.required, Validators.min(1), Validators.max(12)]]
  });

  readonly loanConfig$ = this.api.getLoanConfig().pipe(
    catchError(() =>
      of({
        id: 0,
        defaultRate: 2.1,
        installments: this.installments
      })
    ),
    shareReplay(1)
  );

  readonly result$ = this.form.valueChanges.pipe(
    startWith(this.form.getRawValue()),
    map((value) => {
      const amount = value.amount ?? 0;
      const installments = value.installments ?? 0;
      return this.calculator.calculate(amount, installments, this.rate);
    })
  );

  readonly vm$ = combineLatest([this.loanConfig$, this.result$]).pipe(
    map(([config, result]) => ({ config, result }))
  );

  constructor(private readonly destroyRef: DestroyRef) {
    this.loanConfig$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((config) => {
        this.rate = config.defaultRate;
      });
  }

  get installmentOptions(): number[] {
    return this.installments;
  }

  submit(): void {
    this.successMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { amount } = this.form.getRawValue();
    const amountValue = Number(amount ?? 0);
    if (!amountValue) return;

    this.loading = true;

    this.store.profile$
      .pipe(
        take(1),
        switchMap((profile) => {
          if (!profile) {
            this.loading = false;
            return EMPTY;
          }

          const transaction: Transaction = {
            date: new Date().toISOString(),
            description: 'Credito liberado',
            amount: amountValue
          };

          const newBalance = profile.balance + amountValue;

          return forkJoin({
            created: this.api.postTransaction(transaction),
            updated: this.api.patchProfile({ balance: newBalance })
          });
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ created, updated }) => {
          if (created && updated) {
            this.store.addTransaction(created);
            this.store.updateProfile(updated);
          }
          this.successMessage = 'Emprestimo solicitado com sucesso.';
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }
}
