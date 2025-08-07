import type { Debtor, Payment } from './types';

export const mockDebtors: Debtor[] = [
  { id: '1', name: 'John Doe', email: 'john.d@example.com', phone: '123-456-7890', area: 'Downtown', gender: 'Male', debtAmount: 1000, dailyPay: 20, startDate: new Date('2024-01-01'), endDate: new Date('2024-06-01'), guarantorName: 'Gary Doe', guarantorPhone: '111-222-3333' },
  { id: '2', name: 'Jane Smith', email: 'jane.s@example.com', phone: '234-567-8901', area: 'Uptown', gender: 'Female', debtAmount: 1500, dailyPay: 30, startDate: new Date('2024-02-15'), endDate: new Date('2024-08-15'), guarantorName: 'Sue Smith', guarantorPhone: '444-555-6666' },
  { id: '3', name: 'Peter Jones', email: 'peter.j@example.com', phone: '345-678-9012', area: 'Midtown', gender: 'Male', debtAmount: 500, dailyPay: 10, startDate: new Date('2024-03-10'), endDate: new Date('2024-07-10') },
  { id: '4', name: 'Mary Johnson', email: 'mary.j@example.com', phone: '456-789-0123', area: 'Suburbia', gender: 'Female', debtAmount: 2500, dailyPay: 50, startDate: new Date('2024-04-01'), endDate: new Date('2024-10-01') },
  { id: '5', name: 'Chris Lee', email: 'chris.l@example.com', phone: '567-890-1234', area: 'Downtown', gender: 'Other', debtAmount: 800, dailyPay: 15, startDate: new Date('2024-05-20'), endDate: new Date('2024-11-20'), guarantorName: 'Casey Lee', guarantorPhone: '777-888-9999' },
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
