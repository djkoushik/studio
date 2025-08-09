
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addDays, format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { mockDebtors } from '@/lib/data';
import type { Debtor } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';


const debtorSchema = z.object({
  name: z.string().min(1, "Name is required."),
  phone: z.string().min(1, "Phone is required.").regex(/^[0-9-]+$/, "Phone can only contain numbers and hyphens."),
  area: z.string().min(1, "Area is required."),
  gender: z.enum(['Male', 'Female', 'Other'], { required_error: 'Please select a gender.' }),
  loanAmount: z.coerce.number({required_error: "Loan Amount is required.", invalid_type_error: "Loan amount must be a number."}).min(0.01, "Loan amount must be a positive number."),
  dailyPay: z.coerce.number({required_error: "Daily Pay is required.", invalid_type_error: "Daily pay must be a number."}).min(0.01, "Daily pay must be a positive number."),
  startDate: z.date({ required_error: 'A start date is required.' }),
  endDate: z.date({ required_error: 'An end date is required.' }),
  guarantorName: z.string().optional(),
  guarantorPhone: z.string().regex(/^[0-9-]*$/, "Guarantor Phone can only contain numbers and hyphens.").optional().or(z.literal('')),
}).refine(data => data.endDate > data.startDate, {
  message: "End date must be after start date.",
  path: ["endDate"], 
});

type DebtorFormValues = z.infer<typeof debtorSchema>;

export default function AddDebtorPage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<DebtorFormValues>({
    resolver: zodResolver(debtorSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      phone: '',
      area: '',
      gender: undefined,
      loanAmount: 0,
      dailyPay: 0,
      startDate: new Date(),
      endDate: addDays(new Date(), 100),
      guarantorName: '',
      guarantorPhone: '',
    }
  });

  const startDate = form.watch('startDate');
  const loanAmount = form.watch('loanAmount');

  React.useEffect(() => {
    if (startDate) {
      const newEndDate = addDays(startDate, 100);
      form.setValue('endDate', newEndDate, { shouldValidate: true, shouldDirty: true });
    }
  }, [startDate, form]);

  React.useEffect(() => {
    if (loanAmount > 0) {
      const newDailyPay = loanAmount / 100;
      form.setValue('dailyPay', newDailyPay, { shouldValidate: true, shouldDirty: true });
    } else {
        form.setValue('dailyPay', 0);
    }
  }, [loanAmount, form]);

  const onSubmit = (values: DebtorFormValues) => {
    // In a real app, you would make an API call here.
    // For this demo, we'll just add to the mock data array.
    const newDebtor: Debtor = { id: `${mockDebtors.length + 1}`, ...values };
    mockDebtors.unshift(newDebtor); // Add to the beginning of the array
    
    toast({ title: 'Success', description: 'New debtor has been added.' });
    router.push('/debtors');
  };

  return (
    <div className="flex flex-col gap-4">
       <h1 className="text-2xl font-semibold">Add a New Debtor</h1>
       <Card>
        <CardHeader>
          <CardTitle>New Debtor Details</CardTitle>
          <CardDescription>Fill out the form below to add a new debtor to the system.</CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} placeholder="John Doe" /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Phone</FormLabel><FormControl><Input type="tel" {...field} placeholder="123-456-7890" /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="guarantorName" render={({ field }) => (
                    <FormItem><FormLabel>Guarantor Name</FormLabel><FormControl><Input {...field} placeholder="Jane Smith" /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="guarantorPhone" render={({ field }) => (
                    <FormItem><FormLabel>Guarantor Phone</FormLabel><FormControl><Input type="tel" {...field} placeholder="098-765-4321" /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="area" render={({ field }) => (
                    <FormItem><FormLabel>Area</FormLabel><FormControl><Input {...field} placeholder="Downtown" /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                            <FormLabel>Gender</FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-row space-x-4"
                                >
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Male" /></FormControl>
                                    <FormLabel className="font-normal">Male</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Female" /></FormControl>
                                    <FormLabel className="font-normal">Female</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Other" /></FormControl>
                                    <FormLabel className="font-normal">Other</FormLabel>
                                </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField control={form.control} name="loanAmount" render={({ field }) => (
                        <FormItem><FormLabel>Loan Amount</FormLabel><FormControl><Input type="number" {...field} placeholder="1000.00" /></FormControl><FormMessage /></FormItem>
                     )} />
                    <FormField control={form.control} name="dailyPay" render={({ field }) => (
                    <FormItem><FormLabel>Daily Pay</FormLabel><FormControl><Input type="number" {...field} placeholder="50.00" readOnly /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Start Date</FormLabel>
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
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>End Date</FormLabel>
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
                                disabled
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" asChild>
                    <Link href="/debtors">Cancel</Link>
                  </Button>
                  <Button type="submit">Add Debtor</Button>
                </div>
              </form>
            </Form>
        </CardContent>
       </Card>
    </div>
  );
}
