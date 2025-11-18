import { analyzePhotos, generateExecutiveReport } from '../lib/openai';

export async function exampleAnalyzePhotos() {
  console.log('Starting GPT-4 Vision analysis...');

  const result = await analyzePhotos({
    menuPhotoUrl: 'https://example.com/menu.jpg',
    interiorPhotoUrl: 'https://example.com/interior.jpg',
    exteriorPhotoUrl: 'https://example.com/exterior.jpg',
    businessContext: {
      name: 'Tacos El Gordo',
      location: 'Las Vegas, NV',
      businessType: 'food truck',
    },
  });

  console.log('Analysis Results:');
  console.log('================');
  console.log(`Efficiency Score: ${result.efficiencyScore}/100`);
  console.log(`Confidence: ${Math.round(result.confidence * 100)}%`);
  console.log(`\nMenu Items Found: ${result.menuItems.length}`);

  result.menuItems.forEach((item, index) => {
    console.log(`  ${index + 1}. ${item.name} - $${item.price} (${item.category})`);
  });

  console.log(`\nRevenue Opportunities: ${result.revenueOpportunities.length}`);

  result.revenueOpportunities.forEach((opp, index) => {
    console.log(`\n  ${index + 1}. ${opp.issue}`);
    console.log(`     Priority: ${opp.priority} | Difficulty: ${opp.implementationDifficulty}`);
    console.log(`     Impact: $${opp.estimatedAnnualImpact.toLocaleString()}/year`);
    console.log(`     Recommendation: ${opp.recommendation}`);
  });

  console.log('\n\nGenerating Executive Report...');
  const report = await generateExecutiveReport(result);
  console.log('\nExecutive Report:');
  console.log('=================');
  console.log(report);

  return { result, report };
}

export async function exampleQuickAnalysis() {
  const result = await analyzePhotos({
    menuPhotoUrl: 'https://storage.example.com/menu.jpg',
    interiorPhotoUrl: 'https://storage.example.com/interior.jpg',
    exteriorPhotoUrl: 'https://storage.example.com/exterior.jpg',
  });

  const totalImpact = result.revenueOpportunities.reduce(
    (sum, opp) => sum + opp.estimatedAnnualImpact,
    0
  );

  return {
    efficiencyScore: result.efficiencyScore,
    menuItemsCount: result.menuItems.length,
    opportunitiesCount: result.revenueOpportunities.length,
    totalAnnualImpact: totalImpact,
    summary: result.summary,
    highPriorityOpportunities: result.revenueOpportunities.filter(
      (opp) => opp.priority === 'high'
    ),
  };
}
