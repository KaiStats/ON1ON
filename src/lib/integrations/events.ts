export interface EventData {
  id: string;
  name: string;
  date: string;
  location: string;
  expectedAttendance: number;
  category: string;
  permitRequired: boolean;
  potentialRevenue: number;
}

export async function getVegasEvents(
  startDate: string,
  endDate: string
): Promise<EventData[]> {
  try {
    console.log('Fetching Vegas events from', startDate, 'to', endDate);
    return getMockEvents();
  } catch (error) {
    console.error('Error fetching events:', error);
    return getMockEvents();
  }
}

function getMockEvents(): EventData[] {
  return [
    {
      id: '1',
      name: 'First Friday Arts District',
      date: '2024-02-02',
      location: 'Arts District, Las Vegas',
      expectedAttendance: 5000,
      category: 'Arts & Culture',
      permitRequired: true,
      potentialRevenue: 1200,
    },
    {
      id: '2',
      name: 'Downtown Summer Series',
      date: '2024-02-15',
      location: 'Downtown Las Vegas',
      expectedAttendance: 3000,
      category: 'Music',
      permitRequired: true,
      potentialRevenue: 950,
    },
    {
      id: '3',
      name: 'Food Truck Festival',
      date: '2024-02-20',
      location: 'Craig Ranch Regional Park',
      expectedAttendance: 8000,
      category: 'Food & Dining',
      permitRequired: true,
      potentialRevenue: 2100,
    },
    {
      id: '4',
      name: 'Vegas Valley Comic Con',
      date: '2024-02-25',
      location: 'Las Vegas Convention Center',
      expectedAttendance: 15000,
      category: 'Entertainment',
      permitRequired: true,
      potentialRevenue: 3500,
    },
    {
      id: '5',
      name: 'Fremont Street Experience',
      date: '2024-02-28',
      location: 'Fremont Street',
      expectedAttendance: 10000,
      category: 'Entertainment',
      permitRequired: false,
      potentialRevenue: 1800,
    },
  ];
}

export function rankEventOpportunities(
  events: EventData[],
  truckType: string,
  currentLocation: string
): Array<EventData & { score: number; reason: string }> {
  return events
    .map((event) => {
      let score = 0;
      const reasons: string[] = [];

      score += event.expectedAttendance / 100;
      reasons.push(`${event.expectedAttendance} expected attendees`);

      if (event.category === 'Food & Dining') {
        score += 30;
        reasons.push('Food-focused event');
      }

      if (event.permitRequired) {
        score -= 10;
        reasons.push('Permit required');
      } else {
        reasons.push('No permit needed');
      }

      if (event.location.includes(currentLocation)) {
        score += 20;
        reasons.push('Near your usual location');
      }

      const potentialPerAttendee = event.potentialRevenue / event.expectedAttendance;
      score += potentialPerAttendee * 1000;

      return {
        ...event,
        score: Math.round(score),
        reason: reasons.join(', '),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export async function scrapeEventCalendars(): Promise<EventData[]> {
  console.log('Scraping event calendars...');

  const sources = [
    'https://www.lvcva.com/events',
    'https://www.vegas.com/events',
    'https://lasvegassun.com/events',
  ];

  console.log('Would scrape from:', sources);

  return getMockEvents();
}

export function calculateEventROI(
  event: EventData,
  costs: {
    permit: number;
    travel: number;
    staff: number;
    supplies: number;
  }
): {
  grossRevenue: number;
  totalCosts: number;
  netProfit: number;
  roi: number;
  breakEvenAttendees: number;
} {
  const totalCosts = Object.values(costs).reduce((sum, cost) => sum + cost, 0);
  const grossRevenue = event.potentialRevenue;
  const netProfit = grossRevenue - totalCosts;
  const roi = totalCosts > 0 ? (netProfit / totalCosts) * 100 : 0;

  const avgRevenuePerAttendee = grossRevenue / event.expectedAttendance;
  const breakEvenAttendees = Math.ceil(totalCosts / avgRevenuePerAttendee);

  return {
    grossRevenue,
    totalCosts,
    netProfit,
    roi: Math.round(roi),
    breakEvenAttendees,
  };
}
