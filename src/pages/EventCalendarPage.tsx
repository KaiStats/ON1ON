import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Calendar, MapPin, Users, DollarSign, Star, Filter,
  ChevronLeft, ChevronRight, Lock, Tag,
  CheckCircle, Zap
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface CalendarEvent {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  location: string;
  zone: string;
  expectedAttendance: number;
  opportunityScore: number;
  revenuePotential: number;
  category: 'Sports' | 'Convention' | 'Festival' | 'Community' | 'Academic' | 'Concert';
  description: string;
  interested: boolean;
}

type SortField = 'opportunityScore' | 'date' | 'revenuePotential';
type ZoneFilter = 'all' | string;
type CategoryFilter = 'all' | CalendarEvent['category'];

const DEMO_EVENTS: CalendarEvent[] = [
  {
    id: '1',
    name: 'Las Vegas Grand Prix (F1)',
    date: '2026-11-19',
    endDate: '2026-11-21',
    location: 'Las Vegas Strip Street Circuit',
    zone: 'The Strip',
    expectedAttendance: 315000,
    opportunityScore: 98,
    revenuePotential: 7500,
    category: 'Sports',
    description: 'Formula 1 race weekend with massive foot traffic across the Strip. Premium pricing opportunity with international crowd.',
    interested: false,
  },
  {
    id: '2',
    name: 'Raiders vs Chiefs — Sunday Night',
    date: '2026-12-14',
    location: 'Allegiant Stadium',
    zone: 'The Strip',
    expectedAttendance: 65000,
    opportunityScore: 91,
    revenuePotential: 4800,
    category: 'Sports',
    description: 'Prime AFC West rivalry game. Tailgate crowds arrive 4+ hours before kickoff. High demand for quick-serve items.',
    interested: false,
  },
  {
    id: '3',
    name: 'CES 2026',
    date: '2026-01-06',
    endDate: '2026-01-09',
    location: 'Las Vegas Convention Center',
    zone: 'Airport/Convention',
    expectedAttendance: 180000,
    opportunityScore: 95,
    revenuePotential: 6000,
    category: 'Convention',
    description: 'World\'s largest tech trade show. 4-day event with massive lunch rush demand. Tech-savvy crowd willing to pay premium.',
    interested: false,
  },
  {
    id: '4',
    name: 'First Friday Arts District',
    date: '2026-12-06',
    location: '18b Arts District, Downtown',
    zone: 'Downtown DTLV',
    expectedAttendance: 25000,
    opportunityScore: 88,
    revenuePotential: 3200,
    category: 'Community',
    description: 'Monthly arts and culture event. Diverse, food-friendly crowd. Multiple food truck zones available. Arrive by 4PM.',
    interested: false,
  },
  {
    id: '5',
    name: 'UNLV Homecoming Weekend',
    date: '2026-10-18',
    location: 'UNLV Campus',
    zone: 'UNLV/Medical',
    expectedAttendance: 30000,
    opportunityScore: 82,
    revenuePotential: 2800,
    category: 'Academic',
    description: 'Homecoming game + tailgate + alumni events. Student-friendly pricing works well. All-day opportunity.',
    interested: false,
  },
  {
    id: '6',
    name: 'Summerlin Holiday Parade & Festival',
    date: '2026-12-07',
    location: 'Downtown Summerlin',
    zone: 'Summerlin',
    expectedAttendance: 15000,
    opportunityScore: 75,
    revenuePotential: 2200,
    category: 'Community',
    description: 'Family-oriented holiday event. Hot cocoa, churros, and comfort food sell well. Kids menu is a must.',
    interested: false,
  },
  {
    id: '7',
    name: 'Henderson Farmers Market',
    date: '2026-11-08',
    location: 'Water Street District',
    zone: 'Henderson',
    expectedAttendance: 5000,
    opportunityScore: 68,
    revenuePotential: 1400,
    category: 'Community',
    description: 'Weekly Saturday market. Health-conscious crowd. Breakfast and brunch items perform best.',
    interested: false,
  },
  {
    id: '8',
    name: 'Electric Daisy Carnival (EDC)',
    date: '2026-05-15',
    endDate: '2026-05-17',
    location: 'Las Vegas Motor Speedway',
    zone: 'The Strip',
    expectedAttendance: 170000,
    opportunityScore: 94,
    revenuePotential: 5500,
    category: 'Festival',
    description: 'Massive 3-day electronic music festival. Late-night food demand peaks 12AM–4AM. High-energy grab-and-go items.',
    interested: false,
  },
  {
    id: '9',
    name: 'iHeartRadio Music Festival',
    date: '2026-09-19',
    endDate: '2026-09-20',
    location: 'T-Mobile Arena',
    zone: 'The Strip',
    expectedAttendance: 40000,
    opportunityScore: 85,
    revenuePotential: 3600,
    category: 'Concert',
    description: 'Major concert event drawing diverse crowd. Premium positioning near venue entrances. Pre-show rush 4PM–7PM.',
    interested: false,
  },
  {
    id: '10',
    name: 'SEMA Show 2026',
    date: '2026-11-03',
    endDate: '2026-11-06',
    location: 'Las Vegas Convention Center',
    zone: 'Airport/Convention',
    expectedAttendance: 160000,
    opportunityScore: 92,
    revenuePotential: 5800,
    category: 'Convention',
    description: 'Automotive aftermarket trade show. 4-day event, heavy lunch demand. Blue-collar crowd prefers hearty portions.',
    interested: false,
  },
];

const ALL_ZONES = ['The Strip', 'Downtown DTLV', 'Summerlin', 'Henderson', 'UNLV/Medical', 'Airport/Convention'];
const ALL_CATEGORIES: CalendarEvent['category'][] = ['Sports', 'Convention', 'Festival', 'Community', 'Academic', 'Concert'];

function getScoreBadgeColor(score: number): string {
  if (score >= 90) return 'bg-green-500/20 text-green-400';
  if (score >= 80) return 'bg-amber-500/20 text-amber-400';
  if (score >= 70) return 'bg-orange-500/20 text-orange-400';
  return 'bg-gray-500/20 text-gray-400';
}

function getCategoryColor(category: CalendarEvent['category']): string {
  const colors: Record<CalendarEvent['category'], string> = {
    Sports: 'bg-blue-500/20 text-blue-400',
    Convention: 'bg-purple-500/20 text-purple-400',
    Festival: 'bg-pink-500/20 text-pink-400',
    Community: 'bg-green-500/20 text-green-400',
    Academic: 'bg-cyan-500/20 text-cyan-400',
    Concert: 'bg-rose-500/20 text-rose-400',
  };
  return colors[category];
}

function getThisWeekendRange(): { start: Date; end: Date } {
  const now = new Date();
  const day = now.getDay();
  const daysUntilFriday = (5 - day + 7) % 7 || 7;
  const friday = new Date(now);
  friday.setDate(now.getDate() + (day <= 5 ? daysUntilFriday : 0));
  friday.setHours(0, 0, 0, 0);
  if (day >= 5) {
    friday.setDate(now.getDate() - (day === 6 ? 1 : 2));
  }
  const sunday = new Date(friday);
  sunday.setDate(friday.getDate() + 2);
  sunday.setHours(23, 59, 59, 999);
  return { start: friday, end: sunday };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export default function EventCalendarPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [events, setEvents] = useState<CalendarEvent[]>(DEMO_EVENTS);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortBy, setSortBy] = useState<SortField>('opportunityScore');
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const toggleInterested = (id: string) => {
    setEvents((prev) => prev.map((e) => e.id === id ? { ...e, interested: !e.interested } : e));
  };

  const filteredEvents = useMemo(() => {
    let filtered = [...events];

    if (zoneFilter !== 'all') {
      filtered = filtered.filter((e) => e.zone === zoneFilter);
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((e) => e.category === categoryFilter);
    }
    if (weekendOnly) {
      const { start, end } = getThisWeekendRange();
      filtered = filtered.filter((e) => {
        const d = new Date(e.date);
        return d >= start && d <= end;
      });
    }
    if (selectedDate) {
      filtered = filtered.filter((e) => {
        if (e.endDate) {
          return e.date <= selectedDate && e.endDate >= selectedDate;
        }
        return e.date === selectedDate;
      });
    }

    filtered.sort((a, b) => {
      if (sortBy === 'opportunityScore') return b.opportunityScore - a.opportunityScore;
      if (sortBy === 'date') return new Date(a.date).getTime() - new Date(b.date).getTime();
      return b.revenuePotential - a.revenuePotential;
    });

    return filtered;
  }, [events, zoneFilter, categoryFilter, sortBy, weekendOnly, selectedDate]);

  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(calendarYear, calendarMonth);
    const firstDay = getFirstDayOfMonth(calendarYear, calendarMonth);
    const days: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [calendarYear, calendarMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((event) => {
      const start = new Date(event.date);
      const end = event.endDate ? new Date(event.endDate) : start;
      const current = new Date(start);
      while (current <= end) {
        const key = current.toISOString().split('T')[0];
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(event);
        current.setDate(current.getDate() + 1);
      }
    });
    return map;
  }, [events]);

  const prevMonth = () => {
    if (calendarMonth === 0) { setCalendarMonth(11); setCalendarYear((y) => y - 1); }
    else setCalendarMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (calendarMonth === 11) { setCalendarMonth(0); setCalendarYear((y) => y + 1); }
    else setCalendarMonth((m) => m + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-md mx-auto px-6">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
            <p className="text-gray-400 mb-6">Sign in to access the Las Vegas Event Calendar and opportunity scoring.</p>
            <button onClick={() => navigate('/login')} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Sign In
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Calendar className="w-6 h-6 text-orange-400" />
            </div>
            <h1 className="text-3xl font-bold text-white">Event Calendar</h1>
          </div>
          <p className="text-gray-400">Las Vegas events with food truck opportunity scoring</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <button onClick={prevMonth} className="text-gray-400 hover:text-white transition-colors p-1">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="text-white font-semibold">
                {monthNames[calendarMonth]} {calendarYear}
              </h3>
              <button onClick={nextMonth} className="text-gray-400 hover:text-white transition-colors p-1">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map((d) => (
                <div key={d} className="text-center text-xs text-gray-500 font-medium py-1">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (day === null) return <div key={`empty-${idx}`} />;
                const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayEvents = eventsByDate.get(dateStr) || [];
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === new Date().toISOString().split('T')[0];

                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                    className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                      isSelected
                        ? 'bg-orange-500 text-white'
                        : isToday
                          ? 'bg-gray-800 text-orange-400 font-bold'
                          : dayEvents.length > 0
                            ? 'bg-gray-800/50 text-white hover:bg-gray-800'
                            : 'text-gray-500 hover:bg-gray-800/30'
                    }`}
                  >
                    {day}
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5 mt-0.5">
                        {dayEvents.slice(0, 3).map((_, i) => (
                          <div key={i} className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-orange-400'}`} />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="w-full mt-3 text-xs text-orange-400 hover:text-orange-300 transition-colors"
              >
                Clear date filter
              </button>
            )}
          </div>

          {/* Events List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => { setWeekendOnly(!weekendOnly); setSelectedDate(null); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  weekendOnly ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                This Weekend
              </button>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showFilters ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                Filters
              </button>

              <div className="flex items-center gap-1 ml-auto">
                <span className="text-xs text-gray-500">Sort:</span>
                {([
                  { key: 'opportunityScore' as SortField, label: 'Score' },
                  { key: 'date' as SortField, label: 'Date' },
                  { key: 'revenuePotential' as SortField, label: 'Revenue' },
                ]).map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setSortBy(s.key)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg transition-colors ${
                      sortBy === s.key ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {showFilters && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-2 block">Zone</label>
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  >
                    <option value="all">All Zones</option>
                    {ALL_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-2 block">Category</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
                    className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  >
                    <option value="all">All Categories</option>
                    {ALL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Results count */}
            <div className="text-sm text-gray-500">
              {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} found
              {selectedDate && <span> on {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
              {weekendOnly && <span> this weekend</span>}
            </div>

            {/* Event Cards */}
            {filteredEvents.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
                <Calendar className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-400">No events match your filters.</p>
                <button
                  onClick={() => { setZoneFilter('all'); setCategoryFilter('all'); setWeekendOnly(false); setSelectedDate(null); }}
                  className="text-orange-400 text-sm mt-2 hover:text-orange-300 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <h4 className="text-white font-semibold">{event.name}</h4>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
                            {event.category}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 mb-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(event.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {event.endDate && ` – ${new Date(event.endDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            {event.zone}
                          </span>
                        </div>

                        <p className="text-gray-400 text-sm mb-3 line-clamp-2">{event.description}</p>

                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <div>
                            <span className="text-gray-500 text-xs block">Attendance</span>
                            <span className="text-white font-medium flex items-center gap-1">
                              <Users className="w-3 h-3 text-gray-500" />
                              {event.expectedAttendance.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 text-xs block">Revenue Potential</span>
                            <span className="text-green-400 font-medium flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              {event.revenuePotential.toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => toggleInterested(event.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ml-auto ${
                              event.interested
                                ? 'bg-orange-500/20 text-orange-400'
                                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                            }`}
                          >
                            {event.interested ? <CheckCircle className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
                            {event.interested ? 'Interested' : 'Mark Interest'}
                          </button>
                        </div>
                      </div>

                      {/* Score Badge */}
                      <div className="flex-shrink-0 text-center">
                        <div className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center ${getScoreBadgeColor(event.opportunityScore)}`}>
                          <span className="text-lg font-bold">{event.opportunityScore}</span>
                        </div>
                        <span className="text-[10px] text-gray-500 mt-1 block">Score</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
