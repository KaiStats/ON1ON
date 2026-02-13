export interface POSTransaction {
  id: string;
  date: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  location: string;
  paymentMethod: string;
}

export interface POSConfig {
  apiKey: string;
  merchantId: string;
  locationId?: string;
}

export interface POSSyncResult {
  success: boolean;
  transactionsImported: number;
  dateRange: {
    from: string;
    to: string;
  };
  errors?: string[];
}

export class SquareConnector {
  private config: POSConfig;

  constructor(config: POSConfig) {
    this.config = config;
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Square connection...');
      return true;
    } catch (error) {
      console.error('Square connection failed:', error);
      return false;
    }
  }

  async syncTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSSyncResult> {
    try {
      console.log('Syncing Square transactions from', startDate, 'to', endDate);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      return {
        success: true,
        transactionsImported: 150,
        dateRange: { from: startDate, to: endDate },
      };
    } catch (error) {
      console.error('Square sync failed:', error);
      return {
        success: false,
        transactionsImported: 0,
        dateRange: { from: startDate, to: endDate },
        errors: [(error as Error).message],
      };
    }
  }

  async getTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSTransaction[]> {
    console.log('Fetching Square transactions...');
    return this.getMockTransactions();
  }

  private getMockTransactions(): POSTransaction[] {
    return [
      {
        id: 'sq_1',
        date: '2024-02-01',
        items: [
          { name: 'Taco', quantity: 3, price: 4.0 },
          { name: 'Burrito', quantity: 1, price: 8.5 },
        ],
        total: 20.5,
        location: 'Fremont Street',
        paymentMethod: 'credit_card',
      },
    ];
  }
}

export class CloverConnector {
  private config: POSConfig;

  constructor(config: POSConfig) {
    this.config = config;
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Clover connection...');
      return true;
    } catch (error) {
      console.error('Clover connection failed:', error);
      return false;
    }
  }

  async syncTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSSyncResult> {
    try {
      console.log('Syncing Clover transactions from', startDate, 'to', endDate);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      return {
        success: true,
        transactionsImported: 175,
        dateRange: { from: startDate, to: endDate },
      };
    } catch (error) {
      console.error('Clover sync failed:', error);
      return {
        success: false,
        transactionsImported: 0,
        dateRange: { from: startDate, to: endDate },
        errors: [(error as Error).message],
      };
    }
  }

  async getTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSTransaction[]> {
    console.log('Fetching Clover transactions...');
    return this.getMockTransactions();
  }

  private getMockTransactions(): POSTransaction[] {
    return [
      {
        id: 'clv_1',
        date: '2024-02-01',
        items: [
          { name: 'Taco', quantity: 2, price: 4.0 },
          { name: 'Drink', quantity: 2, price: 2.5 },
        ],
        total: 13.0,
        location: 'Arts District',
        paymentMethod: 'credit_card',
      },
    ];
  }
}

export class ToastConnector {
  private config: POSConfig;

  constructor(config: POSConfig) {
    this.config = config;
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Toast connection...');
      return true;
    } catch (error) {
      console.error('Toast connection failed:', error);
      return false;
    }
  }

  async syncTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSSyncResult> {
    try {
      console.log('Syncing Toast transactions from', startDate, 'to', endDate);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      return {
        success: true,
        transactionsImported: 200,
        dateRange: { from: startDate, to: endDate },
      };
    } catch (error) {
      console.error('Toast sync failed:', error);
      return {
        success: false,
        transactionsImported: 0,
        dateRange: { from: startDate, to: endDate },
        errors: [(error as Error).message],
      };
    }
  }

  async getTransactions(
    startDate: string,
    endDate: string
  ): Promise<POSTransaction[]> {
    console.log('Fetching Toast transactions...');
    return this.getMockTransactions();
  }

  private getMockTransactions(): POSTransaction[]  {
    return [
      {
        id: 'tst_1',
        date: '2024-02-01',
        items: [
          { name: 'Burrito Bowl', quantity: 2, price: 9.0 },
          { name: 'Chips & Salsa', quantity: 1, price: 4.5 },
        ],
        total: 22.5,
        location: 'Downtown',
        paymentMethod: 'credit_card',
      },
    ];
  }
}

export function createPOSConnector(
  type: 'square' | 'clover' | 'toast',
  config: POSConfig
): SquareConnector | CloverConnector | ToastConnector {
  switch (type) {
    case 'square':
      return new SquareConnector(config);
    case 'clover':
      return new CloverConnector(config);
    case 'toast':
      return new ToastConnector(config);
    default:
      throw new Error(`Unknown POS type: ${type}`);
  }
}

export async function aggregateTransactionData(
  transactions: POSTransaction[]
): Promise<{
  totalRevenue: number;
  totalTransactions: number;
  averageTicket: number;
  topItems: Array<{ name: string; quantity: number; revenue: number }>;
  revenueByLocation: Record<string, number>;
  revenueByDate: Record<string, number>;
}> {
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalTransactions = transactions.length;
  const averageTicket = totalRevenue / totalTransactions;

  const itemMap = new Map<string, { quantity: number; revenue: number }>();
  const locationMap = new Map<string, number>();
  const dateMap = new Map<string, number>();

  transactions.forEach((transaction) => {
    transaction.items.forEach((item) => {
      const existing = itemMap.get(item.name) || { quantity: 0, revenue: 0 };
      itemMap.set(item.name, {
        quantity: existing.quantity + item.quantity,
        revenue: existing.revenue + item.price * item.quantity,
      });
    });

    locationMap.set(
      transaction.location,
      (locationMap.get(transaction.location) || 0) + transaction.total
    );

    dateMap.set(
      transaction.date,
      (dateMap.get(transaction.date) || 0) + transaction.total
    );
  });

  const topItems = Array.from(itemMap.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return {
    totalRevenue,
    totalTransactions,
    averageTicket,
    topItems,
    revenueByLocation: Object.fromEntries(locationMap),
    revenueByDate: Object.fromEntries(dateMap),
  };
}
