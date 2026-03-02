import { Injectable } from '@angular/core';
import { LoanResult } from '../../models/loan.model';

@Injectable({ providedIn: 'root' })
export class CreditCalculatorService {
  calculate(amount: number, installments: number, ratePercent: number): LoanResult {
    if (amount <= 0 || installments <= 0) {
      return { installmentValue: 0, totalValue: 0 };
    }

    const rate = ratePercent / 100;

    if (rate === 0) {
      const installmentValue = amount / installments;
      return { installmentValue, totalValue: amount };
    }

    const factor = Math.pow(1 + rate, installments);
    const installmentValue = (amount * rate * factor) / (factor - 1);
    const totalValue = installmentValue * installments;

    return { installmentValue, totalValue };
  }
}
