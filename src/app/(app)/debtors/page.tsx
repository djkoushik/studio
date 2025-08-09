
'use client';

import * as React from 'react';
import Link from 'next/link';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { mockDebtors } from '@/lib/data';
import type { Debtor } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


export default function DebtorsPage() {
  const [debtors, setDebtors] = React.useState<Debtor[]>(mockDebtors);
  const [filter, setFilter] = React.useState('');
  const [areaFilter, setAreaFilter] = React.useState('all');
  const { toast } = useToast();
  
  const areas = React.useMemo(() => [...new Set(mockDebtors.map(d => d.area))], []);
  
  const handleDelete = (id: string) => {
    // In a real app, you'd also want to delete associated payments.
    setDebtors(debtors.filter(d => d.id !== id));
    toast({ title: 'Success', description: 'Debtor profile deleted.' });
  }

  const filteredDebtors = debtors.filter(
    (debtor) => {
      const nameOrAreaMatch = debtor.name.toLowerCase().includes(filter.toLowerCase()) ||
                              debtor.area.toLowerCase().includes(filter.toLowerCase());
      const areaMatch = areaFilter === 'all' || debtor.area === areaFilter;
      
      return nameOrAreaMatch && areaMatch;
    }
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Debtor Management</h1>
        {/* "Add Debtor" button is now in the sidebar */}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Debtor Profiles</CardTitle>
          <CardDescription>A list of all debtors in the system. You can add a new one from the sidebar.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-4">
            <div className="flex-1">
              <Label htmlFor="filter-input">Filter by name</Label>
              <Input
                id="filter-input"
                placeholder="Filter by name..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className="w-1/4">
              <Label htmlFor="area-filter">Area</Label>
               <Select value={areaFilter} onValueChange={setAreaFilter}>
                <SelectTrigger id="area-filter"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Areas</SelectItem>
                  {areas.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Area</TableHead>
                <TableHead className="text-right">Loan Amount</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDebtors.length > 0 ? (
                filteredDebtors.map((debtor) => (
                  <TableRow key={debtor.id}>
                    <TableCell className="font-medium">{debtor.name}</TableCell>
                    <TableCell>{debtor.phone}</TableCell>
                    <TableCell>{debtor.area}</TableCell>
                    <TableCell className="text-right">₹{debtor.loanAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <AlertDialog>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                               <Link href={`/debtors`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                               </Link>
                            </DropdownMenuItem>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the debtor's profile and all associated data.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(debtor.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No debtors found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
