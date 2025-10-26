'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  BarChart3,
  Target,
  Users,
  DollarSign,
  Brain,
  Globe,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

interface IdeaAnalysis {
  id: string;
  query: string;
  industry?: string;
  targetMarket?: string;
  analysis: {
    ideaSummary: string;
    marketInsights: {
      marketSize?: string;
      growthRate?: string;
      competitionLevel?: 'low' | 'medium' | 'high';
      targetAudience?: string;
      keyTrends?: string[];
    };
    competitiveAdvantage?: string;
    riskFactors: Array<{
      risk: string;
      severity: 'low' | 'medium' | 'high';
      mitigation?: string;
    }>;
    recommendations: Array<{
      title: string;
      description: string;
      priority: 'high' | 'medium' | 'low';
      timeframe?: string;
    }>;
    confidenceScore: 'high' | 'medium' | 'low';
    businessModel?: string;
    monetizationStrategy?: string;
    nextSteps?: string[];
  };
  marketData?: any[];
  createdAt: string;
  confidenceScore: string;
  insightSummary: string;
}

interface AnalysisHistory {
  id: string;
  query: string;
  industry?: string;
  targetMarket?: string;
  confidenceScore?: string;
  ideaSummary?: string;
  createdAt: string;
  hasAnalysis: boolean;
}

export default function IdeaLensDashboard() {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<IdeaAnalysis | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/ideate');
      if (response.ok) {
        const data = await response.json();
        setHistory(data.analyses || []);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const response = await fetch('/api/ideate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: { query, industry, targetMarket },
          includeMarketData: true,
          includeCompetitorAnalysis: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const data = await response.json();
      setCurrentAnalysis(data);
      setProgress(100);

      // Refresh history
      setTimeout(() => {
        fetchHistory();
        setProgress(0);
      }, 1000);

    } catch (error) {
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
      setProgress(0);
    } finally {
      setIsAnalyzing(false);
      clearInterval(progressInterval);
    }
  };

  const getConfidenceColor = (score: string) => {
    switch (score) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'low': return <AlertTriangle className="h-4 w-4 text-blue-500" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Brain className="h-8 w-8 text-blue-600" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            IdeaLens
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          AI-powered startup idea analysis. Get comprehensive insights, market trends, and strategic recommendations for your business ideas.
        </p>
      </div>

      {/* Main Input Form */}
      <Card className="border-2 border-blue-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Analyze Your Startup Idea
          </CardTitle>
          <CardDescription>
            Describe your startup idea and get AI-powered insights and market analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="industry">Industry (Optional)</Label>
                <Input
                  id="industry"
                  placeholder="e.g., SaaS, E-commerce, FinTech"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  disabled={isAnalyzing}
                />
              </div>
              <div>
                <Label htmlFor="targetMarket">Target Market (Optional)</Label>
                <Input
                  id="targetMarket"
                  placeholder="e.g., Small businesses, Developers, Students"
                  value={targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  disabled={isAnalyzing}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="query">Describe Your Idea</Label>
              <Textarea
                id="query"
                placeholder="Describe your startup idea in detail. What problem does it solve? Who are your target customers? What makes it unique?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={isAnalyzing}
                rows={4}
                className="resize-none"
                required
              />
            </div>
            {isAnalyzing && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Analyzing your idea...</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            )}
            <Button
              type="submit"
              disabled={isAnalyzing || !query.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Analyze Idea
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Current Analysis Results */}
      {currentAnalysis && (
        <div className="space-y-6">
          {/* Summary Card */}
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{currentAnalysis.query}</CardTitle>
                  <CardDescription className="mt-2">
                    {currentAnalysis.insightSummary}
                  </CardDescription>
                </div>
                <Badge className={getConfidenceColor(currentAnalysis.confidenceScore)}>
                  {currentAnalysis.confidenceScore.toUpperCase()} CONFIDENCE
                </Badge>
              </div>
            </CardHeader>
          </Card>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="market">Market</TabsTrigger>
              <TabsTrigger value="risks">Risks</TabsTrigger>
              <TabsTrigger value="recommendations">Next Steps</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="h-5 w-5 text-blue-500" />
                      Business Model
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{currentAnalysis.analysis.businessModel || 'Not specified'}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-500" />
                      Monetization
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{currentAnalysis.analysis.monetizationStrategy || 'Not specified'}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-purple-500" />
                      Competitive Advantage
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{currentAnalysis.analysis.competitiveAdvantage || 'Not specified'}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5 text-orange-500" />
                      Target Audience
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{currentAnalysis.analysis.marketInsights.targetAudience || 'Not specified'}</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="market" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Market Size</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{currentAnalysis.analysis.marketInsights.marketSize || 'Unknown'}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Growth Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold text-green-600">
                      {currentAnalysis.analysis.marketInsights.growthRate || 'Unknown'}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Competition</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant={currentAnalysis.analysis.marketInsights.competitionLevel === 'low' ? 'default' :
                                   currentAnalysis.analysis.marketInsights.competitionLevel === 'medium' ? 'secondary' : 'destructive'}>
                      {currentAnalysis.analysis.marketInsights.competitionLevel?.toUpperCase() || 'unknown'}
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              {currentAnalysis.analysis.marketInsights.keyTrends && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Key Market Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {currentAnalysis.analysis.marketInsights.keyTrends.map((trend, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{trend}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="risks" className="space-y-4">
              <div className="grid gap-4">
                {currentAnalysis.analysis.riskFactors.map((risk, index) => (
                  <Card key={index} className="border-l-4 border-l-orange-300">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(risk.severity)}
                        <div className="flex-1">
                          <h4 className="font-semibold">{risk.risk}</h4>
                          <Badge className={`mt-1 ${getPriorityColor(risk.severity)}`}>
                            {risk.severity.toUpperCase()} SEVERITY
                          </Badge>
                          {risk.mitigation && (
                            <p className="text-sm text-muted-foreground mt-2">
                              <strong>Mitigation:</strong> {risk.mitigation}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="recommendations" className="space-y-4">
              <div className="grid gap-4">
                {currentAnalysis.analysis.recommendations.map((rec, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-300">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-blue-500 mt-1" />
                        <div className="flex-1">
                          <h4 className="font-semibold">{rec.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge className={getPriorityColor(rec.priority)}>
                              {rec.priority.toUpperCase()} PRIORITY
                            </Badge>
                            {rec.timeframe && (
                              <Badge variant="outline">
                                <Clock className="h-3 w-3 mr-1" />
                                {rec.timeframe}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {currentAnalysis.analysis.nextSteps && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Immediate Next Steps</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-2">
                      {currentAnalysis.analysis.nextSteps.map((step, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-bold">
                            {index + 1}
                          </span>
                          <span className="text-sm">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="trends" className="space-y-4">
              {currentAnalysis.marketData && currentAnalysis.marketData.length > 0 ? (
                <div className="grid gap-4">
                  {currentAnalysis.marketData.map((trend: any, index: number) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg">{trend.keyword}</CardTitle>
                        <div className="flex gap-2">
                          <Badge variant="outline">
                            <BarChart3 className="h-3 w-3 mr-1" />
                            {trend.searchVolume}
                          </Badge>
                          <Badge variant="outline">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            {trend.growthRate}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Average search interest: {trend.average}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <Globe className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No market trend data available for this analysis.</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Analysis History */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Previous Analyses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => {
                    // You could load the full analysis here
                    setQuery(item.query);
                    setIndustry(item.industry || '');
                    setTargetMarket(item.targetMarket || '');
                  }}
                >
                  <div className="flex-1">
                    <h4 className="font-medium">{item.query}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {item.industry && (
                        <Badge variant="outline" className="text-xs">
                          {item.industry}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.hasAnalysis && item.confidenceScore && (
                      <Badge className={getConfidenceColor(item.confidenceScore)}>
                        {item.confidenceScore}
                      </Badge>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}