import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { userQueries, ideaAnalyses, marketTrends } from '@/db/schema';
import { nanoid } from 'nanoid';
import { llmService } from '@/lib/services/llm';
import { trendsService } from '@/lib/services/trends';
import { validateAnalysisRequest, AnalysisRequest } from '@/lib/validation';
import { eq } from 'drizzle-orm';

// Rate limiting - simple in-memory store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_REQUESTS = 10; // 10 requests per minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const userLimit = rateLimitStore.get(userId);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitStore.set(userId, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
    return true;
  }

  if (userLimit.count >= RATE_LIMIT_REQUESTS) {
    return false;
  }

  userLimit.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check rate limit
    if (!checkRateLimit(session.user.id)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    let analysisRequest: AnalysisRequest;

    try {
      analysisRequest = validateAnalysisRequest(body);
    } catch (validationError) {
      return NextResponse.json(
        { error: 'Invalid request format', details: validationError },
        { status: 400 }
      );
    }

    const { query, includeMarketData, includeCompetitorAnalysis } = analysisRequest;

    // Start database transaction
    const result = await db.transaction(async (tx) => {
      // Create user query record
      const queryId = nanoid();
      const [queryRecord] = await tx.insert(userQueries).values({
        id: queryId,
        userId: session.user.id,
        queryText: query.query,
        industry: query.industry,
        targetMarket: query.targetMarket,
      }).returning();

      // Initialize market data
      let marketData = null;

      // Fetch market trends if requested
      if (includeMarketData) {
        try {
          // Extract keywords from the query
          const keywords = extractKeywords(query.query);
          if (keywords.length > 0) {
            const trends = await trendsService.fetchGoogleTrends(keywords);

            // Store trend data
            for (const trend of trends) {
              await tx.insert(marketTrends).values({
                id: nanoid(),
                queryId: queryRecord.id,
                trendData: trend,
                source: 'google_trends',
                searchVolume: trend.searchVolume,
                growthRate: trend.growthRate,
                relatedQueries: trend.relatedQueries,
                geographicData: trend.geographicData,
                fetchedAt: new Date(),
              });
            }

            marketData = trends;
          }
        } catch (error) {
          console.error('Failed to fetch market data:', error);
          // Continue without market data if API fails
        }
      }

      // Generate AI analysis
      let llmAnalysis;
      try {
        llmAnalysis = await llmService.analyzeIdeaWithRateLimit(
          query.query,
          marketData
        );
      } catch (error) {
        console.error('Failed to generate LLM analysis:', error);
        throw new Error('Failed to generate AI analysis. Please try again.');
      }

      // Store analysis result
      const [analysisRecord] = await tx.insert(ideaAnalyses).values({
        id: nanoid(),
        queryId: queryRecord.id,
        llmResponse: llmAnalysis,
        marketInsights: llmAnalysis.marketInsights,
        competitiveAdvantage: llmAnalysis.competitiveAdvantage,
        riskFactors: llmAnalysis.riskFactors,
        recommendations: llmAnalysis.recommendations,
        confidenceScore: llmAnalysis.confidenceScore,
        analysisVersion: '1.0',
        createdAt: new Date(),
      }).returning();

      return {
        query: queryRecord,
        analysis: analysisRecord,
        llmAnalysis,
        marketData,
      };
    });

    // Generate response
    const response = {
      id: result.query.id,
      query: result.query.queryText,
      industry: result.query.industry,
      targetMarket: result.query.targetMarket,
      analysis: result.llmAnalysis,
      marketData: result.marketData,
      createdAt: result.query.createdAt,
      confidenceScore: result.llmAnalysis.confidenceScore,
      insightSummary: await llmService.generateInsightSummary(result.llmAnalysis),
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('IdeaLens API error:', error);

    if (error instanceof Error) {
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }

      if (error.message.includes('authentication')) {
        return NextResponse.json(
          { error: 'Authentication failed' },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0'), 0);

    // Fetch user's analysis history
    const analyses = await db
      .select({
        query: userQueries,
        analysis: ideaAnalyses,
      })
      .from(userQueries)
      .leftJoin(ideaAnalyses, eq(userQueries.id, ideaAnalyses.queryId))
      .where(eq(userQueries.userId, session.user.id))
      .orderBy(userQueries.createdAt)
      .limit(limit)
      .offset(offset);

    // Format response
    const formattedAnalyses = analyses.map(item => ({
      id: item.query.id,
      query: item.query.queryText,
      industry: item.query.industry,
      targetMarket: item.query.targetMarket,
      confidenceScore: item.analysis?.confidenceScore,
      ideaSummary: item.analysis?.llmResponse?.ideaSummary,
      createdAt: item.query.createdAt,
      hasAnalysis: !!item.analysis,
    }));

    return NextResponse.json({
      analyses: formattedAnalyses,
      pagination: {
        limit,
        offset,
        hasMore: analyses.length === limit,
      },
    });

  } catch (error) {
    console.error('Failed to fetch analysis history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analysis history' },
      { status: 500 }
    );
  }
}

// Helper function to extract keywords from query
function extractKeywords(query: string): string[] {
  // Simple keyword extraction - in production, use NLP libraries
  const words = query.toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 3)
    .filter(word => !['that', 'with', 'for', 'from', 'they', 'have', 'been', 'this'].includes(word));

  // Remove duplicates and limit to top 5 keywords
  return [...new Set(words)].slice(0, 5);
}

// Cleanup function for rate limiting (call periodically)
export function cleanupRateLimitStore(): void {
  const now = Date.now();
  for (const [userId, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(userId);
    }
  }
}