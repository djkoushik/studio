export type Debtor = {
  id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
};

export type Payment = {
  id: string;
  debtorId: string;
  debtorName: string; // denormalized for easy display
  area: string; // denormalized for easy display
  amount: number;
  date: Date;
  method: 'Cash' | 'Bank Transfer' | 'Card';
};
