export interface LoanConfig {
  id: number;
  defaultRate: number;
  installments: number[];
}

export interface LoanResult {
  installmentValue: number;
  totalValue: number;
}
