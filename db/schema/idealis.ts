import {
    pgTable,
    text,
    timestamp,
    jsonb,
    uuid,
    index
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// User queries for startup idea analysis
export const userQueries = pgTable("user_queries", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    queryText: text("query_text").notNull(),
    industry: text("industry"),
    targetMarket: text("target_market"),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    userIdIdx: index("user_queries_user_id_idx").on(table.userId),
    createdAtIdx: index("user_queries_created_at_idx").on(table.createdAt),
}));

// AI-generated analyses and insights
export const ideaAnalyses = pgTable("idea_analyses", {
    id: uuid("id").primaryKey().defaultRandom(),
    queryId: uuid("query_id")
        .notNull()
        .references(() => userQueries.id, { onDelete: "cascade" }),
    llmResponse: jsonb("llm_response").notNull(),
    marketInsights: jsonb("market_insights"),
    competitiveAdvantage: text("competitive_advantage"),
    riskFactors: jsonb("risk_factors"),
    recommendations: jsonb("recommendations"),
    confidenceScore: text("confidence_score"), // high, medium, low
    analysisVersion: text("analysis_version").default("1.0"),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    queryIdIdx: index("idea_analyses_query_id_idx").on(table.queryId),
    confidenceIdx: index("idea_analyses_confidence_idx").on(table.confidenceScore),
}));

// Market trend data from various sources
export const marketTrends = pgTable("market_trends", {
    id: uuid("id").primaryKey().defaultRandom(),
    queryId: uuid("query_id")
        .notNull()
        .references(() => userQueries.id, { onDelete: "cascade" }),
    trendData: jsonb("trend_data").notNull(), // Google Trends data
    source: text("source").notNull(), // google_trends, industry_reports, etc.
    searchVolume: text("search_volume"),
    growthRate: text("growth_rate"),
    relatedQueries: jsonb("related_queries"),
    geographicData: jsonb("geographic_data"),
    seasonality: jsonb("seasonality"),
    fetchedAt: timestamp("fetched_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    queryIdIdx: index("market_trends_query_id_idx").on(table.queryId),
    sourceIdx: index("market_trends_source_idx").on(table.source),
    fetchedAtIdx: index("market_trends_fetched_at_idx").on(table.fetchedAt),
}));

// Industry reports and research data
export const industryReports = pgTable("industry_reports", {
    id: uuid("id").primaryKey().defaultRandom(),
    queryId: uuid("query_id")
        .notNull()
        .references(() => userQueries.id, { onDelete: "cascade" }),
    reportTitle: text("report_title").notNull(),
    reportSource: text("report_source").notNull(),
    reportUrl: text("report_url"),
    keyFindings: jsonb("key_findings"),
    marketSize: text("market_size"),
    growthProjection: text("growth_projection"),
    reportSummary: text("report_summary"),
    publishedAt: timestamp("published_at"),
    fetchedAt: timestamp("fetched_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    queryIdIdx: index("industry_reports_query_id_idx").on(table.queryId),
    sourceIdx: index("industry_reports_source_idx").on(table.reportSource),
}));

// User feedback and ratings for analyses
export const userFeedback = pgTable("user_feedback", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    analysisId: uuid("analysis_id")
        .notNull()
        .references(() => ideaAnalyses.id, { onDelete: "cascade" }),
    rating: text("rating"), // 1-5 scale
    feedback: text("feedback"),
    helpful: boolean("helpful").default(false),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    userIdIdx: index("user_feedback_user_id_idx").on(table.userId),
    analysisIdIdx: index("user_feedback_analysis_id_idx").on(table.analysisId),
}));

// Export all schema types
export type UserQuery = typeof userQueries.$inferSelect;
export type NewUserQuery = typeof userQueries.$inferInsert;
export type IdeaAnalysis = typeof ideaAnalyses.$inferSelect;
export type NewIdeaAnalysis = typeof ideaAnalyses.$inferInsert;
export type MarketTrend = typeof marketTrends.$inferSelect;
export type NewMarketTrend = typeof marketTrends.$inferInsert;
export type IndustryReport = typeof industryReports.$inferSelect;
export type NewIndustryReport = typeof industryReports.$inferInsert;
export type UserFeedback = typeof userFeedback.$inferSelect;
export type NewUserFeedback = typeof userFeedback.$inferInsert;