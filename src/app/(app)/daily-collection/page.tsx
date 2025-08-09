
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { mockDebtors, mockPayments } from '@/lib/data';
import type { Debtor, Payment } from '@/lib/types';
import { subDays, isSameDay, format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';

type DailyCollectionState = {
  [debtorId: string]: string; // Use string to handle input values
};

export default function DailyCollectionPage() {
  const [areaFilter, setAreaFilter] = React.useState('all');
  const [namePhoneFilter, setNamePhoneFilter] = React.useState('');
  const [dailyCollections, setDailyCollections] = React.useState<DailyCollectionState>({});
  const { toast } = useToast();

  const areas = React.useMemo(() => [...new Set(mockDebtors.map(d => d.area))], []);
  
  const lastThreeDays = React.useMemo(() => {
      const today = new Date();
      return [subDays(today, 1), subDays(today, 2), subDays(today, 3)];
  }, []);

  const handleCollectionChange = (debtorId: string, amount: string) => {
    // Allow only numbers and a single decimal point
    if (/^\d*\.?\d*$/.test(amount)) {
      setDailyCollections(prev => ({ ...prev, [debtorId]: amount }));
    }
  };

  const handleSaveCollections = () => {
    const newPayments: Payment[] = Object.entries(dailyCollections)
      .map(([debtorId, amountStr]) => {
        const amount = parseFloat(amountStr);
        if (!amount || amount <= 0) return null;

        const debtor = mockDebtors.find(d => d.id === debtorId);
        if (!debtor) return null;

        return {
          id: `p${mockPayments.length + 1 + Math.random()}`,
          debtorId,
          debtorName: debtor.name,
          area: debtor.area,
          amount,
          date: new Date(),
          method: 'Cash', // Defaulting to cash for daily collection
        };
      })
      .filter((p): p is Payment => p !== null);

    if (newPayments.length === 0) {
      toast({ title: 'No collections to save', description: 'Please enter amounts for at least one debtor.', variant: 'destructive' });
      return;
    }

    // In a real app, this would be an API call.
    mockPayments.push(...newPayments);
    
    toast({ title: 'Collections Saved', description: `${newPayments.length} payment(s) have been recorded.` });
    setDailyCollections({}); // Reset inputs
  };
  
  const filteredDebtors = React.useMemo(() => {
    return mockDebtors.filter(d => {
        const byArea = areaFilter === 'all' || d.area === areaFilter;
        const byNamePhone = d.name.toLowerCase().includes(namePhoneFilter.toLowerCase()) || 
                            d.phone.includes(namePhoneFilter);
        return byArea && byNamePhone;
    });
  }, [areaFilter, namePhoneFilter]);

  const debtorData = React.useMemo(() => {
    return filteredDebtors.map(debtor => {
      const payments = mockPayments.filter(p => p.debtorId === debtor.id);
      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const balance = debtor.loanAmount - totalPaid;
      const loanDays = differenceInDays(new Date(), debtor.startDate);
      
      const previousPayments = lastThreeDays.map(day => ({
          date: day,
          amount: payments
            .filter(p => isSameDay(p.date, day))
            .reduce((sum, p) => sum + p.amount, 0),
      }));

      return {
        ...debtor,
        balance,
        loanDays,
        previousPayments,
      };
    });
  }, [filteredDebtors, lastThreeDays]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Daily Collections</h1>
         <Button onClick={handleSaveCollections}>Save Collections</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Debtors</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-1/4">
                  <Label htmlFor="area-filter">Area</Label>
                  <Select value={areaFilter} onValueChange={setAreaFilter}>
                    <SelectTrigger id="area-filter"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Areas</SelectItem>
                      {areas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    </SelectContent>
                  </Select>
              </div>
              <div className="w-full sm:w-1/2">
                <Label htmlFor="name-phone-filter">Filter by Name or Phone</Label>
                <Input
                  id="name-phone-filter"
                  placeholder="Search by name or phone..."
                  value={namePhoneFilter}
                  onChange={(e) => setNamePhoneFilter(e.target.value)}
                />
              </div>
           </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Debtor List</CardTitle>
          <CardDescription>Record the amounts collected from each debtor for today.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="overflow-x-auto">
             <Table className="min-w-max">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Loan Days</TableHead>
                  <TableHead className="text-right">Loan Amount</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  {lastThreeDays.map(day => (
                      <TableHead key={day.toISOString()} className="text-right">{format(day, 'MMM d')}</TableHead>
                  ))}
                  <TableHead className="w-[150px] text-right">Today's Collection</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {debtorData.length > 0 ? (
                  debtorData.map((debtor) => (
                    <TableRow key={debtor.id} className={cn(
                      {'bg-red-100 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/30': debtor.loanDays >= 100}
                    )}>
                      <TableCell className="font-medium">{debtor.name}</TableCell>
                      <TableCell>{debtor.phone}</TableCell>
                      <TableCell>{debtor.area}</TableCell>
                      <TableCell>{format(debtor.startDate, 'PP')}</TableCell>
                      <TableCell>{debtor.loanDays}</TableCell>
                      <TableCell className="text-right">₹{debtor.loanAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-right">₹{debtor.balance.toFixed(2)}</TableCell>
                       {debtor.previousPayments.map(p => (
                         <TableCell key={p.date.toISOString()} className="text-right">₹{p.amount.toFixed(2)}</TableCell>
                      ))}
                      <TableCell className="text-right">
                         <Input
                            type="text"
                            placeholder="0.00"
                            className="text-right"
                            value={dailyCollections[debtor.id] || ''}
                            onChange={(e) => handleCollectionChange(debtor.id, e.target.value)}
                          />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center h-24">
                      No debtors found for the selected filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
