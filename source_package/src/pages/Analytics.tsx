import { useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, DollarSign, Users, Activity, BarChart2, PieChart as PieChartIcon, LineChart as LineChartIcon, Target } from "lucide-react";

const engagementData = [
  { name: 'Day 1', views: 4000, interactions: 2400 },
  { name: 'Day 2', views: 3000, interactions: 1398 },
  { name: 'Day 3', views: 2000, interactions: 9800 },
  { name: 'Day 4', views: 2780, interactions: 3908 },
  { name: 'Day 5', views: 1890, interactions: 4800 },
  { name: 'Day 6', views: 2390, interactions: 3800 },
  { name: 'Day 7', views: 3490, interactions: 4300 },
];

const roiData = [
  { name: 'KOL A', cost: 4000, revenue: 24000 },
  { name: 'KOL B', cost: 3000, revenue: 13980 },
  { name: 'KOL C', cost: 2000, revenue: 9800 },
  { name: 'KOL D', cost: 2780, revenue: 39080 },
  { name: 'KOL E', cost: 1890, revenue: 4800 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const sentimentData = [
  { name: 'Positive', value: 400 },
  { name: 'Neutral', value: 300 },
  { name: 'Negative', value: 300 },
];

const kpiData = [
  { label: '平均 ROI', value: '3.2x', icon: DollarSign, color: 'text-green-500' },
  { label: '总覆盖人数', value: '12.5M', icon: Users, color: 'text-blue-500' },
  { label: '互动率', value: '4.8%', icon: Activity, color: 'text-purple-500' },
  { label: '单次互动成本 (CPE)', value: '¥0.45', icon: Target, color: 'text-orange-500' },
];

export default function Analytics() {
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const toggleCard = (cardId: string) => {
    setActiveCard(activeCard === cardId ? null : cardId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">数据分析 & 报表</h1>
          <p className="text-gray-500 mt-1">深入分析您的投放效果和KOL表现</p>
        </div>
        <motion.button 
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-500 text-white hover:bg-blue-600 shadow-sm px-6 py-3"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          <BarChart2 className="w-4 h-4 mr-2" /> 导出报表
        </motion.button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`h-10 w-10 rounded-full ${kpi.color.replace('text-', 'bg-')} bg-opacity-10 flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                  <div className="text-xs font-medium text-gray-500">KPI</div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">{kpi.label}</p>
                  <h3 className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</h3>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Engagement Trend */}
        <motion.div
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          whileHover={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
        >
          <div className="bg-gradient-to-r from-blue-50 to-transparent border-b p-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <LineChartIcon className="h-4 w-4 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">互动趋势 (近7天)</h3>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={engagementData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorInteractions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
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
                  dataKey="views" 
                  name="浏览量" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  activeDot={{ r: 6, fill: '#8884d8', stroke: 'white', strokeWidth: 2 }}
                  fillOpacity={1} 
                  fill="url(#colorViews)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="interactions" 
                  name="互动量" 
                  stroke="#82ca9d" 
                  strokeWidth={2}
                  activeDot={{ r: 6, fill: '#82ca9d', stroke: 'white', strokeWidth: 2 }}
                  fillOpacity={1} 
                  fill="url(#colorInteractions)" 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* KOL ROI Analysis */}
        <motion.div
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          whileHover={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
        >
          <div className="bg-gradient-to-r from-green-50 to-transparent border-b p-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                <BarChart2 className="h-4 w-4 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">KOL ROI 分析</h3>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={roiData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                <Bar dataKey="cost" name="成本 (¥)" fill="#8884d8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" name="收益 (¥)" fill="#82ca9d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Sentiment Analysis */}
        <motion.div
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          whileHover={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
        >
          <div className="bg-gradient-to-r from-purple-50 to-transparent border-b p-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                <PieChartIcon className="h-4 w-4 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">受众情感分析</h3>
            </div>
          </div>
          <div className="p-6 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {sentimentData.map((entry, index) => (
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
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Detailed Analytics */}
        <motion.div
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          whileHover={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
        >
          <div className="bg-gradient-to-r from-orange-50 to-transparent border-b p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">详细分析</h3>
              </div>
              <button 
                className="text-sm text-blue-500 hover:text-blue-700 font-medium"
                onClick={() => toggleCard('detailed')}
              >
                {activeCard === 'detailed' ? '收起' : '展开'}
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-sm font-medium text-gray-700">转化率</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-green-500">2.4%</span>
                  <span className="text-xs text-green-500">↑ 0.3%</span>
                </div>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="text-sm font-medium text-gray-700">平均停留时间</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-gray-900">2:45</span>
                  <span className="text-xs text-green-500">↑ 15s</span>
                </div>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-purple-500" />
                  <span className="text-sm font-medium text-gray-700">跳出率</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-orange-500">48%</span>
                  <span className="text-xs text-red-500">↑ 2%</span>
                </div>
              </div>
              
              <AnimatePresence>
                {activeCard === 'detailed' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 space-y-4">
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-yellow-500" />
                          <span className="text-sm font-medium text-gray-700">复购率</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-gray-900">18%</span>
                          <span className="text-xs text-green-500">↑ 3%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-red-500" />
                          <span className="text-sm font-medium text-gray-700">客单价</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-gray-900">¥128</span>
                          <span className="text-xs text-green-500">↑ ¥8</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}