
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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


const debtorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email."),
  phone: z.string().min(10, "Please enter a valid phone number."),
  area: z.string().min(2, "Area must be at least 2 characters."),
});

type DebtorFormValues = z.infer<typeof debtorSchema>;

export default function AddDebtorPage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<DebtorFormValues>({
    resolver: zodResolver(debtorSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      area: '',
    }
  });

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
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} placeholder="John Doe" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} placeholder="john.d@example.com" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input type="tel" {...field} placeholder="123-456-7890" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="area" render={({ field }) => (
                  <FormItem><FormLabel>Area</FormLabel><FormControl><Input {...field} placeholder="Downtown" /></FormControl><FormMessage /></FormItem>
                )} />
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
