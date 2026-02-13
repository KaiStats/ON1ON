# ON1ON.Live - App of the Year Implementation Guide

**Top 5 Critical Features: Step-by-Step Implementation**

---

## Priority #1: Plaid Bank Integration (CRITICAL)

### Why This Matters:
Without bank data, we can't track expenses, forecast cash flow, or generate P&L statements. This is the **foundational integration** that unlocks multiple features.

### Implementation Steps:

#### Step 1: Get Plaid Account
```bash
# Sign up at https://plaid.com
# Get API keys (development and production)
```

#### Step 2: Install Plaid SDK
```bash
npm install plaid
npm install react-plaid-link  # For frontend component
```

#### Step 3: Create Plaid Edge Function
```typescript
// supabase/functions/plaid-connect/index.ts

import { Configuration, PlaidApi, PlaidEnvironments } from 'npm:plaid@18.0.0';

const configuration = new Configuration({
  basePath: PlaidEnvironments.development,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': Deno.env.get('PLAID_CLIENT_ID'),
      'PLAID-SECRET': Deno.env.get('PLAID_SECRET'),
    },
  },
});

const plaidClient = new PlaidApi(configuration);

Deno.serve(async (req) => {
  const { action, user_id, public_token, access_token, start_date, end_date } = await req.json();

  if (action === 'create_link_token') {
    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: user_id },
      client_name: 'ON1ON.Live',
      products: ['transactions', 'auth', 'identity'],
      country_codes: ['US'],
      language: 'en',
    });
    return new Response(JSON.stringify({ link_token: response.data.link_token }));
  }

  if (action === 'exchange_public_token') {
    const response = await plaidClient.itemPublicTokenExchange({ public_token });
    const { access_token, item_id } = response.data;

    // Store in database
    await supabase.from('plaid_items').insert({
      user_id,
      access_token,
      item_id,
    });

    return new Response(JSON.stringify({ success: true }));
  }

  if (action === 'get_transactions') {
    const response = await plaidClient.transactionsGet({
      access_token,
      start_date,
      end_date,
    });

    // Store transactions
    const transactions = response.data.transactions.map(t => ({
      user_id,
      transaction_id: t.transaction_id,
      amount: t.amount,
      date: t.date,
      name: t.name,
      category: t.category,
      pending: t.pending,
    }));

    await supabase.from('bank_transactions').upsert(transactions);

    return new Response(JSON.stringify({ transactions }));
  }
});
```

#### Step 4: Create Database Tables
```sql
-- supabase/migrations/[timestamp]_create_plaid_integration.sql

-- Store Plaid connection info
CREATE TABLE IF NOT EXISTS plaid_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  item_id TEXT NOT NULL,
  institution_name TEXT,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- Store bank transactions
CREATE TABLE IF NOT EXISTS bank_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE,
  amount NUMERIC(10,2) NOT NULL,
  date DATE NOT NULL,
  name TEXT NOT NULL,
  category TEXT[],
  merchant_name TEXT,
  pending BOOLEAN DEFAULT false,
  categorized_as TEXT, -- 'food_cost', 'fuel', 'supplies', 'permits', etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies
ALTER TABLE plaid_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own plaid items"
  ON plaid_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions"
  ON bank_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_bank_transactions_user_date ON bank_transactions(user_id, date DESC);
CREATE INDEX idx_bank_transactions_category ON bank_transactions(categorized_as);
```

#### Step 5: Create Frontend Component
```typescript
// src/components/PlaidLink.tsx

import { usePlaidLink } from 'react-plaid-link';
import { supabase } from '@/lib/supabase';

export function PlaidLink() {
  const [linkToken, setLinkToken] = useState<string | null>(null);

  useEffect(() => {
    // Get link token from backend
    const getLinkToken = async () => {
      const { data } = await supabase.functions.invoke('plaid-connect', {
        body: { action: 'create_link_token', user_id: user.id }
      });
      setLinkToken(data.link_token);
    };
    getLinkToken();
  }, []);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: async (public_token, metadata) => {
      // Exchange public token for access token
      await supabase.functions.invoke('plaid-connect', {
        body: {
          action: 'exchange_public_token',
          user_id: user.id,
          public_token,
        }
      });

      // Sync transactions
      await syncTransactions();
    },
  });

  return (
    <button onClick={() => open()} disabled={!ready}>
      Connect Bank Account
    </button>
  );
}
```

#### Step 6: Create Transaction Categorization
```typescript
// src/lib/transactionCategorizer.ts

export function categorizeTransaction(transaction: BankTransaction): string {
  const name = transaction.name.toLowerCase();
  const category = transaction.category?.join(' ').toLowerCase() || '';

  // Food costs
  if (name.includes('restaurant depot') || name.includes('sysco') ||
      name.includes('costco') || category.includes('food')) {
    return 'food_cost';
  }

  // Fuel
  if (name.includes('shell') || name.includes('chevron') ||
      category.includes('gas')) {
    return 'fuel';
  }

  // Permits/licenses
  if (name.includes('city of') || name.includes('permit') ||
      name.includes('license')) {
    return 'permits_licenses';
  }

  // Insurance
  if (name.includes('insurance')) {
    return 'insurance';
  }

  // Supplies
  if (name.includes('depot') || name.includes('supply')) {
    return 'supplies';
  }

  // Loan payment
  if (name.includes('loan') || name.includes('payment')) {
    return 'loan_payment';
  }

  // Default
  return 'other';
}
```

#### Step 7: Create Daily Sync Job
```typescript
// supabase/functions/sync-bank-transactions/index.ts

Deno.serve(async () => {
  // Get all plaid items that need syncing
  const { data: items } = await supabase
    .from('plaid_items')
    .select('*')
    .lt('last_sync_at', new Date(Date.now() - 24 * 60 * 60 * 1000)); // 24 hours ago

  for (const item of items) {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    await supabase.functions.invoke('plaid-connect', {
      body: {
        action: 'get_transactions',
        access_token: item.access_token,
        start_date: thirtyDaysAgo.toISOString().split('T')[0],
        end_date: today.toISOString().split('T')[0],
      }
    });

    await supabase.from('plaid_items')
      .update({ last_sync_at: new Date() })
      .eq('id', item.id);
  }

  return new Response(JSON.stringify({ synced: items.length }));
});
```

**Time Estimate**: 2-3 weeks
**Complexity**: Medium-High
**Dependencies**: Plaid account, KYC verification

---

## Priority #2: P&L Statement Generator (HIGH)

### Why This Matters:
Lenders need professional financial statements. Operators need to understand profitability.

### Implementation Steps:

#### Step 1: Create P&L Calculator
```typescript
// src/lib/financial/plGenerator.ts

interface PLStatement {
  period: { start: string; end: string };
  revenue: {
    total: number;
    bySource: { pos: number; cash: number; catering: number };
  };
  cogs: {
    total: number;
    food: number;
    beverages: number;
    supplies: number;
  };
  grossProfit: number;
  grossMargin: number;
  operatingExpenses: {
    total: number;
    fuel: number;
    permits: number;
    insurance: number;
    maintenance: number;
    marketing: number;
    other: number;
  };
  ebitda: number;
  debtService: number;
  netIncome: number;
  netMargin: number;
}

export async function generatePL(
  userId: string,
  startDate: string,
  endDate: string
): Promise<PLStatement> {
  // Get revenue (from POS + manual entries)
  const { data: revenue } = await supabase
    .from('revenue_data')
    .select('amount, source')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  const totalRevenue = revenue.reduce((sum, r) => sum + r.amount, 0);

  // Get expenses (from bank transactions)
  const { data: expenses } = await supabase
    .from('bank_transactions')
    .select('amount, categorized_as')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  // Categorize expenses
  const cogs = {
    food: sumByCategory(expenses, 'food_cost'),
    beverages: sumByCategory(expenses, 'beverages'),
    supplies: sumByCategory(expenses, 'supplies'),
  };
  cogs.total = cogs.food + cogs.beverages + cogs.supplies;

  const opex = {
    fuel: sumByCategory(expenses, 'fuel'),
    permits: sumByCategory(expenses, 'permits_licenses'),
    insurance: sumByCategory(expenses, 'insurance'),
    maintenance: sumByCategory(expenses, 'maintenance'),
    marketing: sumByCategory(expenses, 'marketing'),
    other: sumByCategory(expenses, 'other'),
  };
  opex.total = Object.values(opex).reduce((sum, v) => sum + v, 0);

  const grossProfit = totalRevenue - cogs.total;
  const ebitda = grossProfit - opex.total;
  const debtService = sumByCategory(expenses, 'loan_payment');
  const netIncome = ebitda - debtService;

  return {
    period: { start: startDate, end: endDate },
    revenue: { total: totalRevenue, bySource: { pos: totalRevenue, cash: 0, catering: 0 } },
    cogs,
    grossProfit,
    grossMargin: (grossProfit / totalRevenue) * 100,
    operatingExpenses: opex,
    ebitda,
    debtService,
    netIncome,
    netMargin: (netIncome / totalRevenue) * 100,
  };
}
```

#### Step 2: Create P/L UI Component
```typescript
// src/components/PLStatement.tsx

export function PLStatement({ statement }: { statement: PLStatement }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Profit & Loss Statement</h2>
      <p className="text-gray-600 mb-6">
        {statement.period.start} to {statement.period.end}
      </p>

      {/* Revenue */}
      <div className="border-b pb-4 mb-4">
        <div className="flex justify-between font-semibold text-lg">
          <span>Total Revenue</span>
          <span>${statement.revenue.total.toLocaleString()}</span>
        </div>
      </div>

      {/* COGS */}
      <div className="border-b pb-4 mb-4">
        <div className="font-semibold mb-2">Cost of Goods Sold</div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Food</span>
          <span>$({statement.cogs.food.toLocaleString()})</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Beverages</span>
          <span>$({statement.cogs.beverages.toLocaleString()})</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Supplies</span>
          <span>$({statement.cogs.supplies.toLocaleString()})</span>
        </div>
        <div className="flex justify-between font-semibold mt-2">
          <span>Total COGS</span>
          <span>$({statement.cogs.total.toLocaleString()})</span>
        </div>
      </div>

      {/* Gross Profit */}
      <div className="border-b pb-4 mb-4">
        <div className="flex justify-between font-semibold text-lg">
          <span>Gross Profit</span>
          <span>${statement.grossProfit.toLocaleString()}</span>
        </div>
        <div className="text-sm text-gray-600">
          Margin: {statement.grossMargin.toFixed(1)}%
        </div>
      </div>

      {/* Operating Expenses */}
      <div className="border-b pb-4 mb-4">
        <div className="font-semibold mb-2">Operating Expenses</div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Fuel</span>
          <span>$({statement.operatingExpenses.fuel.toLocaleString()})</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Permits & Licenses</span>
          <span>$({statement.operatingExpenses.permits.toLocaleString()})</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Insurance</span>
          <span>$({statement.operatingExpenses.insurance.toLocaleString()})</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span className="pl-4">Maintenance</span>
          <span>$({statement.operatingExpenses.maintenance.toLocaleString()})</span>
        </div>
        <div className="flex justify-between font-semibold mt-2">
          <span>Total Operating Expenses</span>
          <span>$({statement.operatingExpenses.total.toLocaleString()})</span>
        </div>
      </div>

      {/* Net Income */}
      <div className="bg-blue-50 p-4 rounded">
        <div className="flex justify-between font-bold text-xl">
          <span>Net Income</span>
          <span className={statement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}>
            ${statement.netIncome.toLocaleString()}
          </span>
        </div>
        <div className="text-sm text-gray-600 mt-1">
          Margin: {statement.netMargin.toFixed(1)}%
        </div>
      </div>

      {/* Export buttons */}
      <div className="mt-6 flex gap-4">
        <button onClick={() => exportPDF(statement)}>
          Export PDF
        </button>
        <button onClick={() => exportExcel(statement)}>
          Export Excel
        </button>
      </div>
    </div>
  );
}
```

**Time Estimate**: 1-2 weeks
**Complexity**: Medium
**Dependencies**: Bank transaction data (Plaid)

---

## Priority #3: Location Heat Map (HIGH)

### Why This Matters:
Visual proof of where to park = higher revenue. Data-driven location decisions.

### Implementation Steps:

#### Step 1: Collect GPS Data
```typescript
// src/lib/gpsTracker.ts

export async function startLocationTracking(userId: string) {
  if (!navigator.geolocation) {
    throw new Error('Geolocation not supported');
  }

  const watchId = navigator.geolocation.watchPosition(
    async (position) => {
      await supabase.from('location_history').insert({
        user_id: userId,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: new Date().toISOString(),
      });
    },
    (error) => console.error('GPS error:', error),
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );

  return watchId;
}

export function stopLocationTracking(watchId: number) {
  navigator.geolocation.clearWatch(watchId);
}
```

#### Step 2: Create Heat Map Database Schema
```sql
-- Location history with revenue data
CREATE TABLE IF NOT EXISTS location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  accuracy NUMERIC(10, 2),
  timestamp TIMESTAMPTZ NOT NULL,
  daily_revenue NUMERIC(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Aggregated location performance
CREATE TABLE IF NOT EXISTS location_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_name TEXT,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  total_revenue NUMERIC(12, 2) DEFAULT 0,
  total_days_worked INT DEFAULT 0,
  avg_daily_revenue NUMERIC(10, 2) DEFAULT 0,
  best_day_of_week INT, -- 0 = Sunday, 6 = Saturday
  last_worked_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_location_history_user_time ON location_history(user_id, timestamp DESC);
CREATE INDEX idx_location_performance_user ON location_performance(user_id);
CREATE INDEX idx_location_performance_revenue ON location_performance(avg_daily_revenue DESC);
```

#### Step 3: Create Heat Map Component
```typescript
// src/components/LocationHeatMap.tsx

import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export function LocationHeatMap({ userId }: { userId: string }) {
  const [locations, setLocations] = useState<LocationPerformance[]>([]);

  useEffect(() => {
    loadLocations();
  }, [userId]);

  async function loadLocations() {
    const { data } = await supabase
      .from('location_performance')
      .select('*')
      .eq('user_id', userId)
      .order('avg_daily_revenue', { ascending: false });

    setLocations(data || []);
  }

  function getColor(avgRevenue: number): string {
    if (avgRevenue > 1000) return '#22c55e'; // green (excellent)
    if (avgRevenue > 700) return '#eab308'; // yellow (good)
    if (avgRevenue > 400) return '#f97316'; // orange (fair)
    return '#ef4444'; // red (poor)
  }

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden">
      <MapContainer
        center={[36.1699, -115.1398]} // Las Vegas
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        {locations.map((loc) => (
          <Circle
            key={loc.id}
            center={[loc.latitude, loc.longitude]}
            radius={200}
            pathOptions={{
              color: getColor(loc.avg_daily_revenue),
              fillColor: getColor(loc.avg_daily_revenue),
              fillOpacity: 0.5,
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold">{loc.location_name || 'Unnamed Location'}</h3>
                <p className="text-sm">Avg Revenue: ${loc.avg_daily_revenue.toFixed(0)}/day</p>
                <p className="text-sm">Days Worked: {loc.total_days_worked}</p>
                <p className="text-sm">Total Revenue: ${loc.total_revenue.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Last worked: {loc.last_worked_at}</p>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white p-4 rounded shadow">
        <h4 className="font-bold mb-2">Revenue per Day</h4>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-green-500"></div>
          <span>$1000+</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-yellow-500"></div>
          <span>$700-1000</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-orange-500"></div>
          <span>$400-700</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-4 h-4 rounded bg-red-500"></div>
          <span><$400</span>
        </div>
      </div>
    </div>
  );
}
```

**Time Estimate**: 1-2 weeks
**Complexity**: Medium
**Dependencies**: GPS permission, Leaflet library (already installed)

---

## Priority #4: Cash Flow Calendar UI (HIGH)

### Why This Matters:
Operators need to see if they can make rent in 2 weeks. Visual calendar is intuitive.

### Implementation Steps:

#### Step 1: Create Cash Flow Forecasting Model
```typescript
// src/lib/financial/cashFlowForecaster.ts

interface CashFlowDay {
  date: string;
  projectedRevenue: number;
  projectedExpenses: number;
  netCashFlow: number;
  cumulativeCash: number;
  paymentsDue: Payment[];
  confidence: 'high' | 'medium' | 'low';
}

export async function forecastCashFlow(
  userId: string,
  days: number = 30
): Promise<CashFlowDay[]> {
  const forecast: CashFlowDay[] = [];

  // Get current cash position
  const { data: currentMetrics } = await supabase
    .from('business_metrics_hourly')
    .select('cash_on_hand')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single();

  let cumulativeCash = currentMetrics?.cash_on_hand || 0;

  // Get historical daily revenue (last 30 days)
  const { data: historicalRevenue } = await supabase
    .from('revenue_data')
    .select('amount, date')
    .eq('user_id', userId)
    .gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

  const avgDailyRevenue = historicalRevenue.reduce((sum, r) => sum + r.amount, 0) / 30;

  // Get scheduled payments
  const { data: upcomingPayments } = await supabase
    .from('scheduled_payments')
    .select('*')
    .eq('user_id', userId)
    .gte('due_date', new Date().toISOString())
    .lte('due_date', new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString());

  // Forecast each day
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();

    // Adjust revenue by day of week (Fri-Sun typically higher)
    let revenueMultiplier = 1.0;
    if ([5, 6, 0].includes(dayOfWeek)) revenueMultiplier = 1.3; // Weekend boost
    if (dayOfWeek === 1) revenueMultiplier = 0.8; // Monday slower

    const projectedRevenue = avgDailyRevenue * revenueMultiplier;

    // Get fixed daily expenses
    const projectedExpenses = await estimateDailyExpenses(userId, date);

    // Check for payments due
    const paymentsDue = upcomingPayments.filter(p =>
      p.due_date.split('T')[0] === dateStr
    );

    const totalPayments = paymentsDue.reduce((sum, p) => sum + p.amount, 0);

    const netCashFlow = projectedRevenue - projectedExpenses - totalPayments;
    cumulativeCash += netCashFlow;

    forecast.push({
      date: dateStr,
      projectedRevenue,
      projectedExpenses,
      netCashFlow,
      cumulativeCash,
      paymentsDue,
      confidence: i < 7 ? 'high' : i < 14 ? 'medium' : 'low',
    });
  }

  return forecast;
}
```

#### Step 2: Create Calendar UI Component
```typescript
// src/components/CashFlowCalendar.tsx

export function CashFlowCalendar({ userId }: { userId: string }) {
  const [forecast, setForecast] = useState<CashFlowDay[]>([]);
  const [selectedDay, setSelectedDay] = useState<CashFlowDay | null>(null);

  useEffect(() => {
    loadForecast();
  }, [userId]);

  async function loadForecast() {
    const data = await forecastCashFlow(userId, 30);
    setForecast(data);
  }

  function getColor(day: CashFlowDay): string {
    if (day.cumulativeCash < 0) return 'bg-red-100 border-red-500';
    if (day.cumulativeCash < 1000) return 'bg-yellow-100 border-yellow-500';
    return 'bg-green-100 border-green-500';
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">30-Day Cash Flow Forecast</h2>

      <div className="grid grid-cols-7 gap-2">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center font-semibold text-sm text-gray-600">
            {day}
          </div>
        ))}

        {/* Calendar days */}
        {forecast.map((day) => (
          <div
            key={day.date}
            className={`p-3 border-2 rounded cursor-pointer ${getColor(day)}`}
            onClick={() => setSelectedDay(day)}
          >
            <div className="text-sm font-semibold">
              {new Date(day.date).getDate()}
            </div>
            <div className="text-xs font-bold mt-1">
              ${Math.round(day.cumulativeCash).toLocaleString()}
            </div>
            {day.paymentsDue.length > 0 && (
              <div className="text-xs text-red-600 font-bold">
                💳 Payment
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Selected day details */}
      {selectedDay && (
        <div className="mt-6 p-4 bg-blue-50 rounded">
          <h3 className="font-bold mb-2">
            {new Date(selectedDay.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Projected Revenue</p>
              <p className="font-bold text-green-600">
                +${selectedDay.projectedRevenue.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Projected Expenses</p>
              <p className="font-bold text-red-600">
                -${selectedDay.projectedExpenses.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Net Cash Flow</p>
              <p className={`font-bold ${selectedDay.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${selectedDay.netCashFlow.toFixed(0)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Ending Cash</p>
              <p className="font-bold">
                ${selectedDay.cumulativeCash.toFixed(0)}
              </p>
            </div>
          </div>

          {selectedDay.paymentsDue.length > 0 && (
            <div className="mt-4">
              <p className="font-semibold text-red-600">Payments Due:</p>
              {selectedDay.paymentsDue.map(payment => (
                <div key={payment.id} className="text-sm">
                  • {payment.description}: ${payment.amount.toLocaleString()}
                </div>
              ))}
            </div>
          )}

          <div className="mt-2 text-xs text-gray-500">
            Confidence: {selectedDay.confidence}
          </div>
        </div>
      )}
    </div>
  );
}
```

**Time Estimate**: 1-2 weeks
**Complexity**: Medium
**Dependencies**: Revenue forecasting model (exists), expense forecasting (needs work)

---

## Priority #5: Lender Portal/API Integration (CRITICAL)

### Why This Matters:
Banks can't act on alerts if they don't receive them. Two-way communication is essential.

### Implementation Steps:

#### Step 1: Create Lender Portal UI
```typescript
// src/pages/LenderPortal.tsx

export function LenderPortal() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [filter, setFilter] = useState<'all' | 'at_risk' | 'healthy'>('all');

  useEffect(() => {
    loadOperators();
  }, [filter]);

  async function loadOperators() {
    const { data } = await supabase
      .from('user_profiles')
      .select(`
        *,
        latest_risk_assessment:risk_assessments(*)
      `)
      .order('created_at', { ascending: false });

    let filtered = data;
    if (filter === 'at_risk') {
      filtered = data.filter(op => op.latest_risk_assessment?.risk_score > 50);
    } else if (filter === 'healthy') {
      filtered = data.filter(op => op.latest_risk_assessment?.risk_score <= 50);
    }

    setOperators(filtered);
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Lender Portfolio Dashboard</h1>

      {/* Filter tabs */}
      <div className="flex gap-4 mb-6">
        <button
          className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('all')}
        >
          All Operators ({operators.length})
        </button>
        <button
          className={`px-4 py-2 rounded ${filter === 'at_risk' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('at_risk')}
        >
          At Risk
        </button>
        <button
          className={`px-4 py-2 rounded ${filter === 'healthy' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('healthy')}
        >
          Healthy
        </button>
      </div>

      {/* Operator list */}
      <div className="grid gap-4">
        {operators.map(op => (
          <div key={op.id} className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg">{op.business_name}</h3>
                <p className="text-sm text-gray-600">{op.full_name}</p>
              </div>
              <div className="text-right">
                <div className={`
                  px-3 py-1 rounded text-sm font-semibold
                  ${op.latest_risk_assessment?.health_grade === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                    op.latest_risk_assessment?.health_grade === 'WARNING' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'}
                `}>
                  {op.latest_risk_assessment?.health_grade || 'UNKNOWN'}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Risk Score: {op.latest_risk_assessment?.risk_score || 'N/A'}
                </p>
              </div>
            </div>

            {/* Key metrics */}
            <div className="grid grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-xs text-gray-500">Monthly Revenue</p>
                <p className="font-semibold">${op.current_monthly_revenue?.toLocaleString() || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Days Cash</p>
                <p className="font-semibold">{op.latest_risk_assessment?.days_cash_on_hand || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Default Probability</p>
                <p className="font-semibold">{op.latest_risk_assessment?.default_probability?.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Last Updated</p>
                <p className="font-semibold text-xs">
                  {new Date(op.latest_risk_assessment?.assessed_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mt-4">
              <button className="text-sm px-3 py-1 bg-blue-600 text-white rounded">
                View Details
              </button>
              <button className="text-sm px-3 py-1 bg-gray-200 rounded">
                Contact Operator
              </button>
              <button className="text-sm px-3 py-1 bg-gray-200 rounded">
                View P&L
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

#### Step 2: Create Lender Alert API
```typescript
// supabase/functions/notify-lender/index.ts

Deno.serve(async (req) => {
  const { operator_id, alert_type, risk_score, urgency } = await req.json();

  // Get lender contact info
  const { data: operator } = await supabase
    .from('user_profiles')
    .select('lender_id, lender_contact_email, business_name')
    .eq('id', operator_id)
    .single();

  if (!operator.lender_contact_email) {
    return new Response(JSON.stringify({ error: 'No lender contact' }), { status: 400 });
  }

  // Send email alert
  const emailBody = `
    OPERATOR AT RISK - ACTION REQUIRED

    Business: ${operator.business_name}
    Alert Type: ${alert_type}
    Risk Score: ${risk_score}/100
    Urgency: ${urgency}

    This operator needs immediate intervention.

    Log in to your lender portal: https://on1on.live/lender/dashboard

    Or contact the operator directly to discuss payment restructuring options.
  `;

  await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{
        to: [{ email: operator.lender_contact_email }],
        subject: `🚨 URGENT: ${operator.business_name} At Risk`,
      }],
      from: { email: 'alerts@on1on.live', name: 'ON1ON Alerts' },
      content: [{
        type: 'text/plain',
        value: emailBody,
      }],
    }),
  });

  // Log alert in database
  await supabase.from('lender_alerts').insert({
    operator_id,
    lender_id: operator.lender_id,
    alert_type,
    risk_score,
    urgency,
    sent_at: new Date().toISOString(),
  });

  return new Response(JSON.stringify({ success: true }));
});
```

**Time Estimate**: 3-4 weeks
**Complexity**: High
**Dependencies**: Lender partnerships, API agreements

---

## Quick Implementation Checklist

### Week 1-2: Plaid Integration
- [ ] Sign up for Plaid account
- [ ] Get API keys (dev + prod)
- [ ] Install Plaid SDK
- [ ] Create plaid-connect edge function
- [ ] Create database tables
- [ ] Build PlaidLink component
- [ ] Test connection flow
- [ ] Implement transaction categorization
- [ ] Create daily sync job
- [ ] Test with real bank account

### Week 3-4: Financial Reporting
- [ ] Build P&L generator function
- [ ] Create PLStatement component
- [ ] Add export to PDF
- [ ] Add export to Excel
- [ ] Test with real data
- [ ] Create cash flow forecaster
- [ ] Build CashFlowCalendar component
- [ ] Test 30-day projections

### Week 5-6: Location Intelligence
- [ ] Implement GPS tracking
- [ ] Create location_history table
- [ ] Build location aggregation job
- [ ] Install Leaflet (already done)
- [ ] Create LocationHeatMap component
- [ ] Test with sample data
- [ ] Add location recommendations to dashboard

### Week 7-8: Lender Integration & Polish
- [ ] Design lender portal UI
- [ ] Build LenderPortal page
- [ ] Create notify-lender edge function
- [ ] Set up SendGrid for lender emails
- [ ] Test alert workflow
- [ ] Add real-time revenue widget
- [ ] Final QA pass
- [ ] Performance optimization
- [ ] Security audit
- [ ] Launch! 🚀

---

## Success Criteria

After implementing these 5 features, ON1ON.Live will have:

✅ **Complete financial intelligence** (Plaid + P&L + Cash Flow)
✅ **Data-driven location decisions** (Heat maps + GPS)
✅ **Lender communication** (Automatic alerts + portal)
✅ **Professional reporting** (P&L statements, forecasts)
✅ **Real-time insights** (Live dashboard, location tracking)

**Result**: A truly comprehensive, App of the Year-worthy platform that delivers on every promise in the requirements document.

---

**Last Updated**: February 1, 2026
**Status**: Ready to implement
**Estimated Total Time**: 8 weeks with focused execution
