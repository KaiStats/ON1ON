import { useState } from 'react';
import { Bell, Plus, Trash2, Edit2, Mail, Smartphone, Calendar, Clock, AlertCircle } from 'lucide-react';

interface Reminder {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  reminderDays: number;
  reminderMethod: 'email' | 'sms' | 'both';
  enabled: boolean;
  recurring: boolean;
  recurringInterval?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: 'high' | 'medium' | 'low';
}

export default function ReminderSystem() {
  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: '1',
      title: 'Health Permit Renewal',
      description: 'Southern Nevada Health District mobile food permit expires',
      dueDate: '2026-12-31',
      reminderDays: 30,
      reminderMethod: 'both',
      enabled: true,
      recurring: true,
      recurringInterval: 'yearly',
      priority: 'high',
    },
    {
      id: '2',
      title: 'Fire Extinguisher Inspection',
      description: 'Annual fire extinguisher inspection and certification',
      dueDate: '2026-06-15',
      reminderDays: 14,
      reminderMethod: 'email',
      enabled: true,
      recurring: true,
      recurringInterval: 'yearly',
      priority: 'high',
    },
    {
      id: '3',
      title: 'Business License Renewal',
      description: 'Clark County business license expires',
      dueDate: '2026-11-30',
      reminderDays: 21,
      reminderMethod: 'both',
      enabled: true,
      recurring: true,
      recurringInterval: 'yearly',
      priority: 'high',
    },
    {
      id: '4',
      title: 'Insurance Policy Review',
      description: 'General liability insurance policy expires',
      dueDate: '2026-09-01',
      reminderDays: 30,
      reminderMethod: 'email',
      enabled: true,
      recurring: true,
      recurringInterval: 'yearly',
      priority: 'medium',
    },
    {
      id: '5',
      title: 'Vehicle Registration',
      description: 'Food truck vehicle registration renewal',
      dueDate: '2026-08-15',
      reminderDays: 14,
      reminderMethod: 'sms',
      enabled: true,
      recurring: true,
      recurringInterval: 'yearly',
      priority: 'medium',
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const toggleReminder = (id: string) => {
    setReminders(
      reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const getPriorityColor = (priority: string) => {
    if (priority === 'high') return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300';
    if (priority === 'medium') return 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300';
    return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300';
  };

  const getStatusColor = (daysUntil: number) => {
    if (daysUntil < 0) return 'text-red-600 dark:text-red-400';
    if (daysUntil <= 7) return 'text-orange-600 dark:text-orange-400';
    if (daysUntil <= 30) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-green-600 dark:text-green-400';
  };

  const upcomingReminders = reminders.filter((r) => {
    const daysUntil = getDaysUntilDue(r.dueDate);
    return r.enabled && daysUntil <= r.reminderDays && daysUntil >= 0;
  });

  const overdueReminders = reminders.filter((r) => {
    const daysUntil = getDaysUntilDue(r.dueDate);
    return r.enabled && daysUntil < 0;
  });

  return (
    <div className="space-y-6">
      {/* Alert Banner for Upcoming/Overdue */}
      {(upcomingReminders.length > 0 || overdueReminders.length > 0) && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-amber-900 dark:text-amber-100 mb-2">Action Required</h3>
              {overdueReminders.length > 0 && (
                <p className="text-sm text-amber-800 dark:text-amber-200 mb-1">
                  <strong>{overdueReminders.length}</strong> overdue item{overdueReminders.length !== 1 ? 's' : ''} need immediate attention
                </p>
              )}
              {upcomingReminders.length > 0 && (
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>{upcomingReminders.length}</strong> upcoming reminder{upcomingReminders.length !== 1 ? 's' : ''} in the next {Math.max(...upcomingReminders.map((r) => r.reminderDays))} days
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Reminders</h3>
          </div>
          <p className="text-3xl font-bold">{reminders.length}</p>
          <p className="text-sm opacity-75 mt-1">{reminders.filter((r) => r.enabled).length} active</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Overdue</h3>
          </div>
          <p className="text-3xl font-bold">{overdueReminders.length}</p>
          <p className="text-sm opacity-75 mt-1">need attention</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Upcoming</h3>
          </div>
          <p className="text-3xl font-bold">{upcomingReminders.length}</p>
          <p className="text-sm opacity-75 mt-1">in next 30 days</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Recurring</h3>
          </div>
          <p className="text-3xl font-bold">{reminders.filter((r) => r.recurring).length}</p>
          <p className="text-sm opacity-75 mt-1">auto-renewing</p>
        </div>
      </div>

      {/* Add Reminder Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">All Reminders</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Add Reminder
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border-2 border-blue-200 dark:border-blue-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Create New Reminder</h3>
          <form className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  placeholder="e.g., Health Permit Renewal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description
              </label>
              <textarea
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                rows={3}
                placeholder="Add details about this reminder..."
              ></textarea>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Remind Me
                </label>
                <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                  <option value="7">7 days before</option>
                  <option value="14">14 days before</option>
                  <option value="30">30 days before</option>
                  <option value="60">60 days before</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Method
                </label>
                <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                  <option value="both">Email & SMS</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Priority
                </label>
                <select className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Create Reminder
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-medium text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reminders List */}
      <div className="space-y-4">
        {reminders.map((reminder) => {
          const daysUntil = getDaysUntilDue(reminder.dueDate);
          const isOverdue = daysUntil < 0;
          const isUpcoming = daysUntil <= reminder.reminderDays && daysUntil >= 0;

          return (
            <div
              key={reminder.id}
              className={`bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 border-l-4 ${
                isOverdue
                  ? 'border-red-600'
                  : isUpcoming
                  ? 'border-yellow-600'
                  : 'border-green-600'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {reminder.title}
                    </h3>
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getPriorityColor(reminder.priority)}`}>
                      {reminder.priority.toUpperCase()}
                    </span>
                    {reminder.recurring && (
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        RECURRING
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{reminder.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleReminder(reminder.id)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      reminder.enabled
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {reminder.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteReminder(reminder.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Due Date</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {new Date(reminder.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Days Until</p>
                    <p className={`text-sm font-semibold ${getStatusColor(daysUntil)}`}>
                      {isOverdue ? `${Math.abs(daysUntil)} days overdue` : `${daysUntil} days`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {reminder.reminderMethod === 'email' && <Mail className="w-4 h-4 text-slate-400" />}
                  {reminder.reminderMethod === 'sms' && <Smartphone className="w-4 h-4 text-slate-400" />}
                  {reminder.reminderMethod === 'both' && (
                    <>
                      <Mail className="w-4 h-4 text-slate-400" />
                      <Smartphone className="w-4 h-4 text-slate-400" />
                    </>
                  )}
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Notification</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {reminder.reminderMethod === 'both' ? 'Email & SMS' : reminder.reminderMethod.toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Remind At</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {reminder.reminderDays} days before
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
