import React, { useState, useEffect } from "react";
import { Plus, Package, Calendar, DollarSign, Users, BarChart3, Target, Clock } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

type CampaignStatus = 'draft' | 'active' | 'completed' | 'paused';

interface Campaign {
  id: number;
  name: string;
  product_id: number;
  product_name?: string;
  budget: number;
  start_date?: string;
  end_date?: string;
  description?: string;
  status: CampaignStatus;
  created_at?: string;
  progress?: number;
  kols_count?: number;
  impressions?: number;
}

export default function CooperationManagement() {
  const [searchParams] = useSearchParams();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: "",
    product_id: searchParams.get("productId") || "",
    budget: 100000,
    start_date: "",
    end_date: "",
    description: ""
  });

  // Pre-fill if coming from matching
  const productId = searchParams.get("productId");
  const prefillKolName = searchParams.get("kolName");

  useEffect(() => {
    fetch("/api/campaigns").then(res => res.json()).then(data => {
      // Add mock data for status and progress
      const enhancedCampaigns = data.map((campaign: any) => ({
        ...campaign,
        status: campaign.status || ['draft', 'active', 'completed', 'paused'][Math.floor(Math.random() * 4)],
        progress: Math.floor(Math.random() * 100),
        kols_count: Math.floor(Math.random() * 20) + 1,
        impressions: Math.floor(Math.random() * 100000) + 10000
      }));
      setCampaigns(enhancedCampaigns);
    });
    fetch("/api/products").then(res => res.json()).then(setProducts);
    
    if (productId) {
      setShowForm(true);
      if (prefillKolName) {
        setNewCampaign(prev => ({
          ...prev,
          description: `Cooperation with ${prefillKolName}`
        }));
      }
    }
  }, [productId, prefillKolName]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCampaign)
    });
    if (res.ok) {
      setShowForm(false);
      fetch("/api/campaigns").then(res => res.json()).then(data => {
        const enhancedCampaigns = data.map((campaign: any) => ({
          ...campaign,
          status: campaign.status || 'draft',
          progress: 0,
          kols_count: 0,
          impressions: 0
        }));
        setCampaigns(enhancedCampaigns);
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft': default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '进行中';
      case 'completed': return '已完成';
      case 'paused': return '已暂停';
      case 'draft': default: return '草稿';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">投放合作管理</h1>
          <p className="text-gray-500 mt-1">管理和跟踪您的投放合作项目</p>
        </div>
        <motion.button 
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-500 text-white hover:bg-blue-600 shadow-sm px-6 py-3"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-4 h-4 mr-2" /> 新建合作
        </motion.button>
      </div>

      {/* Create Campaign Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden shadow-md shadow-blue-50">
            <div className="bg-gradient-to-r from-blue-50 to-transparent border-b p-6">
              <h3 className="text-xl font-semibold text-gray-900">创建新合作</h3>
            </div>
            <div className="p-6">
              <form onSubmit={handleCreate} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">合作名称</label>
                    <input 
                      required
                      className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newCampaign.name}
                      onChange={e => setNewCampaign({...newCampaign, name: e.target.value})}
                      placeholder="输入合作名称"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">关联商品</label>
                    <select 
                      required
                      className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newCampaign.product_id}
                      onChange={e => setNewCampaign({...newCampaign, product_id: e.target.value})}
                    >
                      <option value="">请选择商品...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">预算 (¥)</label>
                    <input 
                      type="number"
                      required
                      className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newCampaign.budget}
                      onChange={e => setNewCampaign({...newCampaign, budget: parseInt(e.target.value)})}
                      placeholder="输入预算金额"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-900">开始日期</label>
                    <input 
                      type="date"
                      required
                      className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newCampaign.start_date}
                      onChange={e => setNewCampaign({...newCampaign, start_date: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-900">合作描述 / 备注</label>
                  <textarea 
                    className="flex h-24 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newCampaign.description}
                    onChange={e => setNewCampaign({...newCampaign, description: e.target.value})}
                    placeholder="输入合作描述或备注信息"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <motion.button 
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-300 bg-white hover:bg-gray-50 hover:text-gray-900 shadow-sm px-6 py-3"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    取消
                  </motion.button>
                  <motion.button 
                    type="submit"
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-500 text-white hover:bg-blue-600 shadow-sm px-6 py-3"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    创建合作
                  </motion.button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      )}

      {/* Campaign Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">总合作项目</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.length}</h3>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Package className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </motion.div>
        <motion.div 
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">进行中项目</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.filter(c => c.status === 'active').length}</h3>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </motion.div>
        <motion.div 
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">总预算</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">¥{campaigns.reduce((sum, c) => sum + (c.budget || 0), 0).toLocaleString()}</h3>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>
        <motion.div 
          className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">总达人数量</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.reduce((sum, c) => sum + (c.kols_count || 0), 0)}</h3>
            </div>
            <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
              <Users className="h-6 w-6 text-pink-500" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Campaign List */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">合作项目列表</h2>
          <div className="flex gap-2">
            <select className="flex h-10 w-48 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
              <option value="">所有状态</option>
              <option value="active">进行中</option>
              <option value="completed">已完成</option>
              <option value="paused">已暂停</option>
              <option value="draft">草稿</option>
            </select>
          </div>
        </div>
        
        {campaigns.length === 0 ? (
          <motion.div 
            className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg p-16 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col items-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Package className="w-16 h-16 text-gray-300 mb-6" />
              </motion.div>
              <h3 className="text-xl font-medium text-gray-900">暂无合作项目</h3>
              <p className="mt-2 text-gray-500">点击"新建合作"按钮创建您的第一个合作项目</p>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {campaigns.map((campaign, index) => (
                <motion.div
                  key={campaign.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.4,
                    ease: "easeOut"
                  }}
                >
                  <div className="bg-white rounded-lg border shadow-md transition-all hover:shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-50 to-transparent border-b pb-3 p-6">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start sm:items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${getStatusColor(campaign.status)}`}>
                              {getStatusText(campaign.status)}
                            </span>
                          </div>
                          {campaign.product_name && (
                            <p className="text-sm text-gray-500 mt-1">
                              <Package className="inline-block w-4 h-4 mr-1" /> {campaign.product_name}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-sm text-gray-500">预算</p>
                            <p className="font-semibold text-gray-900">¥{campaign.budget?.toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">达人</p>
                            <p className="font-semibold text-gray-900">{campaign.kols_count || 0}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-gray-500" />
                          <span className="text-sm text-gray-900">
                            {campaign.start_date ? new Date(campaign.start_date).toLocaleDateString('zh-CN') : '待定'} - 
                            {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString('zh-CN') : '待定'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BarChart3 className="w-5 h-5 text-gray-500" />
                          <span className="text-sm text-gray-900">
                            曝光: {campaign.impressions?.toLocaleString() || 0}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Target className="w-5 h-5 text-gray-500" />
                          <span className="text-sm text-gray-900">
                            进度: {campaign.progress || 0}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div 
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full" 
                            initial={{ width: 0 }}
                            animate={{ width: `${campaign.progress || 0}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                      
                      {campaign.description && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-500 line-clamp-2">{campaign.description}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}