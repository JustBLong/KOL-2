import { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Users, TrendingUp, DollarSign, Activity, BarChart2, PieChart as PieChartIcon, LineChart as LineChartIcon, Target, Calendar, Bell, Star, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const kpiData = [
  { label: "达人总数", value: "256", icon: Users, color: "text-blue-500", change: "+12%", trend: "up" },
  { label: "总覆盖粉丝", value: "68.5M", icon: TrendingUp, color: "text-green-500", change: "+8.3%", trend: "up" },
  { label: "平均 CPE", value: "¥10.17", icon: DollarSign, color: "text-orange-500", change: "-2.1%", trend: "down" },
  { label: "进行中活动", value: "12", icon: Activity, color: "text-purple-500", change: "+3", trend: "up" },
];

const platformData = [
  { name: "Douyin", count: 15 },
  { name: "Weibo", count: 12 },
  { name: "Xiaohongshu", count: 20 },
  { name: "Kuaishou", count: 8 },
  { name: "Bilibili", count: 5 },
];

const campaignTrendData = [
  { name: "Week 1", impressions: 12000, engagement: 3500, conversions: 450 },
  { name: "Week 2", impressions: 15000, engagement: 4200, conversions: 520 },
  { name: "Week 3", impressions: 18000, engagement: 5100, conversions: 610 },
  { name: "Week 4", impressions: 21000, engagement: 5800, conversions: 680 },
  { name: "Week 5", impressions: 24000, engagement: 6500, conversions: 750 },
  { name: "Week 6", impressions: 28000, engagement: 7200, conversions: 820 },
];

const kolTypeData = [
  { name: "时尚博主", value: 35 },
  { name: "美食博主", value: 25 },
  { name: "生活方式", value: 20 },
  { name: "科技博主", value: 10 },
  { name: "其他", value: 10 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

const recentActivities = [
  { type: "campaign", title: "新建投放活动", description: "夏季新品推广", time: "刚刚", icon: Activity, colorClass: "bg-blue-100 text-blue-600" },
  { type: "kol", title: "达人接受邀约", description: "时尚博主_Jane", time: "2小时前", icon: Users, colorClass: "bg-green-100 text-green-600" },
  { type: "performance", title: "活动效果达标", description: "春季促销活动", time: "5小时前", icon: Star, colorClass: "bg-yellow-100 text-yellow-600" },
  { type: "budget", title: "预算调整", description: "Q2投放预算增加", time: "1天前", icon: DollarSign, colorClass: "bg-purple-100 text-purple-600" },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">达人营销仪表盘</h1>
          <p className="text-gray-500 mt-1">实时监控达人营销效果和投放数据</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Calendar className="w-4 h-4" /> 最近30天
          </Button>
          <Button className="gap-2 bg-blue-500 hover:bg-blue-600">
            <BarChart2 className="w-4 h-4" /> 导出报告
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "overview" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          onClick={() => setActiveTab("overview")}
        >
          概览
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "performance" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          onClick={() => setActiveTab("performance")}
        >
          效果分析
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "kol" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          onClick={() => setActiveTab("kol")}
        >
          达人管理
        </button>
        <button
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "campaign" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          onClick={() => setActiveTab("campaign")}
        >
          活动管理
        </button>
      </div>

      <div>
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpiData.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <Card key={kpi.label} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`h-10 w-10 rounded-full ${kpi.color.replace("text-", "bg-")} bg-opacity-10 flex items-center justify-center`}>
                          <Icon className={`h-5 w-5 ${kpi.color}`} />
                        </div>
                        <div className={`text-xs font-medium ${kpi.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                          {kpi.change}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-gray-500">{kpi.label}</p>
                        <h3 className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</h3>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="col-span-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <LineChartIcon className="h-4 w-4 text-blue-600" />
                    </div>
                    <CardTitle>活动效果趋势</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={campaignTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
                        </linearGradient>
                        <linearGradient id="colorConversions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ffc658" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ffc658" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.5rem",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="impressions" name="曝光量" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 6, fill: "#8884d8", stroke: "white", strokeWidth: 2 }} />
                      <Line type="monotone" dataKey="engagement" name="互动量" stroke="#82ca9d" strokeWidth={2} activeDot={{ r: 6, fill: "#82ca9d", stroke: "white", strokeWidth: 2 }} />
                      <Line type="monotone" dataKey="conversions" name="转化量" stroke="#ffc658" strokeWidth={2} activeDot={{ r: 6, fill: "#ffc658", stroke: "white", strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-50 to-transparent border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <BarChart2 className="h-4 w-4 text-green-600" />
                    </div>
                    <CardTitle>平台分布</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={platformData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.5rem",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                      <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-transparent border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <PieChartIcon className="h-4 w-4 text-purple-600" />
                    </div>
                    <CardTitle>达人类型分布</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={kolTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {kolTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.5rem",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="col-span-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-transparent border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                      <Zap className="h-4 w-4 text-orange-600" />
                    </div>
                    <CardTitle>近期动态</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => {
                      const Icon = activity.icon;
                      return (
                        <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className={`h-10 w-10 rounded-full ${activity.colorClass} flex items-center justify-center flex-shrink-0`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                            <p className="text-xs text-gray-500 truncate">{activity.description}</p>
                          </div>
                          <span className="text-xs text-gray-400 flex-shrink-0">{activity.time}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab !== "overview" && (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>该功能模块正在开发中...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
