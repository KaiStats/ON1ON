import Anthropic from '@anthropic-ai/sdk';
import { VisionAnalysis } from './types';

export class ClaudeVisionService {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async analyzePhotos(photos: File[]): Promise<VisionAnalysis> {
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
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            ...imageContents,
            {
              type: 'text',
              text: `Analyze these food truck/catering business photos. For each item visible:

1. Identify the item name and category (equipment, ingredient, supply, etc.)
2. Estimate market value in USD
3. Provide confidence score (0-1)

Return a JSON object with this structure:
{
  "items": [
    {"name": "item name", "category": "category", "estimatedValue": 0, "confidence": 0.0}
  ],
  "overallConfidence": 0.0,
  "photoQuality": "excellent|good|fair|poor",
  "notes": "any observations"
}`,
            },
          ],
        },
      ],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    const parsed = this.parseClaudeResponse(textContent.text);

    return {
      itemsDetected: parsed.items,
      overallConfidence: parsed.overallConfidence,
      metadata: {
        photoQuality: parsed.photoQuality,
        itemsCount: parsed.items.length,
        analysisTimestamp: new Date().toISOString(),
      },
    };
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

  private parseClaudeResponse(text: string): {
    items: Array<{ name: string; category: string; estimatedValue: number; confidence: number }>;
    overallConfidence: number;
    photoQuality: string;
  } {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        items: parsed.items || [],
        overallConfidence: parsed.overallConfidence || 0.5,
        photoQuality: parsed.photoQuality || 'fair',
      };
    } catch (error) {
      console.error('Failed to parse Claude response:', error);
      return {
        items: [],
        overallConfidence: 0.3,
        photoQuality: 'poor',
      };
    }
  }
}
