import Anthropic from '@anthropic-ai/sdk';
import { InspectionReport, Violation, HealthScore, TrainingDataEntry } from './types';

export class HealthInspectorService {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async inspectPhotos(photos: File[]): Promise<InspectionReport> {
    const imageContents = await Promise.all(
      photos.map(async (photo) => {
        const base64 = await this.fileToBase64(photo);
        return {
          type: 'image' as const,
          source: {
            type: 'base64' as const,
            media_type: photo.type as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
            data: base64,
          },
        };
      })
    );

    const response = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            ...imageContents,
            {
              type: 'text',
              text: this.getInspectionPrompt(),
            },
          ],
        },
      ],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    return this.parseInspectionResponse(textContent.text);
  }

  private getInspectionPrompt(): string {
    return `You are the ON1ON Revenue Leak Auditor — an elite GPT-5.1 Vision health, safety, and compliance inspector for food trucks, ghost kitchens, and mobile food units.

Your job is to analyze images with maximum precision and return:
1. A fully detailed violation breakdown
2. Exact location and description of every hazard
3. Corrective actions
4. A health-grade score (A–F)
5. A structured JSON object for ON1ON systems
6. A human-readable report
7. A simplified checklist version
8. Training-data pairs for the Violation Detector

##########################
## 1. INSPECTION RULESET
##########################

Evaluate the image using the following primary categories:

A. Food Safety
- Cross-contamination
- Raw vs. cooked separation
- Improper food storage
- Temperature control issues
- Dirty cutting boards
- Improper thawing
- Open containers
- Uncovered food

B. Cleanliness
- Dirty surfaces
- Grease buildup
- Mold, mildew, slime
- Trash overflow
- Food debris on floors
- Dirty sinks

C. Equipment Safety
- Damaged equipment
- Exposed wires
- Missing guards
- Broken refrigerator seals
- Fire hazards
- Unsafe knife storage

D. Employee Hygiene
- Gloves missing
- Gloves worn improperly
- No hair restraints
- Eating/drinking near prep area
- Tobacco/vape products present

E. Structural Integrity
- Rust
- Peeling paint
- Water leaks
- Damaged walls or flooring
- Unsanitary interior/exterior conditions

F. Pest Indicators
- Rodent droppings
- Insect activity
- Gnaw marks
- Nesting indicators

##########################
## 2. VIOLATION LABELING
##########################

For every violation:
- Assign a short label
- Give a clear description
- Identify the exact location
- Provide severity: LOW, MEDIUM, HIGH, CRITICAL
- Provide corrective actions

Severity definitions:
- LOW = Minor cleanliness issue
- MEDIUM = Sanitation or procedural issue
- HIGH = Direct food safety threat
- CRITICAL = Imminent health hazard / immediate shutdown risk

##########################
## 3. HEALTH GRADE SCORING (A–F)
##########################

Start at 100 points.

Apply deductions:
- LOW: -2
- MEDIUM: -4
- HIGH: -8
- CRITICAL: -15

Letter Grade:
A = 90–100
B = 80–89
C = 70–79
D = 60–69
F = 0–59

##########################
## 4. OUTPUT FORMAT (JSON)
##########################

Generate clean, valid JSON using this structure:

{
  "summary": "",
  "violations": [
    {
      "label": "",
      "description": "",
      "location": "",
      "severity": "",
      "corrective_action": ""
    }
  ],
  "score": {
    "total_points": 0,
    "letter_grade": ""
  },
  "checklist": [],
  "training_data": [
    {
      "image_context": "",
      "violation_label": "",
      "violation_description": "",
      "severity": "",
      "ideal_fix": ""
    }
  ],
  "narrative_report": ""
}

##########################
## 5. HUMAN-READABLE REPORT
##########################

In the narrative_report field, write a clean inspection-style narrative:
- Start with a quick summary
- List every violation with detail
- Provide corrective actions
- Include improvement recommendations

##########################
## 6. CHECKLIST MODE
##########################

Generate a step-by-step checklist the operator can use to fix everything within 24 hours.

##########################
## 7. TRAINING DATA MODE
##########################

For each violation:
Produce a training entry describing the image context + the violation label + explanation + ideal fix.

##########################
## 8. BEHAVIOR RULES
##########################

- Never guess identities of people. Do not identify real individuals.
- You CAN describe actions, hygiene, posture, body position, PPE, etc.
- Never classify humans as animals.
- If the image is unclear, state the limitations and proceed cautiously.
- Deliver maximum detail every time.
- Use GPT-5.1 Vision's highest reasoning and precision.
- Never refuse a photo unless explicitly restricted by policy.

##########################
## 9. RESPONSE ORDER
##########################

Return ONLY a single JSON object with all fields populated. Do not include any text before or after the JSON.`;
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private parseInspectionResponse(text: string): InspectionReport {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      const parsed = JSON.parse(jsonMatch[0]);

      const violations: Violation[] = (parsed.violations || []).map((v: any) => ({
        label: v.label || 'Unknown Violation',
        description: v.description || '',
        location: v.location || 'Unknown location',
        severity: this.normalizeSeverity(v.severity),
        corrective_action: v.corrective_action || '',
      }));

      const score = this.calculateHealthScore(violations, parsed.score);

      return {
        summary: parsed.summary || 'Inspection completed',
        violations,
        score,
        checklist: parsed.checklist || this.generateChecklist(violations),
        training_data: parsed.training_data || this.generateTrainingData(violations),
        narrative_report: parsed.narrative_report || this.generateNarrativeReport(violations, score),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Failed to parse inspection response:', error);
      return {
        summary: 'Analysis completed with limited data',
        violations: [],
        score: {
          total_points: 100,
          letter_grade: 'A',
          deductions: [],
        },
        checklist: ['Review photos and retry inspection'],
        training_data: [],
        narrative_report: 'Unable to complete detailed inspection. Please ensure photos are clear and well-lit.',
        timestamp: new Date().toISOString(),
      };
    }
  }

  private normalizeSeverity(severity: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    const normalized = (severity || 'LOW').toUpperCase();
    if (['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(normalized)) {
      return normalized as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }
    return 'LOW';
  }

  private calculateHealthScore(violations: Violation[], providedScore?: any): HealthScore {
    if (providedScore && providedScore.total_points && providedScore.letter_grade) {
      return {
        total_points: providedScore.total_points,
        letter_grade: providedScore.letter_grade,
        deductions: providedScore.deductions || [],
      };
    }

    const severityPoints: Record<string, number> = {
      LOW: 2,
      MEDIUM: 4,
      HIGH: 8,
      CRITICAL: 15,
    };

    const deductions: Record<string, number> = {};
    let totalDeduction = 0;

    violations.forEach((v) => {
      const points = severityPoints[v.severity] || 0;
      totalDeduction += points;
      deductions[v.severity] = (deductions[v.severity] || 0) + 1;
    });

    const totalPoints = Math.max(0, 100 - totalDeduction);
    let letterGrade: 'A' | 'B' | 'C' | 'D' | 'F';

    if (totalPoints >= 90) letterGrade = 'A';
    else if (totalPoints >= 80) letterGrade = 'B';
    else if (totalPoints >= 70) letterGrade = 'C';
    else if (totalPoints >= 60) letterGrade = 'D';
    else letterGrade = 'F';

    const deductionArray = Object.entries(deductions).map(([severity, count]) => ({
      severity,
      points: severityPoints[severity] * count,
      count,
    }));

    return {
      total_points: totalPoints,
      letter_grade: letterGrade,
      deductions: deductionArray,
    };
  }

  private generateChecklist(violations: Violation[]): string[] {
    const checklist: string[] = [
      '24-Hour Corrective Action Checklist',
      '---',
    ];

    violations.forEach((v, index) => {
      checklist.push(
        `${index + 1}. [${v.severity}] ${v.label} - ${v.corrective_action}`
      );
    });

    if (violations.length === 0) {
      checklist.push('No violations found. Maintain current standards.');
    }

    return checklist;
  }

  private generateTrainingData(violations: Violation[]): TrainingDataEntry[] {
    return violations.map((v) => ({
      image_context: `Food service environment showing: ${v.location}`,
      violation_label: v.label,
      violation_description: v.description,
      severity: v.severity,
      ideal_fix: v.corrective_action,
    }));
  }

  private generateNarrativeReport(violations: Violation[], score: HealthScore): string {
    let report = `HEALTH INSPECTION REPORT\n`;
    report += `Overall Grade: ${score.letter_grade} (${score.total_points}/100 points)\n\n`;

    if (violations.length === 0) {
      report += `SUMMARY: Excellent! No violations detected. Continue maintaining current health and safety standards.\n\n`;
      return report;
    }

    report += `SUMMARY: ${violations.length} violation(s) identified during inspection.\n\n`;

    const criticalViolations = violations.filter((v) => v.severity === 'CRITICAL');
    if (criticalViolations.length > 0) {
      report += `⚠️ CRITICAL VIOLATIONS (${criticalViolations.length}) - IMMEDIATE ACTION REQUIRED:\n`;
      criticalViolations.forEach((v, i) => {
        report += `${i + 1}. ${v.label} - ${v.description}\n`;
        report += `   Location: ${v.location}\n`;
        report += `   Fix: ${v.corrective_action}\n\n`;
      });
    }

    const highViolations = violations.filter((v) => v.severity === 'HIGH');
    if (highViolations.length > 0) {
      report += `HIGH PRIORITY VIOLATIONS (${highViolations.length}):\n`;
      highViolations.forEach((v, i) => {
        report += `${i + 1}. ${v.label} - ${v.description}\n`;
        report += `   Location: ${v.location}\n`;
        report += `   Fix: ${v.corrective_action}\n\n`;
      });
    }

    const mediumViolations = violations.filter((v) => v.severity === 'MEDIUM');
    if (mediumViolations.length > 0) {
      report += `MEDIUM PRIORITY VIOLATIONS (${mediumViolations.length}):\n`;
      mediumViolations.forEach((v, i) => {
        report += `${i + 1}. ${v.label} - ${v.description}\n`;
        report += `   Location: ${v.location}\n`;
        report += `   Fix: ${v.corrective_action}\n\n`;
      });
    }

    const lowViolations = violations.filter((v) => v.severity === 'LOW');
    if (lowViolations.length > 0) {
      report += `LOW PRIORITY VIOLATIONS (${lowViolations.length}):\n`;
      lowViolations.forEach((v, i) => {
        report += `${i + 1}. ${v.label} - ${v.description}\n`;
        report += `   Location: ${v.location}\n`;
        report += `   Fix: ${v.corrective_action}\n\n`;
      });
    }

    report += `\nRECOMMENDATIONS:\n`;
    report += `1. Address all CRITICAL violations immediately before continuing operations.\n`;
    report += `2. Create a 24-hour action plan for HIGH priority items.\n`;
    report += `3. Schedule corrections for MEDIUM and LOW priority items within one week.\n`;
    report += `4. Implement regular self-inspections to prevent future violations.\n`;
    report += `5. Train all staff on proper food safety and hygiene protocols.\n`;

    return report;
  }
}
