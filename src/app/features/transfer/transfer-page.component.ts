import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BankStoreService } from '../../core/store/bank-store.service';
import { TransferService } from '../../core/services/transfer.service';

@Component({
  selector: 'app-transfer-page',
  standalone: true,
  imports: [
    AsyncPipe,
    CurrencyPipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './transfer-page.component.html',
  styleUrl: './transfer-page.component.scss'
})
export class TransferPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(BankStoreService);
  private readonly transfer = inject(TransferService);
  private latestBalance = 0;
  loading = false;
  errorMessage = '';
  successMessage = '';

  readonly vm$ = this.store.balance$.pipe(
    map((balance) => ({ balance }))
  );

  readonly form = this.fb.group({
    destination: ['', [Validators.required, Validators.minLength(3)]],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    description: ['', [Validators.required, Validators.minLength(3)]]
  });

  constructor(private readonly destroyRef: DestroyRef) {
    this.store.balance$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((balance) => {
        this.latestBalance = balance;
        this.form.get('amount')?.updateValueAndValidity({ emitEvent: false });
      });

    this.form.get('amount')?.addValidators(() => {
      const amount = this.form.get('amount')?.value ?? 0;
      if (amount && amount > this.latestBalance) {
        return { insufficient: true };
      }
      return null;
    });
  }

  submit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { destination, amount, description } = this.form.getRawValue();

    this.loading = true;
    this.transfer
      .executeTransfer({
        destination: destination as string,
        amount: amount as number,
        description: description as string
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.successMessage = 'Transferencia realizada com sucesso.';
          this.form.reset();
          this.loading = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.loading = false;
        }
      });
  }
}
