
'use client';

import * as React from 'react';
import { PlusCircle, FileUp, FileDown, Filter, Calendar as CalendarIcon, TrendingUp, Users, DollarSign, BarChart } from 'lucide-react';
import type { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';


import { cn } from '@/lib/utils';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DateRangePicker } from '@/components/date-range-picker';
import { mockDebtors, mockPayments } from '@/lib/data';
import type { Payment } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';


const paymentSchema = z.object({
  debtorId: z.string().min(1, "Please select a debtor."),
  amount: z.coerce.number().min(0.01, "Amount must be positive."),
  date: z.date({ required_error: "A date is required." }),
  method: z.enum(["Cash", "Bank Transfer", "Card"]),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function DashboardPage() {
  const [payments, setPayments] = React.useState<Payment[]>(mockPayments);
  const [open, setOpen] = React.useState(false);
  const { toast } = useToast();

  // Filtering state
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>();
  const [debtorFilter, setDebtorFilter] = React.useState<string>('all');
  const [areaFilter, setAreaFilter] = React.useState<string>('all');
  const [valueFilter, setValueFilter] = React.useState<string>('');

  const areas = React.useMemo(() => [...new Set(mockPayments.map(p => p.area))], []);
  
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      debtorId: "",
      amount: 0,
      method: "Cash",
    },
  });
  
   const summaryStats = React.useMemo(() => {
    const totalLoaned = mockDebtors.reduce((acc, d) => acc + d.debtAmount, 0);
    const totalCollected = mockPayments.reduce((acc, p) => acc + p.amount, 0);
    const totalBalance = totalLoaned - totalCollected;
    const totalDebtors = mockDebtors.length;
    return { totalLoaned, totalCollected, totalBalance, totalDebtors };
  }, []);

  const areaWiseLoanData = React.useMemo(() => {
    const data: { [key: string]: number } = {};
    mockDebtors.forEach(d => {
      if (!data[d.area]) data[d.area] = 0;
      data[d.area] += d.debtAmount;
    });
    return Object.entries(data).map(([area, totalLoan]) => ({ area, "Loan Amount": totalLoan }));
  }, []);
  
  const monthlyLoanData = React.useMemo(() => {
    const data: { [key: string]: number } = {};
    mockDebtors.forEach(d => {
      const monthYear = format(d.startDate, 'MMM yyyy');
      if (!data[monthYear]) data[monthYear] = 0;
      data[monthYear] += d.debtAmount;
    });
     // To ensure chronological order, sort keys before mapping
    const sortedMonths = Object.keys(data).sort((a,b) => new Date(a).getTime() - new Date(b).getTime());
    return sortedMonths.map(monthYear => ({ month: monthYear, "Loan Amount": data[monthYear] }));
  }, []);

  const onSubmit = (values: PaymentFormValues) => {
    const debtor = mockDebtors.find(d => d.id === values.debtorId);
    if (!debtor) return;
    
    const newPayment: Payment = {
      id: `p${payments.length + 1}`,
      debtorId: values.debtorId,
      debtorName: debtor.name,
      area: debtor.area,
      amount: values.amount,
      date: values.date,
      method: values.method,
    };
    setPayments([newPayment, ...payments]);
    toast({ title: "Success", description: "Payment recorded successfully." });
    setOpen(false);
    form.reset();
  };

  const filteredPayments = React.useMemo(() => {
    return payments.filter(p => {
      const byDate = !dateRange || (p.date >= (dateRange.from || new Date(0)) && p.date <= (dateRange.to || new Date()));
      const byDebtor = debtorFilter === 'all' || p.debtorId === debtorFilter;
      const byArea = areaFilter === 'all' || p.area === areaFilter;
      const byValue = !valueFilter || p.amount >= parseFloat(valueFilter);
      return byDate && byDebtor && byArea && byValue;
    });
  }, [payments, dateRange, debtorFilter, areaFilter, valueFilter]);
  
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Collections Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline"><FileUp className="mr-2 h-4 w-4" /> Import</Button>
          <Button variant="outline"><FileDown className="mr-2 h-4 w-4" /> Export</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><PlusCircle className="mr-2 h-4 w-4" /> Record Payment</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Record a New Payment</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="debtorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Debtor</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a debtor" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {mockDebtors.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="amount" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                   <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    format(field.value, "PPP")
                                  ) : (
                                    <span>Pick a date</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                  date > new Date() || date < new Date("1900-01-01")
                                }
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  <FormField control={form.control} name="method" render={({ field }) => (
                     <FormItem>
                        <FormLabel>Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Cash">Cash</SelectItem>
                            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                            <SelectItem value="Card">Card</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                  )} />
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="secondary">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">Save Payment</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Loaned</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{summaryStats.totalLoaned.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total amount given as loans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{summaryStats.totalCollected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total amount collected from debtors</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{summaryStats.totalBalance.toLocaleString()}</div>
             <p className="text-xs text-muted-foreground">Remaining amount to be collected</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Debtors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.totalDebtors}</div>
            <p className="text-xs text-muted-foreground">Total number of active debtors</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Area-wise Loan Amount</CardTitle>
              <CardDescription>Total loan amount distributed across different areas.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={areaWiseLoanData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="area" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="Loan Amount" fill="hsl(var(--primary))" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Month-on-Month Loan Amount</CardTitle>
              <CardDescription>Total loan amount disbursed each month.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={monthlyLoanData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="Loan Amount" fill="hsl(var(--primary))" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
      </div>


      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5" /> Filters</CardTitle>
          <CardDescription>Refine the list of payments with the filters below.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label>Date Range</Label>
            <DateRangePicker onSelect={setDateRange} />
          </div>
          <div>
            <Label>Debtor</Label>
            <Select value={debtorFilter} onValueChange={setDebtorFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Debtors</SelectItem>
                {mockDebtors.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Area</Label>
            <Select value={areaFilter} onValueChange={setAreaFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Areas</SelectItem>
                {areas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Min. Amount</Label>
            <Input type="number" placeholder="e.g., 100" value={valueFilter} onChange={e => setValueFilter(e.target.value)} />
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Collections</CardTitle>
          <CardDescription>A list of all recorded payments.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Debtor</TableHead>
                <TableHead>Area</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Method</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.debtorName}</TableCell>
                    <TableCell>{p.area}</TableCell>
                    <TableCell className="text-right">₹{p.amount.toFixed(2)}</TableCell>
                    <TableCell>{format(p.date, 'PP')}</TableCell>
                    <TableCell>{p.method}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">No payments found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
