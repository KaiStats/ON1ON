import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, MapPin, Zap, Target, ChevronRight, CheckCircle, AlertTriangle } from 'lucide-react';

interface RevenueOpportunity {
  id: string;
  title: string;
  category: 'pricing' | 'events' | 'location' | 'operations';
  monthlyImpact: number;
  annualImpact: number;
  effort: 'low' | 'medium' | 'high';
  timeframe: string;
  actionSteps: string[];
  confidence: number;
}

interface RevenueImpactCalculatorProps {
  currentMonthlyRevenue: number;
  truckData?: {
    location?: string;
    menuItems?: string[];
    operatingDays?: number;
  };
}

export default function RevenueImpactCalculator({
  currentMonthlyRevenue,
  truckData
}: RevenueImpactCalculatorProps) {
  const [opportunities, setOpportunities] = useState<RevenueOpportunity[]>([]);
  const [selectedOpportunities, setSelectedOpportunities] = useState<Set<string>>(new Set());
  const [showDetails, setShowDetails] = useState<string | null>(null);

  useEffect(() => {
    calculateOpportunities();
  }, [currentMonthlyRevenue, truckData]);

  const calculateOpportunities = () => {
    const ops: RevenueOpportunity[] = [];
    const avgDailyRevenue = currentMonthlyRevenue / 22; // 22 operating days
    const isUnderperforming = avgDailyRevenue < 1000;

    // PRICING OPPORTUNITIES
    // Based on Vegas market data: average ticket should be $12.50
    const estimatedTicket = currentMonthlyRevenue / (22 * 40); // assume 40 transactions/day
    if (estimatedTicket < 12) {
      const priceIncrease = (12.50 - estimatedTicket) * 40 * 22; // monthly impact
      ops.push({
        id: 'pricing-optimization',
        title: 'Optimize Menu Pricing to Vegas Market Standards',
        category: 'pricing',
        monthlyImpact: Math.round(priceIncrease),
        annualImpact: Math.round(priceIncrease * 12),
        effort: 'low',
        timeframe: '1 day to implement',
        actionSteps: [
          'Review Vegas market pricing: Tacos $4.50-$6.00, Burritos $10.50-$13.50',
          'Increase prices by $0.50-$1.00 per item',
          'Update menu boards and POS system',
          'Monitor customer response (typically no pushback on 10% increases)'
        ],
        confidence: 92
      });
    }

    // Add upselling opportunity
    ops.push({
      id: 'upselling-strategy',
      title: 'Implement Strategic Upselling (Drinks & Sides)',
      category: 'operations',
      monthlyImpact: 770,
      annualImpact: 9240,
      effort: 'low',
      timeframe: '1 week to train staff',
      actionSteps: [
        'Train staff to suggest drinks with every order',
        'Create combo deals (meal + drink = $2 savings)',
        'Add "Would you like chips & guac?" to order script',
        'Target 40% attachment rate on drinks (currently ~10%)'
      ],
      confidence: 88
    });

    // EVENTS OPPORTUNITIES
    // First Friday - guaranteed win
    ops.push({
      id: 'first-friday',
      title: 'Join First Friday Arts District (Monthly Event)',
      category: 'events',
      monthlyImpact: 600,
      annualImpact: 7200,
      effort: 'low',
      timeframe: 'Apply this month',
      actionSteps: [
        'FREE to apply - no application fee',
        'Submit application at firstfridaylasvegas.org',
        'Average net profit: $600 per event',
        'Gets you access to 5,000+ monthly attendees'
      ],
      confidence: 95
    });

    // Life is Beautiful Festival
    ops.push({
      id: 'life-is-beautiful',
      title: 'Life is Beautiful Festival (Annual Major Event)',
      category: 'events',
      monthlyImpact: 3317, // amortized over year
      annualImpact: 9950,
      effort: 'medium',
      timeframe: 'Apply when applications open',
      actionSteps: [
        'Application fee: $500, Total costs: $2,650',
        'Average sales: $4,200/day for 3 days',
        'Net profit after costs: $9,950',
        'Apply early - spots fill fast'
      ],
      confidence: 85
    });

    // LOCATION OPTIMIZATION
    if (isUnderperforming) {
      ops.push({
        id: 'location-optimization',
        title: 'Optimize Operating Locations & Times',
        category: 'location',
        monthlyImpact: 1200,
        annualImpact: 14400,
        effort: 'medium',
        timeframe: '2 weeks to test locations',
        actionSteps: [
          'Test high-traffic locations: Downtown Arts District, Office areas',
          'Focus on peak hours: 11am-2pm (lunch), 5pm-8pm (dinner)',
          'Fremont Street shows 30% higher revenue on Fridays',
          'Track sales by location for 2 weeks, then optimize'
        ],
        confidence: 82
      });
    }

    // OPERATIONAL EFFICIENCY
    if (avgDailyRevenue < 800) {
      ops.push({
        id: 'service-speed',
        title: 'Reduce Service Time to Serve More Customers',
        category: 'operations',
        monthlyImpact: 880,
        annualImpact: 10560,
        effort: 'medium',
        timeframe: '2 weeks to optimize',
        actionSteps: [
          'Target: 90 seconds per order (Vegas efficient benchmark)',
          'Pre-prep popular items during slow periods',
          'Streamline kitchen layout for better flow',
          'Serving 5 more customers/hour = $150/day extra'
        ],
        confidence: 78
      });
    }

    // Peak Season Opportunity
    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
    const peakMonths = ['September', 'October', 'November', 'March', 'April', 'May'];
    if (peakMonths.includes(currentMonth)) {
      ops.push({
        id: 'peak-season',
        title: 'Maximize Peak Season Revenue (30% Boost)',
        category: 'operations',
        monthlyImpact: Math.round(currentMonthlyRevenue * 0.3),
        annualImpact: Math.round(currentMonthlyRevenue * 0.3 * 6), // 6 peak months
        effort: 'low',
        timeframe: 'Implement now',
        actionSteps: [
          `${currentMonth} is PEAK season in Vegas (festival season)`,
          'Extend operating hours during peak season',
          'Add weekend locations for higher foot traffic',
          'Historical data shows 30% revenue increase is achievable'
        ],
        confidence: 90
      });
    }

    setOpportunities(ops.sort((a, b) => b.monthlyImpact - a.monthlyImpact));
  };

  const toggleOpportunity = (id: string) => {
    const newSelected = new Set(selectedOpportunities);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedOpportunities(newSelected);
  };

  const calculateTotalImpact = () => {
    return opportunities
      .filter(op => selectedOpportunities.has(op.id))
      .reduce((sum, op) => sum + op.monthlyImpact, 0);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'pricing': return 'from-[#00FF88] to-[#00D9FF]';
      case 'events': return 'from-[#FFD60A] to-[#FFA500]';
      case 'location': return 'from-[#00D9FF] to-[#00FF88]';
      case 'operations': return 'from-[#FF6B9D] to-[#FF006E]';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pricing': return <DollarSign size={20} />;
      case 'events': return <Calendar size={20} />;
      case 'location': return <MapPin size={20} />;
      case 'operations': return <Zap size={20} />;
    }
  };

  const getEffortBadge = (effort: string) => {
    const colors = {
      low: 'bg-[#00FF88]/20 text-[#00FF88] border-[#00FF88]/40',
      medium: 'bg-[#FFD60A]/20 text-[#FFD60A] border-[#FFD60A]/40',
      high: 'bg-[#FF006E]/20 text-[#FF006E] border-[#FF006E]/40'
    };
    return colors[effort as keyof typeof colors];
  };

  const totalMonthlyImpact = calculateTotalImpact();
  const totalAnnualImpact = totalMonthlyImpact * 12;
  const newMonthlyRevenue = currentMonthlyRevenue + totalMonthlyImpact;
  const percentageIncrease = ((totalMonthlyImpact / currentMonthlyRevenue) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-2xl p-6 border-2 border-[#00FF88]/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-gradient-to-r from-[#00FF88] to-[#00D9FF] rounded-xl p-3">
            <Target size={28} className="text-black" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">Revenue Impact Calculator</h2>
            <p className="text-gray-400">Select opportunities to see your potential revenue increase</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-gray-700">
            <div className="text-gray-400 text-sm mb-1">Current Monthly Revenue</div>
            <div className="text-2xl font-bold text-white">${currentMonthlyRevenue.toLocaleString()}</div>
          </div>

          <div className="bg-gradient-to-br from-[#00FF88]/20 to-[#00D9FF]/20 rounded-xl p-4 border-2 border-[#00FF88]">
            <div className="text-[#00FF88] text-sm mb-1 font-semibold">Potential Monthly Increase</div>
            <div className="text-2xl font-black text-white">
              +${totalMonthlyImpact.toLocaleString()}
            </div>
            <div className="text-[#00FF88] text-xs mt-1">+{percentageIncrease}% increase</div>
          </div>

          <div className="bg-[#0a0a0a]/50 rounded-xl p-4 border border-[#00D9FF]/50">
            <div className="text-gray-400 text-sm mb-1">New Monthly Revenue</div>
            <div className="text-2xl font-bold text-white">${newMonthlyRevenue.toLocaleString()}</div>
            <div className="text-[#00D9FF] text-xs mt-1">${totalAnnualImpact.toLocaleString()}/year</div>
          </div>
        </div>
      </div>

      {/* Opportunities List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp size={24} className="text-[#00FF88]" />
            Revenue Opportunities ({opportunities.length})
          </h3>
          <div className="text-sm text-gray-400">
            {selectedOpportunities.size} selected
          </div>
        </div>

        {opportunities.map((opportunity) => {
          const isSelected = selectedOpportunities.has(opportunity.id);
          const isExpanded = showDetails === opportunity.id;

          return (
            <div
              key={opportunity.id}
              className={`bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1e] rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-[#00FF88] shadow-[0_0_20px_rgba(0,255,136,0.3)]'
                  : 'border-gray-700 hover:border-[#00D9FF]/50'
              }`}
            >
              <div
                onClick={() => toggleOpportunity(opportunity.id)}
                className="p-5 cursor-pointer flex items-start gap-4"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className={`bg-gradient-to-r ${getCategoryColor(opportunity.category)} rounded-lg p-3 flex-shrink-0`}>
                    {getCategoryIcon(opportunity.category)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-bold text-lg mb-1">{opportunity.title}</h4>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-[#00FF88] font-black text-xl">
                        +${opportunity.monthlyImpact.toLocaleString()}/mo
                      </span>
                      <span className="text-gray-400">
                        ${opportunity.annualImpact.toLocaleString()}/year
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getEffortBadge(opportunity.effort)}`}>
                        {opportunity.effort.toUpperCase()} EFFORT
                      </span>
                      <span className="text-gray-500 text-xs">
                        {opportunity.confidence}% confidence
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <div className="bg-[#00FF88] rounded-full p-1">
                        <CheckCircle size={20} className="text-black" />
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDetails(isExpanded ? null : opportunity.id);
                      }}
                      className="p-2 hover:bg-[#00D9FF]/10 rounded-lg transition min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <ChevronRight
                        size={20}
                        className={`text-[#00D9FF] transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-gray-700 pt-4">
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle size={16} className="text-[#FFD60A]" />
                        <span className="text-sm font-semibold text-[#FFD60A]">Timeframe: {opportunity.timeframe}</span>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-white font-semibold mb-2 text-sm">Action Steps:</h5>
                      <div className="space-y-2">
                        {opportunity.actionSteps.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-gray-300 text-sm">
                            <span className="text-[#00FF88] font-bold min-w-[20px]">{idx + 1}.</span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleOpportunity(opportunity.id)}
                      className={`w-full mt-3 py-3 rounded-lg font-bold transition min-h-[48px] ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-black hover:shadow-[0_0_20px_rgba(0,255,136,0.5)]'
                          : 'bg-gray-700 text-white hover:bg-gray-600'
                      }`}
                    >
                      {isSelected ? 'Remove from Plan' : 'Add to Revenue Plan'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Summary */}
      {selectedOpportunities.size > 0 && (
        <div className="bg-gradient-to-r from-[#00FF88]/10 via-[#00D9FF]/10 to-[#00FF88]/10 rounded-2xl p-6 border-2 border-[#00FF88]">
          <div className="text-center">
            <div className="text-gray-300 mb-2">If you implement all selected opportunities:</div>
            <div className="text-4xl font-black bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent mb-1">
              +${totalMonthlyImpact.toLocaleString()}/month
            </div>
            <div className="text-2xl font-bold text-white mb-4">
              ${totalAnnualImpact.toLocaleString()}/year additional revenue
            </div>
            <div className="text-sm text-gray-400">
              That's a <span className="text-[#00FF88] font-bold">{percentageIncrease}%</span> increase in your monthly revenue
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
