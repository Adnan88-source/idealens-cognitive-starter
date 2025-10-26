import OpenAI from 'openai';
import { z } from 'zod';

// Zod schemas for response validation
const MarketInsightSchema = z.object({
  marketSize: z.string().optional(),
  growthRate: z.string().optional(),
  competitionLevel: z.enum(['low', 'medium', 'high']).optional(),
  targetAudience: z.string().optional(),
  keyTrends: z.array(z.string()).optional(),
});

const RiskFactorSchema = z.object({
  risk: z.string(),
  severity: z.enum(['low', 'medium', 'high']),
  mitigation: z.string().optional(),
});

const RecommendationSchema = z.object({
  title: z.string(),
  description: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
  timeframe: z.string().optional(),
});

const IdeaAnalysisResponseSchema = z.object({
  ideaSummary: z.string(),
  marketInsights: MarketInsightSchema,
  competitiveAdvantage: z.string().optional(),
  riskFactors: z.array(RiskFactorSchema),
  recommendations: z.array(RecommendationSchema),
  confidenceScore: z.enum(['high', 'medium', 'low']),
  businessModel: z.string().optional(),
  monetizationStrategy: z.string().optional(),
  nextSteps: z.array(z.string()).optional(),
});

export type IdeaAnalysisResponse = z.infer<typeof IdeaAnalysisResponseSchema>;

export class LLMService {
  private openai: OpenAI;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  private buildPrompt(query: string, marketData?: any): string {
    const marketContext = marketData ?
      `\nMarket Data Context:\n${JSON.stringify(marketData, null, 2)}` : '';

    return `You are an expert startup advisor and market analyst. Analyze the following startup idea and provide comprehensive insights.

Startup Idea: ${query}
${marketContext}

Please provide a detailed analysis covering:
1. A concise summary of the idea
2. Market insights including size, growth, and competition
3. Potential competitive advantages
4. Key risk factors with severity levels
5. Actionable recommendations with priorities
6. Confidence level in the idea's potential
7. Suggested business model
8. Monetization strategy
9. Next steps for validation

Format your response as a JSON object with the following structure:
{
  "ideaSummary": "Brief description of the idea",
  "marketInsights": {
    "marketSize": "Estimated market size",
    "growthRate": "Market growth rate",
    "competitionLevel": "low|medium|high",
    "targetAudience": "Primary target customers",
    "keyTrends": ["trend1", "trend2"]
  },
  "competitiveAdvantage": "What makes this idea unique",
  "riskFactors": [
    {
      "risk": "Description of risk",
      "severity": "low|medium|high",
      "mitigation": "How to address this risk"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "Detailed recommendation",
      "priority": "high|medium|low",
      "timeframe": "Suggested timeline"
    }
  ],
  "confidenceScore": "high|medium|low",
  "businessModel": "Suggested business model",
  "monetizationStrategy": "How to generate revenue",
  "nextSteps": ["step1", "step2", "step3"]
}

Be specific, data-driven, and provide actionable insights. Consider current market trends and realistic business potential.`;
  }

  async analyzeIdea(
    query: string,
    marketData?: any,
    retries: number = 3
  ): Promise<IdeaAnalysisResponse> {
    const maxRetries = retries;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const prompt = this.buildPrompt(query, marketData);

        const response = await this.openai.chat.completions.create({
          model: "gpt-4-turbo-preview",
          messages: [
            {
              role: "system",
              content: "You are an expert startup advisor and market analyst providing structured JSON responses."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000,
          response_format: { type: "json_object" },
          timeout: 30000, // 30 seconds
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
          throw new Error('Empty response from OpenAI');
        }

        // Parse and validate the response
        const parsedResponse = JSON.parse(content);
        const validatedResponse = IdeaAnalysisResponseSchema.parse(parsedResponse);

        return validatedResponse;

      } catch (error) {
        attempt++;
        console.error(`LLM API attempt ${attempt} failed:`, error);

        if (attempt >= maxRetries) {
          if (error instanceof z.ZodError) {
            throw new Error(`Invalid response format: ${error.message}`);
          }
          throw new Error(`LLM analysis failed after ${maxRetries} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }

        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error(`Failed after ${maxRetries} attempts`);
  }

  async validateResponse(response: any): Promise<boolean> {
    try {
      IdeaAnalysisResponseSchema.parse(response);
      return true;
    } catch (error) {
      console.error('Response validation failed:', error);
      return false;
    }
  }

  async generateInsightSummary(analysis: IdeaAnalysisResponse): Promise<string> {
    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "Create a concise, compelling summary of the startup analysis for a founder."
          },
          {
            role: "user",
            content: `Create a 2-3 sentence summary of this analysis: ${JSON.stringify(analysis)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 150,
        timeout: 10000,
      });

      return response.choices[0]?.message?.content || 'Analysis summary unavailable';
    } catch (error) {
      console.error('Failed to generate insight summary:', error);
      return 'Unable to generate summary';
    }
  }

  // Rate limiting helper
  private lastCallTime = 0;
  private minCallInterval = 1000; // 1 second between calls

  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastCallTime;

    if (timeSinceLastCall < this.minCallInterval) {
      const delay = this.minCallInterval - timeSinceLastCall;
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    this.lastCallTime = Date.now();
  }

  async analyzeIdeaWithRateLimit(query: string, marketData?: any): Promise<IdeaAnalysisResponse> {
    await this.enforceRateLimit();
    return this.analyzeIdea(query, marketData);
  }
}

// Singleton instance
export const llmService = new LLMService();