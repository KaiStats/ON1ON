import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ShieldAlert,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  Server,
  Database,
  Wifi,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  UserPlus,
  CreditCard,
  BarChart3,
} from 'lucide-react';

const ADMIN_EMAIL_PATTERN = /@on1on\.live$/;

interface CohortData {
  cohort: string;
  active: number;
  churned: number;
  reactivated: number;
}

interface UnitEconomics {
  segment: string;
  ltv: number;
  cac: number;
  margin: number;
  paybackMonths: number;
}

interface SubscriptionData {
  name: string;
  value: number;
  color: string;
}

interface RevenueByPeriod {
  period: string;
  mrr: number;
  arr: number;
}

interface RecentSignup {
  id: string;
  email: string;
  truckName: string;
  plan: string;
  date: string;
  status: 'active' | 'trial' | 'pending';
}

interface ChurnMetric {
  month: string;
  rate: number;
  recovered: number;
}

const cohortData: CohortData[] = [
  { cohort: 'Jan 2025', active: 42, churned: 8, reactivated: 3 },
  { cohort: 'Feb 2025', active: 56, churned: 6, reactivated: 5 },
  { cohort: 'Mar 2025', active: 71, churned: 9, reactivated: 4 },
  { cohort: 'Apr 2025', active: 85, churned: 7, reactivated: 6 },
  { cohort: 'May 2025', active: 98, churned: 5, reactivated: 8 },
  { cohort: 'Jun 2025', active: 112, churned: 4, reactivated: 7 },
];

const unitEconomics: UnitEconomics[] = [
  { segment: 'Starter', ltv: 564, cac: 45, margin: 82, paybackMonths: 1.0 },
  { segment: 'Pro', ltv: 2646, cac: 120, margin: 78, paybackMonths: 0.8 },
  { segment: 'Enterprise', ltv: 9522, cac: 350, margin: 85, paybackMonths: 0.9 },
];

const subscriptionData: SubscriptionData[] = [
  { name: 'Starter', value: 145, color: '#f59e0b' },
  { name: 'Pro', value: 89, color: '#f97316' },
  { name: 'Enterprise', value: 23, color: '#ea580c' },
  { name: 'Free Trial', value: 67, color: '#94a3b8' },
];

const revenueByPeriod: RevenueByPeriod[] = [
  { period: 'Jan', mrr: 12400, arr: 148800 },
  { period: 'Feb', mrr: 14200, arr: 170400 },
  { period: 'Mar', mrr: 16800, arr: 201600 },
  { period: 'Apr', mrr: 19500, arr: 234000 },
  { period: 'May', mrr: 22100, arr: 265200 },
  { period: 'Jun', mrr: 25800, arr: 309600 },
];

const recentSignups: RecentSignup[] = [
  { id: '1', email: 'vegas.tacos@gmail.com', truckName: 'Vegas Tacos Express', plan: 'Pro', date: '2025-06-15', status: 'active' },
  { id: '2', email: 'strip.bbq@outlook.com', truckName: 'Strip BBQ Co', plan: 'Starter', date: '2025-06-14', status: 'trial' },
  { id: '3', email: 'neon.bowls@gmail.com', truckName: 'Neon Bowl House', plan: 'Enterprise', date: '2025-06-14', status: 'active' },
  { id: '4', email: 'desert.dogs@yahoo.com', truckName: 'Desert Dog Stand', plan: 'Starter', date: '2025-06-13', status: 'pending' },
  { id: '5', email: 'fusion.wheels@gmail.com', truckName: 'Fusion on Wheels', plan: 'Pro', date: '2025-06-12', status: 'active' },
];

const churnMetrics: ChurnMetric[] = [
  { month: 'Jan', rate: 5.2, recovered: 1.8 },
  { month: 'Feb', rate: 4.8, recovered: 2.1 },
  { month: 'Mar', rate: 4.1, recovered: 2.4 },
  { month: 'Apr', rate: 3.6, recovered: 2.9 },
  { month: 'May', rate: 3.2, recovered: 3.1 },
  { month: 'Jun', rate: 2.8, recovered: 3.4 },
];

const systemHealth = [
  { name: 'API Uptime', value: 99.97, icon: Server, status: 'healthy' as const },
  { name: 'Database', value: 99.99, icon: Database, status: 'healthy' as const },
  { name: 'CDN', value: 99.95, icon: Wifi, status: 'healthy' as const },
  { name: 'AI Engine', value: 98.5, icon: Activity, status: 'warning' as const },
];

function StatCard({ title, value, change, changeType, icon: Icon }: {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ElementType;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-orange-50 rounded-lg">
          <Icon className="w-5 h-5 text-orange-600" />
        </div>
        <span className={`flex items-center text-sm font-medium ${changeType === 'positive' ? 'text-green-600' : 'text-red-500'}`}>
          {changeType === 'positive' ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
          {change}
        </span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{title}</p>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'cohorts' | 'economics' | 'churn'>('overview');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user?.email || !ADMIN_EMAIL_PATTERN.test(user.email)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-red-100 max-w-md text-center">
            <ShieldAlert className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to view admin analytics. This page is restricted to ON1ON administrators.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const tabs = [
    { id: 'overview' as const, label: 'Overview' },
    { id: 'cohorts' as const, label: 'Cohort Health' },
    { id: 'economics' as const, label: 'Unit Economics' },
    { id: 'churn' as const, label: 'Churn Analysis' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Analytics</h1>
          <p className="text-gray-500 mt-1">Platform health, growth, and business metrics</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Monthly Recurring Revenue" value="$25,800" change="+16.7%" changeType="positive" icon={DollarSign} />
          <StatCard title="Total Users" value="324" change="+12.3%" changeType="positive" icon={Users} />
          <StatCard title="New Signups (30d)" value="47" change="+8.2%" changeType="positive" icon={UserPlus} />
          <StatCard title="Churn Rate" value="2.8%" change="-0.4%" changeType="positive" icon={TrendingUp} />
        </div>

        {/* System Health */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-orange-500" />
            System Health
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {systemHealth.map((item) => (
              <div key={item.name} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                <item.icon className={`w-5 h-5 ${item.status === 'healthy' ? 'text-green-500' : 'text-amber-500'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className={`text-xs ${item.status === 'healthy' ? 'text-green-600' : 'text-amber-600'}`}>
                    {item.value}% uptime
                    {item.status === 'warning' && <AlertTriangle className="w-3 h-3 inline ml-1" />}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-lg p-1 shadow-sm border border-gray-100 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Revenue & Subscriptions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Area Chart */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-orange-500" />
                  Revenue by Period
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueByPeriod}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="period" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip  />
                    <Legend />
                    <Area type="monotone" dataKey="mrr" name="MRR" stroke="#f97316" fill="#fed7aa" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Active Subscriptions Pie Chart */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-orange-500" />
                  Active Subscriptions by Plan
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={subscriptionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {subscriptionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Signups Table */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-orange-500" />
                Recent Signups
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Truck Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Plan</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSignups.map((signup) => (
                      <tr key={signup.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{signup.truckName}</td>
                        <td className="py-3 px-4 text-gray-600">{signup.email}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            signup.plan === 'Enterprise' ? 'bg-orange-100 text-orange-700' :
                            signup.plan === 'Pro' ? 'bg-amber-100 text-amber-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {signup.plan}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{signup.date}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            signup.status === 'active' ? 'bg-green-100 text-green-700' :
                            signup.status === 'trial' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {signup.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cohorts' && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-orange-500" />
              User Cohort Health
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={cohortData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="cohort" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="active" name="Active" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="churned" name="Churned" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reactivated" name="Reactivated" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'economics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {unitEconomics.map((seg) => (
                <div key={seg.segment} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">{seg.segment}</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">LTV</span>
                      <span className="font-semibold text-gray-900">${seg.ltv.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">CAC</span>
                      <span className="font-semibold text-gray-900">${seg.cac}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">LTV:CAC Ratio</span>
                      <span className="font-semibold text-green-600">{(seg.ltv / seg.cac).toFixed(1)}x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">Gross Margin</span>
                      <span className="font-semibold text-gray-900">{seg.margin}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 text-sm">Payback Period</span>
                      <span className="font-semibold text-gray-900">{seg.paybackMonths} mo</span>
                    </div>
                    <div className="mt-3 w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${seg.margin}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'churn' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Churn Rate Trend</h3>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={churnMetrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `${v}%`} />
                  <Tooltip  />
                  <Legend />
                  <Area type="monotone" dataKey="rate" name="Churn Rate" stroke="#ef4444" fill="#fecaca" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="recovered" name="Recovery Rate" stroke="#22c55e" fill="#bbf7d0" fillOpacity={0.4} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
                <p className="text-3xl font-bold text-red-500">2.8%</p>
                <p className="text-sm text-gray-500 mt-1">Current Monthly Churn</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
                <p className="text-3xl font-bold text-green-500">3.4%</p>
                <p className="text-sm text-gray-500 mt-1">Recovery Rate</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
                <p className="text-3xl font-bold text-orange-500">$1,240</p>
                <p className="text-sm text-gray-500 mt-1">Revenue at Risk</p>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
