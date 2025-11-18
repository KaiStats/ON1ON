import { VEGAS_MARKET_INTELLIGENCE } from '../data/vegasMarketIntelligence';

export function calculateApprovalScore(answers) {

  let score = 50; // Start at 50% base
  const feedback = [];
  const recommendations = [];

  // FACTOR 1: Insurance Amount & Certificate Type (Critical + RED FLAG)
  const hasWrongInsuranceType = answers.insuranceCertificateType && answers.insuranceCertificateType !== 'commercial-general';

  if (hasWrongInsuranceType) {
    score -= 20;
    feedback.push({
      type: 'negative',
      factor: 'Insurance',
      message: '🚨 RED FLAG: Wrong insurance certificate type (need Commercial General Liability)',
      impact: '-20%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'RED FLAG: Wrong insurance certificate type - must have Commercial General Liability',
      cost: '$100-300 to switch/amend',
      timeframe: '3-5 days',
      impact: '+20% approval odds',
      isRedFlag: true
    });
  }

  if (answers.insuranceAmount >= 2000000) {
    score += 20;
    feedback.push({
      type: 'positive',
      factor: 'Insurance',
      message: '✅ Insurance meets festival requirements ($2M+)',
      impact: '+20%'
    });
  } else if (answers.insuranceAmount >= 1000000) {
    score += 5;
    feedback.push({
      type: 'warning',
      factor: 'Insurance',
      message: '⚠️ Insurance adequate for basic permits, but festivals require $2M+',
      impact: '+5%'
    });
    recommendations.push({
      priority: 'high',
      issue: 'Increase insurance to $2M',
      cost: '$400-800/year additional',
      timeframe: '3-5 days',
      impact: '+15% approval odds'
    });
  } else {
    score -= 15;
    feedback.push({
      type: 'negative',
      factor: 'Insurance',
      message: '❌ Insurance below minimum requirements',
      impact: '-15%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'Increase insurance to $2M minimum',
      cost: '$400-1200/year',
      timeframe: '3-5 days',
      impact: '+35% approval odds'
    });
  }

  // FACTOR 2: Commissary Agreement (Required + RED FLAG)
  if (answers.hasCommissary) {
    score += 15;
    feedback.push({
      type: 'positive',
      factor: 'Commissary',
      message: '✅ Commissary agreement on file',
      impact: '+15%'
    });
  } else {
    score -= 25;
    feedback.push({
      type: 'negative',
      factor: 'Commissary',
      message: '🚨 RED FLAG: Missing commissary agreement (required in Clark County)',
      impact: '-25%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'RED FLAG: Missing commissary agreement - absolutely required for permit approval',
      cost: '$200 setup + $600/month',
      timeframe: '1 week',
      impact: '+40% approval odds',
      isRedFlag: true
    });
  }

  // FACTOR 3: Past Event Experience
  if (answers.pastEvents >= 10) {
    score += 15;
    feedback.push({
      type: 'positive',
      factor: 'Experience',
      message: '✅ Strong track record (10+ events)',
      impact: '+15%'
    });
  } else if (answers.pastEvents >= 5) {
    score += 10;
    feedback.push({
      type: 'positive',
      factor: 'Experience',
      message: '✅ Decent experience (5-9 events)',
      impact: '+10%'
    });
  } else if (answers.pastEvents >= 1) {
    score += 3;
    feedback.push({
      type: 'warning',
      factor: 'Experience',
      message: '⚠️ Limited experience (1-4 events)',
      impact: '+3%'
    });
    recommendations.push({
      priority: 'medium',
      issue: 'Build track record at smaller events first',
      cost: 'Free',
      timeframe: '2-3 months',
      impact: '+12% approval odds'
    });
  } else {
    feedback.push({
      type: 'warning',
      factor: 'Experience',
      message: '⚠️ No past event experience',
      impact: '0%'
    });
    recommendations.push({
      priority: 'high',
      issue: 'Start with 3-5 smaller events to build credibility',
      cost: 'Free',
      timeframe: '1-2 months',
      impact: '+10% approval odds'
    });
  }

  // FACTOR 4: Restaurant Proximity (CRITICAL RED FLAG)
  if (answers.restaurantDistance === '0-500ft') {
    score -= 25;
    feedback.push({
      type: 'negative',
      factor: 'Location',
      message: '🚨 RED FLAG: Operating within 500ft of brick-and-mortar restaurants',
      impact: '-25%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'RED FLAG: Must operate 500ft+ away from brick-and-mortar restaurants',
      cost: 'Free',
      timeframe: 'Immediate - Plan before applying',
      impact: '+25% approval odds',
      isRedFlag: true
    });
  } else if (answers.restaurantDistance === '500-1000ft') {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Location',
      message: '✅ Adequate distance from restaurants',
      impact: '+5%'
    });
  } else {
    score += 10;
    feedback.push({
      type: 'positive',
      factor: 'Location',
      message: '✅ Good distance from restaurants (1000ft+)',
      impact: '+10%'
    });
  }

  // FACTOR 5: Health Permit Status (RED FLAG if expired)
  if (answers.healthPermitStatus === 'current') {
    score += 10;
    feedback.push({
      type: 'positive',
      factor: 'Health Permit',
      message: '✅ Current health permit',
      impact: '+10%'
    });
  } else if (answers.healthPermitStatus === 'expired') {
    score -= 20;
    feedback.push({
      type: 'negative',
      factor: 'Health Permit',
      message: '🚨 RED FLAG: Expired health permit - automatic rejection',
      impact: '-20%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'RED FLAG: Expired health permit - renew immediately before applying',
      cost: '$450',
      timeframe: '14-21 days',
      impact: '+30% approval odds',
      isRedFlag: true
    });
  } else {
    score -= 15;
    feedback.push({
      type: 'negative',
      factor: 'Health Permit',
      message: '❌ No health permit on file',
      impact: '-15%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'Obtain health permit',
      cost: '$450',
      timeframe: '14-21 days',
      impact: '+25% approval odds'
    });
  }

  // FACTOR 6: Vehicle Registration (RED FLAG if incomplete docs)
  const hasIncompleteVehicleDocs = answers.vehicleDocsComplete === false;

  if (hasIncompleteVehicleDocs) {
    score -= 15;
    feedback.push({
      type: 'negative',
      factor: 'Registration',
      message: '🚨 RED FLAG: Incomplete vehicle registration documentation',
      impact: '-15%'
    });
    recommendations.push({
      priority: 'critical',
      issue: 'RED FLAG: Incomplete vehicle registration docs - must have title, registration, and inspection',
      cost: '$125',
      timeframe: '1-3 days',
      impact: '+15% approval odds',
      isRedFlag: true
    });
  } else if (answers.vehicleRegistration === 'current') {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Registration',
      message: '✅ Vehicle registration current',
      impact: '+5%'
    });
  } else {
    score -= 10;
    feedback.push({
      type: 'negative',
      factor: 'Registration',
      message: '❌ Vehicle registration issue',
      impact: '-10%'
    });
    recommendations.push({
      priority: 'high',
      issue: 'Update vehicle registration',
      cost: '$125',
      timeframe: '1-3 days',
      impact: '+15% approval odds'
    });
  }

  // FACTOR 7: Menu Documentation
  if (answers.hasMenuDocumentation) {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Documentation',
      message: '✅ Menu properly documented',
      impact: '+5%'
    });
  } else {
    recommendations.push({
      priority: 'low',
      issue: 'Document menu with photos and ingredient sources',
      cost: 'Free',
      timeframe: '1 day',
      impact: '+5% approval odds'
    });
  }

  // FACTOR 8: Staff Certifications & Business Entity (RED FLAG check)
  const hasWrongBusinessEntity = answers.businessEntity &&
    answers.businessEntity === 'sole-prop' &&
    answers.insuranceAmount >= 2000000;

  if (hasWrongBusinessEntity) {
    score -= 10;
    feedback.push({
      type: 'warning',
      factor: 'Business Structure',
      message: '⚠️ RED FLAG RISK: Sole Proprietorship with high-value operations - consider LLC for liability protection',
      impact: '-10%'
    });
    recommendations.push({
      priority: 'high',
      issue: 'RED FLAG RISK: Wrong business entity structure - form LLC for liability protection',
      cost: '$200-400 filing + $150/year',
      timeframe: '1-2 weeks',
      impact: '+10% approval odds + legal protection',
      isRedFlag: true
    });
  }

  if (answers.staffCertified) {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Staff',
      message: '✅ All staff have food handler cards',
      impact: '+5%'
    });
  } else {
    score -= 5;
    feedback.push({
      type: 'warning',
      factor: 'Staff',
      message: '⚠️ Staff missing food handler certifications',
      impact: '-5%'
    });
    recommendations.push({
      priority: 'medium',
      issue: 'Get food handler cards for all staff',
      cost: '$25 per person',
      timeframe: 'Same day (online)',
      impact: '+10% approval odds'
    });
  }

  // APPROVAL BOOSTERS (Optional extras that significantly improve odds)
  const approvalBoosters = [];

  // Booster 1: Photos showing exact setup location
  if (answers.hasSetupPhotos) {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Documentation',
      message: '🌟 BOOSTER: Setup location photos provided',
      impact: '+5%'
    });
    approvalBoosters.push({
      name: 'Setup Location Photos',
      impact: '+5%',
      status: 'included'
    });
  } else {
    recommendations.push({
      priority: 'low',
      issue: 'Add setup location photos for approval boost',
      cost: 'Free',
      timeframe: '1 hour',
      impact: '+5% approval odds',
      isBooster: true
    });
    approvalBoosters.push({
      name: 'Setup Location Photos',
      impact: '+5%',
      status: 'available'
    });
  }

  // Booster 2: Letters of support from event organizers
  if (answers.hasSupportLetters) {
    score += 8;
    feedback.push({
      type: 'positive',
      factor: 'Credibility',
      message: '🌟 BOOSTER: Support letters from past event organizers',
      impact: '+8%'
    });
    approvalBoosters.push({
      name: 'Event Organizer Support Letters',
      impact: '+8%',
      status: 'included'
    });
  } else if (answers.pastEvents >= 3) {
    recommendations.push({
      priority: 'low',
      issue: 'Request support letters from past event organizers',
      cost: 'Free',
      timeframe: '3-5 days',
      impact: '+8% approval odds',
      isBooster: true
    });
    approvalBoosters.push({
      name: 'Event Organizer Support Letters',
      impact: '+8%',
      status: 'available'
    });
  }

  // Booster 3: Proof of past successful events (already partially covered, enhance it)
  if (answers.hasEventProof && answers.pastEvents >= 5) {
    score += 5;
    feedback.push({
      type: 'positive',
      factor: 'Track Record',
      message: '🌟 BOOSTER: Documented proof of successful past events',
      impact: '+5%'
    });
    approvalBoosters.push({
      name: 'Documented Event Success Proof',
      impact: '+5%',
      status: 'included'
    });
  } else if (answers.pastEvents >= 3) {
    recommendations.push({
      priority: 'low',
      issue: 'Compile event success documentation (photos, reviews, receipts)',
      cost: 'Free',
      timeframe: '2-3 hours',
      impact: '+5% approval odds',
      isBooster: true
    });
    approvalBoosters.push({
      name: 'Documented Event Success Proof',
      impact: '+5%',
      status: 'available'
    });
  }

  // Booster 4: Premium insurance ($2M+ already tracked, add bonus for $3M+)
  if (answers.insuranceAmount >= 3000000) {
    score += 3;
    feedback.push({
      type: 'positive',
      factor: 'Insurance',
      message: '🌟 BOOSTER: Premium insurance coverage ($3M+)',
      impact: '+3%'
    });
    approvalBoosters.push({
      name: 'Premium Insurance ($3M+)',
      impact: '+3%',
      status: 'included'
    });
  } else if (answers.insuranceAmount >= 2000000) {
    approvalBoosters.push({
      name: 'Premium Insurance ($3M+)',
      impact: '+3%',
      status: 'available'
    });
  }

  // Booster 5: ALL staff certified (already tracked, ensure it's marked as booster)
  if (answers.staffCertified && answers.allStaffCertified) {
    approvalBoosters.push({
      name: 'All Staff Food Handler Certified',
      impact: '+5%',
      status: 'included'
    });
  } else if (answers.staffCertified) {
    approvalBoosters.push({
      name: 'All Staff Food Handler Certified',
      impact: 'Already included',
      status: 'included'
    });
  }

  // Booster 6: Detailed menu with ingredient sourcing (enhance existing check)
  if (answers.hasDetailedMenuWithSourcing) {
    score += 4;
    feedback.push({
      type: 'positive',
      factor: 'Documentation',
      message: '🌟 BOOSTER: Detailed menu with complete ingredient sourcing',
      impact: '+4%'
    });
    approvalBoosters.push({
      name: 'Detailed Menu with Ingredient Sourcing',
      impact: '+4%',
      status: 'included'
    });
  } else if (answers.hasMenuDocumentation) {
    recommendations.push({
      priority: 'low',
      issue: 'Add complete ingredient sourcing documentation to menu',
      cost: 'Free',
      timeframe: '2-3 hours',
      impact: '+4% approval odds',
      isBooster: true
    });
    approvalBoosters.push({
      name: 'Detailed Menu with Ingredient Sourcing',
      impact: '+4%',
      status: 'available'
    });
  }

  // Cap score at 0-100
  score = Math.max(0, Math.min(100, score));

  // Determine confidence level
  const confidence = calculateConfidence(answers, score);

  // Determine status
  let status, statusMessage, color;
  if (score >= 80) {
    status = 'strong';
    statusMessage = 'Strong - Apply with confidence';
    color = 'green';
  } else if (score >= 60) {
    status = 'decent';
    statusMessage = 'Decent - Fix 2-3 items first';
    color = 'yellow';
  } else {
    status = 'weak';
    statusMessage = 'Weak - Don\'t apply yet';
    color = 'red';
  }

  // Separate boosters from regular recommendations
  const boosterRecommendations = recommendations.filter(r => r.isBooster);
  const regularRecommendations = recommendations.filter(r => !r.isBooster);

  return {
    score,
    status,
    statusMessage,
    color,
    confidence,
    feedback,
    recommendations: regularRecommendations.sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }),
    approvalBoosters,
    boosterRecommendations,
    quickFixes: regularRecommendations.filter(r =>
      r.timeframe.includes('day') || r.cost === 'Free'
    ).slice(0, 3),
    estimatedTimeToReady: calculateTimeToReady(regularRecommendations)
  };
}

function calculateConfidence(answers, score) {
  // Higher confidence when we have complete information
  let confidence = 85;

  if (!answers.hasCommissary) confidence -= 10;
  if (answers.pastEvents === 0) confidence -= 5;
  if (answers.healthPermitStatus === 'none') confidence -= 5;

  return Math.max(60, confidence);
}

function calculateTimeToReady(recommendations) {
  const criticalRecs = recommendations.filter(r => r.priority === 'critical');

  if (criticalRecs.length === 0) return 'Ready now';
  if (criticalRecs.length === 1) return '1-2 weeks';
  if (criticalRecs.length === 2) return '2-3 weeks';
  return '3-4 weeks';
}

export default calculateApprovalScore;
