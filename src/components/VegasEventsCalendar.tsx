import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { Calendar, Users, DollarSign, MapPin, Filter, Search, TrendingUp } from 'lucide-react';

interface VegasEvent {
  id: string;
  name: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  attendance: number;
  revenue_opportunity_min: number;
  revenue_opportunity_max: number;
  permits_required: string[];
  booking_deadline: string | null;
  notes: string;
  event_type: 'convention' | 'festival' | 'sporting' | 'concert' | 'other';
}

export default function VegasEventsCalendar() {
  const [events, setEvents] = useState<VegasEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<VegasEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'revenue' | 'attendance'>('date');

  useEffect(() => {
    async function fetchEvents() {
      try {
        const { supabase } = await import('../lib/supabase');
        const { data, error } = await supabase
          .from('vegas_events')
          .select('*')
          .order('event_date', { ascending: true });

        if (error) throw error;
        setEvents(data || []);
        setFilteredEvents(data || []);
      } catch (err) {
        console.error('Error fetching events:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  useEffect(() => {
    let filtered = [...events];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (event) =>
          event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          event.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter((event) => event.event_type === filterType);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
      } else if (sortBy === 'revenue') {
        return b.revenue_opportunity_max - a.revenue_opportunity_max;
      } else {
        return b.attendance - a.attendance;
      }
    });

    setFilteredEvents(filtered);
  }, [searchTerm, filterType, sortBy, events]);

  const eventTypeColors = {
    convention: 'bg-blue-100 text-blue-800 border-blue-300',
    festival: 'bg-purple-100 text-purple-800 border-purple-300',
    sporting: 'bg-green-100 text-green-800 border-green-300',
    concert: 'bg-pink-100 text-pink-800 border-pink-300',
    other: 'bg-slate-100 text-slate-800 border-slate-300',
  };

  const totalRevenuePotential = filteredEvents.reduce(
    (sum, event) => sum + event.revenue_opportunity_max,
    0
  );

  const totalAttendance = filteredEvents.reduce((sum, event) => sum + event.attendance, 0);

  if (loading) {
    return (
      <div className="w-full h-96 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Events</h3>
          </div>
          <p className="text-3xl font-bold">{filteredEvents.length}</p>
          <p className="text-sm opacity-75 mt-1">opportunities in 2026</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Revenue Potential</h3>
          </div>
          <p className="text-3xl font-bold">${(totalRevenuePotential / 1000).toFixed(0)}K</p>
          <p className="text-sm opacity-75 mt-1">maximum opportunity</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8" />
            <h3 className="text-sm font-medium opacity-90">Total Attendance</h3>
          </div>
          <p className="text-3xl font-bold">{(totalAttendance / 1000000).toFixed(1)}M</p>
          <p className="text-sm opacity-75 mt-1">expected attendees</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search events or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="pl-10 pr-8 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Types</option>
              <option value="convention">Conventions</option>
              <option value="festival">Festivals</option>
              <option value="sporting">Sporting Events</option>
              <option value="concert">Concerts</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Sort */}
          <div className="relative">
            <TrendingUp className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'revenue' | 'attendance')}
              className="pl-10 pr-8 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="date">Sort by Date</option>
              <option value="revenue">Sort by Revenue</option>
              <option value="attendance">Sort by Attendance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Attendance
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Booking
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filteredEvents.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{event.name}</p>
                      <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded border ${eventTypeColors[event.event_type]}`}>
                        {event.event_type}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {format(parseISO(event.event_date), 'MMM d, yyyy')}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                      {event.start_time} - {event.end_time}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
                      <Users className="w-4 h-4 text-purple-600" />
                      {event.attendance.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-semibold">
                      <DollarSign className="w-4 h-4" />
                      ${event.revenue_opportunity_min}-${event.revenue_opportunity_max}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {event.booking_deadline ? (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        new Date(event.booking_deadline) < new Date()
                          ? 'bg-red-100 text-red-800'
                          : new Date(event.booking_deadline) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {format(parseISO(event.booking_deadline), 'MMM d')}
                      </span>
                    ) : (
                      <span className="text-slate-400">N/A</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No events found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
