import type { Debtor, Payment } from './types';

export const mockDebtors: Debtor[] = [
  { id: '1', name: 'John Doe', email: 'john.d@example.com', phone: '123-456-7890', area: 'Downtown' },
  { id: '2', name: 'Jane Smith', email: 'jane.s@example.com', phone: '234-567-8901', area: 'Uptown' },
  { id: '3', name: 'Peter Jones', email: 'peter.j@example.com', phone: '345-678-9012', area: 'Midtown' },
  { id: '4', name: 'Mary Johnson', email: 'mary.j@example.com', phone: '456-789-0123', area: 'Suburbia' },
  { id: '5', name: 'Chris Lee', email: 'chris.l@example.com', phone: '567-890-1234', area: 'Downtown' },
];

export const mockPayments: Payment[] = [
  { id: 'p1', debtorId: '1', debtorName: 'John Doe', area: 'Downtown', amount: 150.0, date: new Date('2023-10-15'), method: 'Cash' },
  { id: 'p2', debtorId: '2', debtorName: 'Jane Smith', area: 'Uptown', amount: 200.5, date: new Date('2023-10-16'), method: 'Bank Transfer' },
  { id: 'p3', debtorId: '3', debtorName: 'Peter Jones', area: 'Midtown', amount: 75.25, date: new Date('2023-10-18'), method: 'Card' },
  { id: 'p4', debtorId: '1', debtorName: 'John Doe', area: 'Downtown', amount: 50.0, date: new Date('2023-11-01'), method: 'Cash' },
  { id: 'p5', debtorId: '4', debtorName: 'Mary Johnson', area: 'Suburbia', amount: 300.0, date: new Date('2023-11-05'), method: 'Bank Transfer' },
  { id: 'p6', debtorId: '5', debtorName: 'Chris Lee', area: 'Downtown', amount: 120.0, date: new Date('2023-11-10'), method: 'Card' },
  { id: 'p7', debtorId: '2', debtorName: 'Jane Smith', area: 'Uptown', amount: 100.0, date: new Date('2023-11-12'), method: 'Cash' },
  { id: 'p8', debtorId: '3', debtorName: 'Peter Jones', area: 'Midtown', amount: 150.0, date: new Date('2024-03-20'), method: 'Bank Transfer' },
  { id: 'p9', debtorId: '4', debtorName: 'Mary Johnson', area: 'Suburbia', amount: 250.75, date: new Date('2024-04-01'), method: 'Card' },
  { id: 'p10', debtorId: '5', debtorName: 'Chris Lee', area: 'Downtown', amount: 80.0, date: new Date('2024-04-05'), method: 'Cash' },
];
