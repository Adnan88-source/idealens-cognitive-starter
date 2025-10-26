import { z } from 'zod';

// Schemas for trend data validation
const TrendDataSchema = z.object({
  timeline: z.string(),
  value: z.number(),
  formattedValue: z.string(),
  formattedTime: z.string(),
});

const RelatedQuerySchema = z.object({
  query: z.string(),
  value: z.string(),
  hasData: z.boolean(),
  link: z.string().optional(),
});

const GeographicDataSchema = z.object({
  geo: z.string(),
  value: z.string(),
  formattedValue: z.string(),
});

const MarketTrendResponseSchema = z.object({
  keyword: z.string(),
  average: z.number(),
  timeline: z.array(TrendDataSchema),
  relatedQueries: z.array(RelatedQuerySchema),
  geographicData: z.array(GeographicDataSchema),
  searchVolume: z.string().optional(),
  growthRate: z.string().optional(),
  seasonality: z.array(z.number()).optional(),
});

export type MarketTrendResponse = z.infer<typeof MarketTrendResponseSchema>;
export type RelatedQuery = z.infer<typeof RelatedQuerySchema>;
export type GeographicData = z.infer<typeof GeographicDataSchema>;

// Cache for trend data (in production, use Redis or database)
const trendCache = new Map<string, { data: MarketTrendResponse; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export class TrendsService {
  private apiKey: string;
  private baseUrl = 'https://serpapi.com/search.json';

  constructor() {
    this.apiKey = process.env.SERPAPI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('SERPAPI_API_KEY not found, trend analysis will be limited');
    }
  }

  private getCacheKey(keyword: string, timeframe: string, geo: string): string {
    return `${keyword}:${timeframe}:${geo}`;
  }

  private getCachedData(key: string): MarketTrendResponse | null {
    const cached = trendCache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    trendCache.delete(key);
    return null;
  }

  private setCacheData(key: string, data: MarketTrendResponse): void {
    trendCache.set(key, { data, timestamp: Date.now() });
  }

  async fetchGoogleTrends(
    keywords: string[],
    timeframe: string = 'today 12-m',
    geo: string = 'US'
  ): Promise<MarketTrendResponse[]> {
    if (!this.apiKey) {
      throw new Error('SERPAPI_API_KEY is required for trend analysis');
    }

    const results: MarketTrendResponse[] = [];

    for (const keyword of keywords) {
      try {
        const cacheKey = this.getCacheKey(keyword, timeframe, geo);
        const cached = this.getCachedData(cacheKey);

        if (cached) {
          results.push(cached);
          continue;
        }

        const trendData = await this.fetchSingleKeywordTrend(keyword, timeframe, geo);
        this.setCacheData(cacheKey, trendData);
        results.push(trendData);

        // Rate limiting - delay between requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to fetch trends for keyword "${keyword}":`, error);
        // Continue with other keywords even if one fails
      }
    }

    return results;
  }

  private async fetchSingleKeywordTrend(
    keyword: string,
    timeframe: string,
    geo: string
  ): Promise<MarketTrendResponse> {
    const params = new URLSearchParams({
      engine: 'google_trends',
      q: keyword,
      date: timeframe,
      geo: geo,
      api_key: this.apiKey,
    });

    const response = await fetch(`${this.baseUrl}?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000, // 15 seconds timeout
    });

    if (!response.ok) {
      throw new Error(`SerpApi request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`SerpApi error: ${data.error}`);
    }

    return this.parseTrendResponse(keyword, data);
  }

  private parseTrendResponse(keyword: string, data: any): MarketTrendResponse {
    const interestOverTime = data.interest_over_time?.timeline || [];
    const relatedQueries = data.related_queries?.rising || [];
    const geographicData = data.interest_by_region || [];

    const timeline = interestOverTime.map((item: any) => ({
      timeline: item.date || item.time,
      value: parseInt(item.value) || 0,
      formattedValue: item.value || '0',
      formattedTime: item.date || item.time,
    }));

    const related = relatedQueries.slice(0, 10).map((item: any) => ({
      query: item.query || item.top,
      value: item.value || item.interest,
      hasData: item.has_data || item.extracted_value > 0,
      link: item.link,
    }));

    const geographic = geographicData.slice(0, 20).map((item: any) => ({
      geo: item.geo || item.location,
      value: item.value || item.interest,
      formattedValue: item.value || item.interest,
    }));

    // Calculate metrics
    const values = timeline.map(t => t.value);
    const average = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;

    // Calculate growth rate (comparing first half to second half of timeline)
    const midPoint = Math.floor(values.length / 2);
    const firstHalfAvg = values.slice(0, midPoint).reduce((a, b) => a + b, 0) / midPoint || 0;
    const secondHalfAvg = values.slice(midPoint).reduce((a, b) => a + b, 0) / (values.length - midPoint) || 0;
    const growthRate = firstHalfAvg > 0 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg * 100).toFixed(1) : '0';

    // Estimate search volume (this is approximate since SerpApi doesn't provide exact volumes)
    const searchVolume = this.estimateSearchVolume(average);

    return {
      keyword,
      average: Math.round(average),
      timeline,
      relatedQueries: related,
      geographicData: geographic,
      searchVolume,
      growthRate: `${growthRate}%`,
      seasonality: this.detectSeasonality(values),
    };
  }

  private estimateSearchVolume(interestValue: number): string {
    if (interestValue >= 80) return 'Very High';
    if (interestValue >= 50) return 'High';
    if (interestValue >= 20) return 'Medium';
    if (interestValue >= 5) return 'Low';
    return 'Very Low';
  }

  private detectSeasonality(values: number[]): number[] {
    // Simple seasonality detection - return monthly patterns if available
    if (values.length >= 12) {
      // Group by month position if we have yearly data
      const monthlyPatterns = Array(12).fill(0);
      values.forEach((value, index) => {
        const month = index % 12;
        monthlyPatterns[month] += value;
      });

      // Normalize
      const max = Math.max(...monthlyPatterns);
      return max > 0 ? monthlyPatterns.map(v => v / max) : monthlyPatterns;
    }
    return [];
  }

  async analyzeTrends(trends: MarketTrendResponse[]): Promise<{
    overallTrend: 'rising' | 'stable' | 'declining';
    competitionLevel: 'low' | 'medium' | 'high';
    marketMaturity: 'emerging' | 'growing' | 'mature' | 'declining';
    insights: string[];
  }> {
    const allValues = trends.flatMap(t => t.timeline.map(item => item.value));
    const averageValue = allValues.reduce((a, b) => a + b, 0) / allValues.length || 0;

    // Analyze trend direction
    const recentValues = allValues.slice(-Math.floor(allValues.length / 4));
    const earlierValues = allValues.slice(0, Math.floor(allValues.length / 4));
    const recentAvg = recentValues.reduce((a, b) => a + b, 0) / recentValues.length || 0;
    const earlierAvg = earlierValues.reduce((a, b) => a + b, 0) / earlierValues.length || 0;

    let overallTrend: 'rising' | 'stable' | 'declining' = 'stable';
    if (recentAvg > earlierAvg * 1.2) overallTrend = 'rising';
    else if (recentAvg < earlierAvg * 0.8) overallTrend = 'declining';

    // Analyze competition based on search volume and related queries
    const totalRelatedQueries = trends.reduce((sum, t) => sum + t.relatedQueries.length, 0);
    let competitionLevel: 'low' | 'medium' | 'high' = 'medium';
    if (averageValue > 70 || totalRelatedQueries > 20) competitionLevel = 'high';
    else if (averageValue < 20 || totalRelatedQueries < 5) competitionLevel = 'low';

    // Determine market maturity
    let marketMaturity: 'emerging' | 'growing' | 'mature' | 'declining' = 'growing';
    if (overallTrend === 'rising' && averageValue < 30) marketMaturity = 'emerging';
    else if (overallTrend === 'stable' && averageValue > 50) marketMaturity = 'mature';
    else if (overallTrend === 'declining') marketMaturity = 'declining';

    // Generate insights
    const insights: string[] = [];
    if (overallTrend === 'rising') {
      insights.push('Search interest is growing, indicating increasing market demand');
    }
    if (competitionLevel === 'high') {
      insights.push('High competition detected - differentiation will be crucial');
    }
    if (marketMaturity === 'emerging') {
      insights.push('This appears to be an emerging market with early opportunities');
    }

    return {
      overallTrend,
      competitionLevel,
      marketMaturity,
      insights,
    };
  }

  // Fallback method for when API is not available
  getMockTrendData(keyword: string): MarketTrendResponse {
    const mockTimeline = Array.from({ length: 12 }, (_, i) => ({
      timeline: `2024-${String(i + 1).padStart(2, '0')}-01`,
      value: Math.floor(Math.random() * 50) + 30,
      formattedValue: String(Math.floor(Math.random() * 50) + 30),
      formattedTime: `2024-${String(i + 1).padStart(2, '0')}-01`,
    }));

    return {
      keyword,
      average: 50,
      timeline: mockTimeline,
      relatedQueries: [
        { query: `${keyword} alternatives`, value: 'High', hasData: true },
        { query: `${keyword} pricing`, value: 'Medium', hasData: true },
        { query: `${keyword} tutorial`, value: 'High', hasData: true },
      ],
      geographicData: [
        { geo: 'United States', value: 'High', formattedValue: 'High' },
        { geo: 'United Kingdom', value: 'Medium', formattedValue: 'Medium' },
        { geo: 'Canada', value: 'Medium', formattedValue: 'Medium' },
      ],
      searchVolume: 'Medium',
      growthRate: '+15%',
      seasonality: [],
    };
  }
}

// Singleton instance
export const trendsService = new TrendsService();