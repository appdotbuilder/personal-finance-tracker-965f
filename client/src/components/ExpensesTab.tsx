import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { Plus, DollarSign, Calendar, Tag } from 'lucide-react';
import type { Expense, CreateExpenseInput, ExpenseSummary } from '../../../server/src/schema';

const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Personal Care',
  'Other'
];

export function ExpensesTab() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expenseSummary, setExpenseSummary] = useState<ExpenseSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState<CreateExpenseInput>({
    category: '',
    amount: 0,
    description: null
  });

  const loadExpenses = useCallback(async () => {
    try {
      const result = await trpc.getExpenses.query();
      setExpenses(result);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    }
  }, []);

  const loadExpenseSummary = useCallback(async () => {
    try {
      const result = await trpc.getExpenseSummary.query();
      setExpenseSummary(result);
    } catch (error) {
      console.error('Failed to load expense summary:', error);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
    loadExpenseSummary();
  }, [loadExpenses, loadExpenseSummary]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || formData.amount <= 0) return;

    setIsLoading(true);
    try {
      const response = await trpc.createExpense.mutate(formData);
      setExpenses((prev: Expense[]) => [response, ...prev]);
      
      // Reload summary to get updated totals
      await loadExpenseSummary();
      
      // Reset form
      setFormData({
        category: '',
        amount: 0,
        description: null
      });
    } catch (error) {
      console.error('Failed to create expense:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="space-y-6">
      {/* Add Expense Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-4 w-4" />
            Add New Expense
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev: CreateExpenseInput) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="amount">Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.amount || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateExpenseInput) => ({ 
                    ...prev, 
                    amount: parseFloat(e.target.value) || 0 
                  }))
                }
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                placeholder="What did you buy?"
                value={formData.description || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateExpenseInput) => ({
                    ...prev,
                    description: e.target.value || null
                  }))
                }
              />
            </div>
            
            <div className="flex items-end">
              <Button type="submit" disabled={isLoading || !formData.category || formData.amount <= 0} className="w-full">
                {isLoading ? 'Adding...' : 'Add Expense'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Expenses by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expenseSummary.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No expense data yet</p>
            ) : (
              <div className="space-y-3">
                {expenseSummary.map((summary: ExpenseSummary) => (
                  <div key={summary.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{summary.category}</p>
                      <p className="text-sm text-gray-600">{summary.expense_count} transactions</p>
                    </div>
                    <Badge variant="secondary" className="text-lg font-semibold">
                      ${summary.total_amount.toFixed(2)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Total Expenses Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <div className="text-4xl font-bold text-red-600">
                ${totalExpenses.toFixed(2)}
              </div>
              <p className="text-gray-600">
                {expenses.length} total transactions
              </p>
              {expenses.length > 0 && (
                <p className="text-sm text-gray-500">
                  Average: ${(totalExpenses / expenses.length).toFixed(2)} per transaction
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Expenses List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Recent Expenses
          </CardTitle>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No expenses recorded yet. Add your first expense above! 📝
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {expenses.map((expense: Expense) => (
                <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{expense.category}</Badge>
                      <span className="text-lg font-semibold text-red-600">
                        -${expense.amount.toFixed(2)}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="text-gray-600 text-sm">{expense.description}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {expense.created_at.toLocaleDateString()} at {expense.created_at.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}