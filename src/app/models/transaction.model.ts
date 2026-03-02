export interface Transaction {
  id?: number;
  date: string;
  description: string;
  amount: number;
  accountId?: number;
}
