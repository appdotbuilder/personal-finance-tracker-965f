import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { DollarSign, TrendingUp, TrendingDown, RefreshCw, AlertCircle } from 'lucide-react';
import type { Balance, UpdateBalanceInput } from '../../../server/src/schema';

export function BalanceTab() {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [newAmount, setNewAmount] = useState<string>('');

  const loadBalance = useCallback(async () => {
    try {
      const result = await trpc.getBalance.query();
      setBalance(result);
    } catch (error) {
      console.error('Failed to load balance:', error);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  const handleUpdateBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(newAmount);
    if (isNaN(amount)) return;

    setIsLoading(true);
    try {
      const input: UpdateBalanceInput = { amount };
      const response = await trpc.updateBalance.mutate(input);
      setBalance(response);
      setNewAmount('');
    } catch (error) {
      console.error('Failed to update balance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getBalanceColor = (amount: number) => {
    if (amount > 0) return 'text-green-600';
    if (amount < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getBalanceIcon = (amount: number) => {
    if (amount > 0) return <TrendingUp className="h-8 w-8 text-green-600" />;
    if (amount < 0) return <TrendingDown className="h-8 w-8 text-red-600" />;
    return <DollarSign className="h-8 w-8 text-gray-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Current Balance Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Current Balance
            </span>
            <Button variant="outline" size="sm" onClick={loadBalance}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {balance ? (
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-4">
                {getBalanceIcon(balance.amount)}
                <div className={`text-5xl font-bold ${getBalanceColor(balance.amount)}`}>
                  ${balance.amount.toFixed(2)}
                </div>
              </div>
              <p className="text-gray-500">
                Last updated: {balance.updated_at.toLocaleDateString()} at {balance.updated_at.toLocaleTimeString()}
              </p>
              {balance.amount < 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Your balance is negative. Consider reviewing your expenses or adding funds.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <DollarSign className="h-16 w-16 text-gray-300 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-gray-700">No balance set</h3>
                <p className="text-gray-500">Set your initial balance below to get started</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Update Balance Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Update Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateBalance} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">New Balance Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="Enter new balance amount"
                value={newAmount}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewAmount(e.target.value)}
                required
              />
              <p className="text-sm text-gray-500">
                Enter the total amount you currently have. This will replace your current balance.
              </p>
            </div>
            
            <Button type="submit" disabled={isLoading || !newAmount} className="w-full">
              {isLoading ? 'Updating...' : 'Update Balance'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Balance Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            💡 Balance Management Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <div className="text-blue-600 font-semibold">💰</div>
            <div>
              <p className="font-medium text-blue-900">Track regularly</p>
              <p className="text-sm text-blue-700">Update your balance whenever you receive income or make major purchases</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
            <div className="text-green-600 font-semibold">📊</div>
            <div>
              <p className="font-medium text-green-900">Monitor trends</p>
              <p className="text-sm text-green-700">Watch how your balance changes over time to understand your spending patterns</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
            <div className="text-purple-600 font-semibold">🎯</div>
            <div>
              <p className="font-medium text-purple-900">Set goals</p>
              <p className="text-sm text-purple-700">Use your balance tracking to work towards savings goals and spending limits</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}