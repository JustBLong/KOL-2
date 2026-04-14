import { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Users, TrendingUp, DollarSign, Activity, BarChart2, PieChart as PieChartIcon, LineChart as LineChartIcon, Target, Calendar, Bell, Star, Zap } from "lucide-react";

// 模拟数据 - 达人营销核心指标
const kpiData = [
  { label: '达人总数', value: '256', icon: Users, color: 'text-blue-500', change: '+12%', trend: 'up' },
  { label: '总覆盖粉丝', value: '68.5M', icon: TrendingUp, color: 'text-green-500', change: '+8.3%', trend: 'up' },
  { label: '平均 CPE', value: '¥10.17', icon: DollarSign, color: 'text-orange-500', change: '-2.1%', trend: 'down' },
  { label: '进行中活动', value: '12', icon: Activity, color: 'text-purple-500', change: '+3', trend: 'up' },
];

// 平台分布数据
const platformData = [
  { name: 'Douyin', count: 15 },
  { name: 'Weibo', count: 12 },
  { name: 'Xiaohongshu', count: 20 },
  { name: 'Kuaishou', count: 8 },
  { name: 'Bilibili', count: 5 },
];

// 活动效果趋势
const campaignTrendData = [
  { name: 'Week 1', impressions: 12000, engagement: 3500, conversions: 450 },
  { name: 'Week 2', impressions: 15000, engagement: 4200, conversions: 520 },
  { name: 'Week 3', impressions: 18000, engagement: 5100, conversions: 610 },
  { name: 'Week 4', impressions: 21000, engagement: 5800, conversions: 680 },
  { name: 'Week 5', impressions: 24000, engagement: 6500, conversions: 750 },
  { name: 'Week 6', impressions: 28000, engagement: 7200, conversions: 820 },
];

// 达人类型分布
const kolTypeData = [
  { name: '时尚博主', value: 35 },
  { name: '美食博主', value: 25 },
  { name: '生活方式', value: 20 },
  { name: '科技博主', value: 10 },
  { name: '其他', value: 10 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

// 近期动态
const recentActivities = [
  {
    type: 'campaign',
    title: '新建投放活动',
    description: '夏季新品推广',
    time: '刚刚',
    icon: Activity,
    colorClass: 'bg-blue-100 text-blue-600'
  },
  {
    type: 'kol',
    title: '达人接受邀约',
    description: '时尚博主_Jane',
    time: '2小时前',
    icon: Users,
    colorClass: 'bg-green-100 text-green-600'
  },
  {
    type: 'performance',
    title: '活动效果达标',
    description: '春季促销活动',
    time: '5小时前',
    icon: Star,
    colorClass: 'bg-yellow-100 text-yellow-600'
  },
  {
    type: 'budget',
    title: '预算调整',
    description: 'Q2投放预算增加',
    time: '1天前',
    icon: DollarSign,
    colorClass: 'bg-purple-100 text-purple-600'
  },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">达人营销仪表盘</h1>
          <p className="text-gray-500 mt-1">实时监控达人营销效果和投放数据</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm px-4 py-2"
          >
            <Calendar className="w-4 h-4 mr-2" /> 最近30天
          </button>
          <button 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-500 text-white hover:bg-blue-600 shadow-sm px-4 py-2"
          >
            <BarChart2 className="w-4 h-4 mr-2" /> 导出报告
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
        <button 
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'overview' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('overview')}
        >
          概览
        </button>
        <button 
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'performance' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('performance')}
        >
          效果分析
        </button>
        <button 
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'kol' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('kol')}
        >
          达人管理
        </button>
        <button 
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'campaign' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          onClick={() => setActiveTab('campaign')}
        >
          活动管理
        </button>
      </div>

      <div>
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpiData.map((kpi, index) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`h-10 w-10 rounded-full ${kpi.color.replace('text-', 'bg-')} bg-opacity-10 flex items-center justify-center`}>
                          <Icon className={`h-5 w-5 ${kpi.color}`} />
                        </div>
                        <div className={`text-xs font-medium ${kpi.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                          {kpi.change}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm text-gray-500">{kpi.label}</p>
                        <h3 className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</h3>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main Content */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Campaign Trend */}
              <div className="col-span-2 bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-transparent border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <LineChartIcon className="h-4 w-4 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">活动效果趋势</h3>
                  </div>
                </div>
                <div className="p-6">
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
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="impressions" 
                        name="曝光量" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        activeDot={{ r: 6, fill: '#8884d8', stroke: 'white', strokeWidth: 2 }}
                        fillOpacity={1} 
                        fill="url(#colorImpressions)" 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="engagement" 
                        name="互动量" 
                        stroke="#82ca9d" 
                        strokeWidth={2}
                        activeDot={{ r: 6, fill: '#82ca9d', stroke: 'white', strokeWidth: 2 }}
                        fillOpacity={1} 
                        fill="url(#colorEngagement)" 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="conversions" 
                        name="转化量" 
                        stroke="#ffc658" 
                        strokeWidth={2}
                        activeDot={{ r: 6, fill: '#ffc658', stroke: 'white', strokeWidth: 2 }}
                        fillOpacity={1} 
                        fill="url(#colorConversions)" 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Platform Distribution */}
              <div className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-50 to-transparent border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <BarChart2 className="h-4 w-4 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">平台分布</h3>
                  </div>
                </div>
                <div className="p-6">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={platformData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                        }}
                      />
                      <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* KOL Type Distribution */}
              <div className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-purple-50 to-transparent border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <PieChartIcon className="h-4 w-4 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">达人类型分布</h3>
                  </div>
                </div>
                <div className="p-6 flex items-center justify-center">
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
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="col-span-2 bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-orange-50 to-transparent border-b p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                      <Bell className="h-4 w-4 text-orange-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">近期动态</h3>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => {
                      const Icon = activity.icon;
                      return (
                        <div
                          key={index}
                          className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${activity.colorClass}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                              <p className="text-xs text-gray-500 ml-2">{activity.time}</p>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{activity.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className="text-center py-12">
              <Zap className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">效果分析模块</h2>
              <p className="text-gray-500">深入分析达人营销活动的效果和ROI</p>
            </div>
          </div>
        )}

        {activeTab === 'kol' && (
          <div className="space-y-6">
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">达人管理模块</h2>
              <p className="text-gray-500">管理和优化达人资源，提升合作效率</p>
            </div>
          </div>
        )}

        {activeTab === 'campaign' && (
          <div className="space-y-6">
            <div className="text-center py-12">
              <Activity className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">活动管理模块</h2>
              <p className="text-gray-500">创建、管理和监控营销活动</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
