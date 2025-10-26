import { z } from 'zod';

export const IdeaQuerySchema = z.object({
  query: z.string()
    .min(10, 'Query must be at least 10 characters long')
    .max(500, 'Query must be less than 500 characters'),
  industry: z.string().optional(),
  targetMarket: z.string().optional(),
});

export type IdeaQuery = z.infer<typeof IdeaQuerySchema>;

export const MarketTrendRequestSchema = z.object({
  keywords: z.array(z.string()).min(1, 'At least one keyword is required'),
  timeframe: z.enum(['today 3-m', 'today 12-m', 'today 5-y']).default('today 12-m'),
  geo: z.string().default('US'),
});

export type MarketTrendRequest = z.infer<typeof MarketTrendRequestSchema>;

export const AnalysisRequestSchema = z.object({
  query: IdeaQuerySchema,
  includeMarketData: z.boolean().default(true),
  includeCompetitorAnalysis: z.boolean().default(true),
});

export type AnalysisRequest = z.infer<typeof AnalysisRequestSchema>;

export function validateIdeaQuery(data: unknown): IdeaQuery {
  return IdeaQuerySchema.parse(data);
}

export function validateMarketTrendRequest(data: unknown): MarketTrendRequest {
  return MarketTrendRequestSchema.parse(data);
}

export function validateAnalysisRequest(data: unknown): AnalysisRequest {
  return AnalysisRequestSchema.parse(data);
}