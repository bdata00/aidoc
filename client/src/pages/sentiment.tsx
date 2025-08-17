import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Minus, Target, Calendar, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { SENTIMENT_LABELS } from "@/lib/constants";
import type { MediaContent, Keyword } from "@shared/schema";

export default function Sentiment() {
  const [timeRange, setTimeRange] = useState<string>("7d");
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  const { data: mediaContent = [] } = useQuery<MediaContent[]>({
    queryKey: ['/api/media-content'],
  });

  const { data: keywords = [] } = useQuery<Keyword[]>({
    queryKey: ['/api/keywords'],
  });

  const getSentimentData = () => {
    const total = mediaContent.length;
    const positive = mediaContent.filter(c => c.sentiment === 'positive').length;
    const neutral = mediaContent.filter(c => c.sentiment === 'neutral').length;
    const negative = mediaContent.filter(c => c.sentiment === 'negative').length;
    const unprocessed = mediaContent.filter(c => !c.sentiment).length;

    return {
      total,
      positive,
      neutral,
      negative,
      unprocessed,
      positivePercent: total > 0 ? (positive / total) * 100 : 0,
      neutralPercent: total > 0 ? (neutral / total) * 100 : 0,
      negativePercent: total > 0 ? (negative / total) * 100 : 0,
    };
  };

  const getSentimentChartData = () => {
    const sentimentData = getSentimentData();
    return [
      { name: 'Tích cực', value: sentimentData.positive, color: '#059669' },
      { name: 'Trung tính', value: sentimentData.neutral, color: '#64748B' },
      { name: 'Tiêu cực', value: sentimentData.negative, color: '#DC2626' },
      { name: 'Chưa phân tích', value: sentimentData.unprocessed, color: '#94A3B8' },
    ];
  };

  const getTrendData = () => {
    // Mock trend data for the last 7 days
    const today = new Date();
    const trendData = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Filter content for this date
      const dayContent = mediaContent.filter(content => {
        const contentDate = new Date(content.createdAt);
        return contentDate.toDateString() === date.toDateString();
      });
      
      trendData.push({
        date: date.toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }),
        positive: dayContent.filter(c => c.sentiment === 'positive').length,
        neutral: dayContent.filter(c => c.sentiment === 'neutral').length,
        negative: dayContent.filter(c => c.sentiment === 'negative').length,
        total: dayContent.length,
      });
    }
    
    return trendData;
  };

  const getSourceSentimentData = () => {
    const sources = [...new Set(mediaContent.map(c => c.source))];
    
    return sources.map(source => {
      const sourceContent = mediaContent.filter(c => c.source === source);
      const positive = sourceContent.filter(c => c.sentiment === 'positive').length;
      const neutral = sourceContent.filter(c => c.sentiment === 'neutral').length;
      const negative = sourceContent.filter(c => c.sentiment === 'negative').length;
      
      return {
        source,
        positive,
        neutral,
        negative,
        total: sourceContent.length,
      };
    }).filter(item => item.total > 0);
  };

  const getTopKeywords = () => {
    // Mock keyword trends - in a real app, this would come from the backend
    return keywords.slice(0, 10).map((keyword, index) => ({
      keyword: keyword.keyword,
      mentions: Math.floor(Math.random() * 100) + 10,
      sentiment: Math.random() > 0.5 ? 'positive' : Math.random() > 0.5 ? 'negative' : 'neutral',
      change: Math.floor(Math.random() * 40) - 20, // -20 to +20
    }));
  };

  const sentimentData = getSentimentData();
  const chartData = getSentimentChartData();
  const trendData = getTrendData();
  const sourceSentimentData = getSourceSentimentData();
  const topKeywords = getTopKeywords();

  const COLORS = ['#059669', '#64748B', '#DC2626', '#94A3B8'];

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Phân tích cảm xúc</h1>
          <p className="mt-1 text-sm text-gray-600">Phân tích và theo dõi cảm xúc từ nội dung truyền thông</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn khoảng thời gian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">24 giờ qua</SelectItem>
                  <SelectItem value="7d">7 ngày qua</SelectItem>
                  <SelectItem value="30d">30 ngày qua</SelectItem>
                  <SelectItem value="90d">90 ngày qua</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Lọc theo nguồn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả nguồn</SelectItem>
                  {[...new Set(mediaContent.map(c => c.source))].map((source) => (
                    <SelectItem key={source} value={source}>{source}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="mr-2" size={16} />
                Cập nhật: {new Date().toLocaleString('vi-VN')}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-green rounded-md flex items-center justify-center">
                    <TrendingUp className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tích cực</p>
                  <p className="text-2xl font-semibold text-gray-900">{sentimentData.positive}</p>
                  <p className="text-sm text-green-600">{sentimentData.positivePercent.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-gray rounded-md flex items-center justify-center">
                    <Minus className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Trung tính</p>
                  <p className="text-2xl font-semibold text-gray-900">{sentimentData.neutral}</p>
                  <p className="text-sm text-gray-600">{sentimentData.neutralPercent.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                    <TrendingDown className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tiêu cực</p>
                  <p className="text-2xl font-semibold text-gray-900">{sentimentData.negative}</p>
                  <p className="text-sm text-red-600">{sentimentData.negativePercent.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-thaco-blue rounded-md flex items-center justify-center">
                    <Target className="text-white" size={16} />
                  </div>
                </div>
                <div className="ml-5">
                  <p className="text-sm font-medium text-gray-500">Tổng nội dung</p>
                  <p className="text-2xl font-semibold text-gray-900">{sentimentData.total}</p>
                  <p className="text-sm text-gray-600">Đã phân tích</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="trends">Xu hướng</TabsTrigger>
            <TabsTrigger value="sources">Theo nguồn</TabsTrigger>
            <TabsTrigger value="keywords">Từ khóa</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sentiment Distribution Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Phân bố cảm xúc</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Sentiment Progress Bars */}
              <Card>
                <CardHeader>
                  <CardTitle>Chi tiết cảm xúc</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-green-600">Tích cực</span>
                      <span>{sentimentData.positive} ({sentimentData.positivePercent.toFixed(1)}%)</span>
                    </div>
                    <Progress value={sentimentData.positivePercent} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Trung tính</span>
                      <span>{sentimentData.neutral} ({sentimentData.neutralPercent.toFixed(1)}%)</span>
                    </div>
                    <Progress value={sentimentData.neutralPercent} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-red-600">Tiêu cực</span>
                      <span>{sentimentData.negative} ({sentimentData.negativePercent.toFixed(1)}%)</span>
                    </div>
                    <Progress value={sentimentData.negativePercent} className="h-2" />
                  </div>

                  <div className="pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      <strong>Điểm cảm xúc tổng thể:</strong>{" "}
                      <span className={`font-medium ${
                        sentimentData.positivePercent > sentimentData.negativePercent 
                          ? 'text-green-600' 
                          : sentimentData.negativePercent > sentimentData.positivePercent 
                          ? 'text-red-600' 
                          : 'text-gray-600'
                      }`}>
                        {(sentimentData.positivePercent - sentimentData.negativePercent).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Xu hướng cảm xúc theo thời gian</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="positive" stroke="#059669" name="Tích cực" />
                    <Line type="monotone" dataKey="neutral" stroke="#64748B" name="Trung tính" />
                    <Line type="monotone" dataKey="negative" stroke="#DC2626" name="Tiêu cực" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cảm xúc theo nguồn</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={sourceSentimentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="source" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="positive" stackId="a" fill="#059669" name="Tích cực" />
                    <Bar dataKey="neutral" stackId="a" fill="#64748B" name="Trung tính" />
                    <Bar dataKey="negative" stackId="a" fill="#DC2626" name="Tiêu cực" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="keywords" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Từ khóa nổi bật</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topKeywords.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-thaco-blue rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{item.keyword}</div>
                          <div className="text-sm text-gray-500">{item.mentions} lượt đề cập</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge 
                          variant={item.sentiment === 'positive' ? 'default' : item.sentiment === 'negative' ? 'destructive' : 'secondary'}
                        >
                          {SENTIMENT_LABELS[item.sentiment as keyof typeof SENTIMENT_LABELS]}
                        </Badge>
                        <div className={`flex items-center text-sm ${
                          item.change > 0 ? 'text-green-600' : item.change < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {item.change > 0 ? (
                            <TrendingUp size={16} className="mr-1" />
                          ) : item.change < 0 ? (
                            <TrendingDown size={16} className="mr-1" />
                          ) : (
                            <Minus size={16} className="mr-1" />
                          )}
                          {Math.abs(item.change)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
