import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ExpensesTab } from '@/components/ExpensesTab';
import { BalanceTab } from '@/components/BalanceTab';
import { StocksTab } from '@/components/StocksTab';
import { NotesTab } from '@/components/NotesTab';
import { DollarSign, TrendingUp, FileText, Receipt } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            💰 Personal Finance Tracker
          </h1>
          <p className="text-lg text-gray-600">
            Manage your expenses, balance, stocks, and notes all in one place
          </p>
        </div>

        <Tabs defaultValue="expenses" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="expenses" className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="balance" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Balance
            </TabsTrigger>
            <TabsTrigger value="stocks" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Stocks
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="expenses">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Expense Tracking
                </CardTitle>
                <CardDescription>
                  Add and categorize your expenses to track your spending habits
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ExpensesTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="balance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Balance Management
                </CardTitle>
                <CardDescription>
                  Keep track of your current financial balance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BalanceTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stocks">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Stock Portfolio
                </CardTitle>
                <CardDescription>
                  Track your stock holdings and quantities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StocksTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Personal Notes
                </CardTitle>
                <CardDescription>
                  Keep track of important financial thoughts and reminders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <NotesTab />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default App;