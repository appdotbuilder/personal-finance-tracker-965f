import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { Plus, TrendingUp, Edit, BarChart3, Briefcase } from 'lucide-react';
import type { Stock, CreateStockInput, UpdateStockInput } from '../../../server/src/schema';

export function StocksTab() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  
  const [formData, setFormData] = useState<CreateStockInput>({
    symbol: '',
    quantity: 0
  });

  const [updateData, setUpdateData] = useState<{ quantity: number }>({
    quantity: 0
  });

  const loadStocks = useCallback(async () => {
    try {
      const result = await trpc.getStocks.query();
      setStocks(result);
    } catch (error) {
      console.error('Failed to load stocks:', error);
    }
  }, []);

  useEffect(() => {
    loadStocks();
  }, [loadStocks]);

  const handleCreateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol || formData.quantity <= 0) return;

    setIsLoading(true);
    try {
      const response = await trpc.createStock.mutate(formData);
      setStocks((prev: Stock[]) => [...prev, response]);
      
      // Reset form
      setFormData({
        symbol: '',
        quantity: 0
      });
    } catch (error) {
      console.error('Failed to create stock entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStock || updateData.quantity <= 0) return;

    setIsLoading(true);
    try {
      const input: UpdateStockInput = {
        id: selectedStock.id,
        quantity: updateData.quantity
      };
      const response = await trpc.updateStock.mutate(input);
      
      setStocks((prev: Stock[]) =>
        prev.map(stock => stock.id === selectedStock.id ? response : stock)
      );
      
      setIsUpdateDialogOpen(false);
      setSelectedStock(null);
    } catch (error) {
      console.error('Failed to update stock:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openUpdateDialog = (stock: Stock) => {
    setSelectedStock(stock);
    setUpdateData({ quantity: stock.quantity });
    setIsUpdateDialogOpen(true);
  };

  const totalHoldings = stocks.length;
  const totalShares = stocks.reduce((sum, stock) => sum + stock.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Add Stock Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-4 w-4" />
            Add Stock Holding
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateStock} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="symbol">Stock Symbol</Label>
              <Input
                id="symbol"
                placeholder="e.g., AAPL, GOOGL, TSLA"
                value={formData.symbol}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateStockInput) => ({ 
                    ...prev, 
                    symbol: e.target.value.toUpperCase() 
                  }))
                }
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity (Shares)</Label>
              <Input
                id="quantity"
                type="number"
                step="0.001"
                min="0"
                placeholder="Number of shares"
                value={formData.quantity || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData((prev: CreateStockInput) => ({ 
                    ...prev, 
                    quantity: parseFloat(e.target.value) || 0 
                  }))
                }
                required
              />
            </div>
            
            <div className="flex items-end">
              <Button type="submit" disabled={isLoading || !formData.symbol || formData.quantity <= 0} className="w-full">
                {isLoading ? 'Adding...' : 'Add Stock'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Portfolio Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-900 font-medium">Total Holdings</span>
              <Badge variant="secondary" className="text-lg font-semibold">
                {totalHoldings}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-green-900 font-medium">Total Shares</span>
              <Badge variant="secondary" className="text-lg font-semibold">
                {totalShares.toFixed(3)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Investment Tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-gray-600 space-y-2">
              <p>📈 <strong>Diversify:</strong> Don't put all eggs in one basket</p>
              <p>🔄 <strong>Regular Updates:</strong> Keep your quantities current</p>
              <p>📊 <strong>Track Performance:</strong> Monitor your holdings regularly</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Holdings List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Your Stock Holdings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stocks.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <TrendingUp className="h-16 w-16 text-gray-300 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-gray-700">No stocks tracked yet</h3>
                <p className="text-gray-500">Add your first stock holding above to get started! 📈</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {stocks.map((stock: Stock) => (
                <div key={stock.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-sm">{stock.symbol.slice(0, 2)}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{stock.symbol}</h3>
                      <p className="text-gray-600">
                        {stock.quantity.toFixed(3)} shares
                      </p>
                      <p className="text-xs text-gray-400">
                        Added: {stock.created_at.toLocaleDateString()}
                        {stock.updated_at > stock.created_at && (
                          <span> • Updated: {stock.updated_at.toLocaleDateString()}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openUpdateDialog(stock)}
                    className="flex items-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Update
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Update Stock Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock Quantity</DialogTitle>
            <DialogDescription>
              Update the quantity for {selectedStock?.symbol}
            </DialogDescription>
          </DialogHeader>
          
          {selectedStock && (
            <form onSubmit={handleUpdateStock}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="update-quantity">New Quantity (Shares)</Label>
                  <Input
                    id="update-quantity"
                    type="number"
                    step="0.001"
                    min="0"
                    value={updateData.quantity || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setUpdateData({ quantity: parseFloat(e.target.value) || 0 })
                    }
                    required
                  />
                  <p className="text-sm text-gray-500">
                    Current quantity: {selectedStock.quantity.toFixed(3)} shares
                  </p>
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsUpdateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading || updateData.quantity <= 0}>
                  {isLoading ? 'Updating...' : 'Update Quantity'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}