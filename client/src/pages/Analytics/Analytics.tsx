import { useState, useEffect } from "react";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, ComposedChart, Area 
} from "recharts";
import { 
  BarChart3, DollarSign, TrendingUp, PieChart, Activity, 
  ChevronDown, Users, ShoppingCart, Target 
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { axiosForBackend } from "@lark-apaas/client-toolkit/utils/getAxiosForBackend";
import type { AnalyticsOverview } from "@shared/api.interface";
import { logger } from '@lark-apaas/client-toolkit/logger';

const COLORS = {
  primary: "#5E6AD2",
  secondary: "#22c55e",
  tertiary: "#f59e0b",
  quaternary: "#ec4899",
  gray: "#6b7280",
};

export default function Analytics() {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [topKolMetric, setTopKolMetric] = useState<"gmv" | "roi" | "orders">("gmv");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await axiosForBackend.get<AnalyticsOverview>("/api/analytics/overview");
      setData(response.data);
    } catch (error) {
      logger.error("加载数据失败:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500">暂无数据</div>
      </div>
    );
  }

  const { stats, charts } = data;

  // 格式化数字
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  // 格式化金额
  const formatCurrency = (num: number) => {
    if (num >= 100000000) return "¥" + (num / 100000000).toFixed(1) + "亿";
    if (num >= 10000) return "¥" + (num / 10000).toFixed(1) + "万";
    return "¥" + num.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">数据分析 & 报表</h1>
          <p className="text-gray-500 mt-1">深入分析您的投放效果和KOL表现</p>
        </div>
        <Button className="gap-2" onClick={loadData}>
          <Activity className="w-4 h-4" /> 刷新数据
        </Button>
      </div>

      {/* 指标卡区域 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4" data-ai-section-type="card-stat">
        {/* 投放总览 */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-gray-400">投放总览</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">总合作</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.totalCampaigns}</h3>
              <p className="text-xs text-green-600">已上线: {stats.onlineCampaigns}</p>
            </div>
          </CardContent>
        </Card>

        {/* 投放成本 */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <span className="text-xs font-medium text-gray-400">投放成本</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">总费用</p>
              <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalFee)}</h3>
              <p className="text-xs text-gray-500">佣金: {formatCurrency(stats.totalCommission)}</p>
            </div>
          </CardContent>
        </Card>

        {/* 成交 GMV */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <span className="text-xs font-medium text-gray-400">成交 GMV</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">GMV</p>
              <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalGmv)}</h3>
              <p className="text-xs text-gray-500">单量: {formatNumber(stats.totalOrders)}</p>
            </div>
          </CardContent>
        </Card>

        {/* 综合 ROI */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Target className="h-5 w-5 text-orange-600" />
              </div>
              <span className="text-xs font-medium text-gray-400">综合 ROI</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">整体投产比</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.overallRoi.toFixed(2)}</h3>
              <p className={`text-xs ${stats.overallRoi >= 1 ? "text-green-600" : "text-red-500"}`}>
                {stats.overallRoi >= 1 ? "盈利" : "亏损"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 进度分布 */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded-full bg-pink-100 flex items-center justify-center">
                <PieChart className="h-5 w-5 text-pink-600" />
              </div>
              <span className="text-xs font-medium text-gray-400">进度分布</span>
            </div>
            <div className="grid grid-cols-5 gap-1 text-center">
              <div>
                <p className="text-xs text-gray-400">待开始</p>
                <p className="font-bold text-sm">{stats.statusDistribution.pending}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">执行中</p>
                <p className="font-bold text-sm">{stats.statusDistribution.executing}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">已上线</p>
                <p className="font-bold text-sm">{stats.statusDistribution.online}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">待结算</p>
                <p className="font-bold text-sm">{stats.statusDistribution.pending_settlement}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">已完成</p>
                <p className="font-bold text-sm">{stats.statusDistribution.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 图表区域 */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* 达人 TOP 排行图 */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                达人 TOP 排行
              </CardTitle>
              <Tabs value={topKolMetric} onValueChange={(v) => setTopKolMetric(v as typeof topKolMetric)}>
                <TabsList className="h-8">
                  <TabsTrigger value="gmv" className="text-xs px-2">GMV</TabsTrigger>
                  <TabsTrigger value="roi" className="text-xs px-2">ROI</TabsTrigger>
                  <TabsTrigger value="orders" className="text-xs px-2">单量</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <p className="text-xs text-gray-500">找出最值得复投的达人</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={[...charts.topKolsByGmv].sort((a, b) => b[topKolMetric] - a[topKolMetric]).slice(0, 8)}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" stroke="#6b7280" fontSize={11} />
                <YAxis 
                  dataKey="nickname" 
                  type="category" 
                  stroke="#6b7280" 
                  fontSize={11}
                  width={55}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [
                    topKolMetric === "gmv" ? formatCurrency(value) : 
                    topKolMetric === "roi" ? value.toFixed(2) : 
                    value.toLocaleString(),
                    topKolMetric === "gmv" ? "GMV" : topKolMetric === "roi" ? "ROI" : "成交单量"
                  ]}
                />
                <Bar 
                  dataKey={topKolMetric} 
                  fill={COLORS.primary} 
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 达人 ROI 对比图 */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="w-4 h-4 text-green-600" />
              达人 ROI 对比
            </CardTitle>
            <p className="text-xs text-gray-500">筛掉 "贵又不赚钱" 的达人</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={charts.kolRoiComparison.slice(0, 12)}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="nickname" 
                  stroke="#6b7280" 
                  fontSize={10}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                  height={60}
                />
                <YAxis stroke="#6b7280" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [value.toFixed(2), "ROI"]}
                />
                <Bar 
                  dataKey="roi" 
                  fill={COLORS.secondary}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 投放趋势图 */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              投放趋势
            </CardTitle>
            <p className="text-xs text-gray-500">看投放越做越好还是变差</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart
                data={charts.trendByDate}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={10}
                  tickFormatter={(value) => value.slice(5)}
                />
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                />
                <Legend fontSize={11} />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="gmv" 
                  name="GMV" 
                  stroke={COLORS.primary} 
                  strokeWidth={2}
                  dot={false}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="roi" 
                  name="ROI" 
                  stroke={COLORS.secondary} 
                  strokeWidth={2}
                  dot={false}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="orders" 
                  name="单量" 
                  stroke={COLORS.tertiary} 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 平台对比图 */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-orange-600" />
              平台对比
            </CardTitle>
            <p className="text-xs text-gray-500">确定重点投哪个平台</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={charts.platformComparison}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="platform" stroke="#6b7280" fontSize={11} />
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number, name: string) => [
                    name === "ROI" ? value.toFixed(2) : formatCurrency(value),
                    name
                  ]}
                />
                <Legend fontSize={11} />
                <Bar yAxisId="left" dataKey="cost" name="成本" fill={COLORS.tertiary} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="gmv" name="GMV" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="roi" name="ROI" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 成本-收益双轴图 */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-pink-600" />
              成本 - 收益分析
            </CardTitle>
            <p className="text-xs text-gray-500">看钱花得值不值</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart
                data={charts.costBenefit}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#6b7280" 
                  fontSize={10}
                  tickFormatter={(value) => value.slice(5)}
                />
                <YAxis yAxisId="left" stroke="#6b7280" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                />
                <Legend fontSize={11} />
                <Bar 
                  yAxisId="left"
                  dataKey="cost" 
                  name="投放成本" 
                  fill={COLORS.tertiary} 
                  radius={[4, 4, 0, 0]}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="gmv"
                  name="GMV"
                  stroke={COLORS.primary}
                  fill={COLORS.primary}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="profit"
                  name="利润"
                  stroke={COLORS.secondary}
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
