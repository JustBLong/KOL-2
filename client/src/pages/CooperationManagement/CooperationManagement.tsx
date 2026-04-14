import { useState, useEffect } from "react";
import { Plus, Package, Calendar, DollarSign, Users, Target, X, ExternalLink, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { axiosForBackend } from "@lark-apaas/client-toolkit/utils/getAxiosForBackend";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { Campaign, Kol } from "@shared/api.interface";
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';

type CampaignStatus = "pending" | "executing" | "online" | "pending_settlement" | "completed";

const PLATFORMS = [
  { value: "Xiaohongshu", label: "小红书" },
  { value: "Douyin", label: "抖音" },
  { value: "Weibo", label: "微博" },
  { value: "Kuaishou", label: "快手" },
  { value: "Bilibili", label: "B站" },
];

const CATEGORIES = [
  { value: "美妆护肤", label: "美妆护肤" },
  { value: "食品饮料", label: "食品饮料" },
  { value: "母婴亲子", label: "母婴亲子" },
  { value: "数码家电", label: "数码家电" },
  { value: "服饰鞋包", label: "服饰鞋包" },
  { value: "家居生活", label: "家居生活" },
  { value: "运动健身", label: "运动健身" },
  { value: "旅游出行", label: "旅游出行" },
];

export default function CooperationManagement() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [kols, setKols] = useState<Kol[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState<Campaign | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [newCampaign, setNewCampaign] = useState({
    name: "",
    product_name: "",
    budget: 100000,
    start_date: "",
    end_date: "",
    description: "",
    platform: "",
    category: "",
    fee: 0,
    impressions: 0,
    collections: 0,
    store_visits: 0,
    orders: 0,
    gmv: 0,
    roi: 0,
    post_link: "",
  });
  const [selectedKolIds, setSelectedKolIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [editStartDate, setEditStartDate] = useState<Date>();
  const [editEndDate, setEditEndDate] = useState<Date>();
  const [editStartOpen, setEditStartOpen] = useState(false);
  const [editEndOpen, setEditEndOpen] = useState(false);

  useEffect(() => {
    loadCampaigns();
    loadKols();
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [statusFilter]);

  const loadCampaigns = () => {
    const params = statusFilter ? `?status=${statusFilter}` : "";
    axiosForBackend.get(`/api/campaigns${params}`).then(res => {
      const enhancedCampaigns = res.data.map((campaign: Campaign) => ({
        ...campaign,
        status: campaign.status || "pending",
        progress: campaign.progress || 0,
        kols_count: campaign.kols_count || 0,
        impressions: campaign.impressions || 0,
        kol_ids: campaign.kol_ids || [],
      }));
      setCampaigns(enhancedCampaigns);
    });
  };

  const loadKols = () => {
    axiosForBackend.get("/api/kols").then(res => {
      const data = res.data.items || res.data;
      setKols(data);
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...newCampaign,
      start_date: startDate ? format(startDate, "yyyy-MM-dd") : "",
      end_date: endDate ? format(endDate, "yyyy-MM-dd") : "",
      kol_ids: selectedKolIds,
    };
    const res = await axiosForBackend.post("/api/campaigns", payload);
    if (res.status === 201 || res.data) {
      setShowForm(false);
      resetForm();
      loadCampaigns();
    }
  };

  const resetForm = () => {
    setNewCampaign({
      name: "",
      product_name: "",
      budget: 100000,
      start_date: "",
      end_date: "",
      description: "",
      platform: "",
      category: "",
      fee: 0,
      impressions: 0,
      collections: 0,
      store_visits: 0,
      orders: 0,
      gmv: 0,
      roi: 0,
      post_link: "",
    });
    setSelectedKolIds([]);
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const addKolToCampaign = (kolId: string) => {
    if (!selectedKolIds.includes(kolId)) {
      setSelectedKolIds([...selectedKolIds, kolId]);
    }
  };

  const removeKolFromCampaign = (kolId: string) => {
    setSelectedKolIds(selectedKolIds.filter(id => id !== kolId));
  };

  const getSelectedKolDetails = (kolId: string) => {
    return kols.find(k => k.id === kolId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-gray-100 text-gray-800 border-gray-200";
      case "executing": return "bg-blue-100 text-blue-800 border-blue-200";
      case "online": return "bg-green-100 text-green-800 border-green-200";
      case "pending_settlement": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed": return "bg-purple-100 text-purple-800 border-purple-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "待合作";
      case "executing": return "执行中";
      case "online": return "已上线";
      case "pending_settlement": return "待结算";
      case "completed": return "已完成";
      default: return "待合作";
    }
  };

  const updateCampaignStatus = async (campaignId: string, status: CampaignStatus) => {
    await axiosForBackend.patch(`/api/campaigns/${campaignId}`, { status });
    loadCampaigns();
    if (showDetail?.id === campaignId) {
      setShowDetail({ ...showDetail, status });
    }
  };

  // 格式化数字显示（千分位）
  const formatNumber = (value: number | undefined) => {
    if (value === undefined || value === null || value === 0) return "";
    return value.toLocaleString("zh-CN");
  };

  // 解析输入值
  const parseNumberInput = (value: string) => {
    const cleaned = value.replace(/[^\d.-]/g, "");
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  };

  const openEditModal = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setEditStartDate(campaign.start_date ? new Date(campaign.start_date) : undefined);
    setEditEndDate(campaign.end_date ? new Date(campaign.end_date) : undefined);
    setShowEdit(true);
    setShowDetail(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    
    const payload = {
      name: editingCampaign.name,
      product_name: editingCampaign.product_name,
      budget: editingCampaign.budget,
      start_date: editStartDate ? format(editStartDate, "yyyy-MM-dd") : "",
      end_date: editEndDate ? format(editEndDate, "yyyy-MM-dd") : "",
      description: editingCampaign.description,
      platform: editingCampaign.platform,
      category: editingCampaign.category,
      fee: editingCampaign.fee,
      impressions: editingCampaign.impressions,
      collections: editingCampaign.collections,
      store_visits: editingCampaign.store_visits,
      orders: editingCampaign.orders,
      gmv: editingCampaign.gmv,
      roi: editingCampaign.roi,
      post_link: editingCampaign.post_link,
    };
    
    const res = await axiosForBackend.patch(`/api/campaigns/${editingCampaign.id}`, payload);
    if (res.data) {
      setShowEdit(false);
      setEditingCampaign(null);
      loadCampaigns();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">投放合作管理</h1>
          <p className="text-gray-500 mt-1">管理和跟踪您的投放合作项目</p>
        </div>
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> 新建合作
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <CardTitle>创建新合作</CardTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>合作名称</Label>
                  <Input
                    required
                    value={newCampaign.name}
                    onChange={e => setNewCampaign({...newCampaign, name: e.target.value})}
                    placeholder="输入合作名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>投放商品</Label>
                  <Input
                    required
                    value={newCampaign.product_name}
                    onChange={e => setNewCampaign({...newCampaign, product_name: e.target.value})}
                    placeholder="输入商品名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>合作平台</Label>
                  <Select value={newCampaign.platform} onValueChange={v => setNewCampaign({...newCampaign, platform: v})}>
                    <SelectTrigger className="min-w-[140px]">
                      <SelectValue placeholder="选择平台" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>合作品类</Label>
                  <Select value={newCampaign.category} onValueChange={v => setNewCampaign({...newCampaign, category: v})}>
                    <SelectTrigger className="min-w-[140px]">
                      <SelectValue placeholder="选择品类" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>预算 (¥)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">¥</span>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.budget)}
                      onChange={e => setNewCampaign({...newCampaign, budget: parseNumberInput(e.target.value)})}
                      placeholder="输入预算金额"
                      className="pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>合作费用 (¥)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">¥</span>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.fee)}
                      onChange={e => setNewCampaign({...newCampaign, fee: parseNumberInput(e.target.value)})}
                      placeholder="输入合作费用"
                      className="pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>开始日期</Label>
                  <Popover open={startOpen} onOpenChange={setStartOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "yyyy-MM-dd", { locale: zhCN }) : "选择开始日期"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={startDate}
                        onSelect={(date) => {
                          setStartDate(date);
                          setStartOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>结束日期</Label>
                  <Popover open={endOpen} onOpenChange={setEndOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "yyyy-MM-dd", { locale: zhCN }) : "选择结束日期"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={endDate}
                        onSelect={(date) => {
                          setEndDate(date);
                          setEndOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label>合作描述 / 备注</Label>
                <Textarea
                  value={newCampaign.description}
                  onChange={e => setNewCampaign({...newCampaign, description: e.target.value})}
                  placeholder="输入合作描述或备注信息"
                />
              </div>

              {/* 数据指标 */}
              <div className="space-y-3">
                <Label className="text-base font-medium">数据指标</Label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">曝光量</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.impressions)}
                      onChange={e => setNewCampaign({...newCampaign, impressions: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">收藏数</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.collections)}
                      onChange={e => setNewCampaign({...newCampaign, collections: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">进店次数</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.store_visits)}
                      onChange={e => setNewCampaign({...newCampaign, store_visits: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">成交单量</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(newCampaign.orders)}
                      onChange={e => setNewCampaign({...newCampaign, orders: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">GMV (¥)</Label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">¥</span>
                      <Input
                        inputMode="numeric"
                        value={formatNumber(newCampaign.gmv)}
                        onChange={e => setNewCampaign({...newCampaign, gmv: parseNumberInput(e.target.value)})}
                        placeholder="0"
                        className="pl-5"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">ROI</Label>
                    <Input
                      inputMode="decimal"
                      value={newCampaign.roi || ""}
                      onChange={e => {
                        const value = e.target.value;
                        if (/^\d*\.?\d*$/.test(value)) {
                          setNewCampaign({...newCampaign, roi: value === "" ? 0 : parseFloat(value)});
                        }
                      }}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* 发布链接 */}
              <div className="space-y-2">
                <Label>发布链接</Label>
                <Input
                  value={newCampaign.post_link}
                  onChange={e => setNewCampaign({...newCampaign, post_link: e.target.value})}
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-3 border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">关联达人</Label>
                  <span className="text-sm text-gray-500">已选择 {selectedKolIds.length} 位达人</span>
                </div>
                
                <Select onValueChange={addKolToCampaign}>
                  <SelectTrigger className="bg-white min-w-[140px]">
                    <SelectValue placeholder="点击选择要关联的达人..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {kols.filter(k => !selectedKolIds.includes(k.id)).map(kol => (
                      <SelectItem key={kol.id} value={kol.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{kol.nickname}</span>
                          <span className="text-xs text-gray-400">{kol.platform}</span>
                          <span className="text-xs text-gray-400">{kol.kol_type}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedKolIds.length > 0 && (
                  <div className="space-y-2 mt-3">
                    {selectedKolIds.map((kolId) => {
                      const kol = getSelectedKolDetails(kolId);
                      if (!kol) return null;
                      return (
                        <div key={kolId} className="flex items-center gap-3 bg-white p-3 rounded-lg border">
                          <img src={kol.avatar} alt={kol.nickname} className="w-10 h-10 rounded-full" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{kol.nickname}</p>
                            <p className="text-xs text-gray-500">{kol.platform} · {kol.kol_type}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeKolFromCampaign(kolId)}
                            className="p-1 hover:bg-red-100 rounded-full text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  取消
                </Button>
                <Button type="submit">创建合作</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总合作项目</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.length}</h3>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">执行中项目</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.filter(c => c.status === "executing").length}</h3>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总预算</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">¥{campaigns.reduce((sum, c) => sum + (c.budget || 0), 0).toLocaleString()}</h3>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总达人数量</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{campaigns.reduce((sum, c) => sum + (c.kols_count || 0), 0)}</h3>
              </div>
              <div className="h-12 w-12 bg-pink-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-pink-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">合作项目列表</h2>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 min-w-[140px]">
              <SelectValue placeholder="所有状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">所有状态</SelectItem>
              <SelectItem value="pending">待合作</SelectItem>
              <SelectItem value="executing">执行中</SelectItem>
              <SelectItem value="online">已上线</SelectItem>
              <SelectItem value="pending_settlement">待结算</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          {campaigns.map((campaign) => (
            <Card 
              key={campaign.id} 
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setShowDetail(campaign)}
            >
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {campaign.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(campaign.status)}`}>
                          {getStatusText(campaign.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Package className="w-4 h-4" />
                          {campaign.product_name || "未设置商品"}
                        </span>
                        {campaign.platform && (
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded">
                            {PLATFORMS.find(p => p.value === campaign.platform)?.label || campaign.platform}
                          </span>
                        )}
                        {campaign.category && (
                          <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded">
                            {campaign.category}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {campaign.start_date || "未设置"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {campaign.kols_count} 位达人
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 lg:justify-end">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">预算</p>
                      <p className="text-lg font-bold text-gray-900">¥{(campaign.budget || 0).toLocaleString()}</p>
                    </div>
                    {campaign.fee ? (
                      <div className="text-right">
                        <p className="text-sm text-gray-500">费用</p>
                        <p className="text-lg font-bold text-gray-900">¥{campaign.fee.toLocaleString()}</p>
                      </div>
                    ) : null}
                    <div className="text-right">
                      <p className="text-sm text-gray-500">曝光</p>
                      <p className="text-lg font-bold text-gray-900">{(campaign.impressions || 0).toLocaleString()}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-gray-500 hover:text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(campaign);
                      }}
                    >
                      <Pencil className="w-4 h-4" />
                      编辑
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                  {showDetail?.name?.[0]}
                </div>
                <div>
                  <DialogTitle className="text-xl">{showDetail?.name}</DialogTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${getStatusColor(showDetail?.status || "pending")}`}>
                      {getStatusText(showDetail?.status || "pending")}
                    </span>
                    {showDetail?.platform && (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 rounded">
                        {PLATFORMS.find(p => p.value === showDetail?.platform)?.label}
                      </span>
                    )}
                    {showDetail?.category && (
                      <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded">
                        {showDetail?.category}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => showDetail && openEditModal(showDetail)}
              >
                <Pencil className="w-4 h-4" />
                编辑
              </Button>
            </div>
          </DialogHeader>

          {showDetail && (
            <div className="space-y-6 mt-4">
              {/* 状态切换 */}
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-gray-500 py-1">状态切换：</span>
                {(["pending", "executing", "online", "pending_settlement", "completed"] as CampaignStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => updateCampaignStatus(showDetail.id, s)}
                    className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                      showDetail.status === s 
                        ? getStatusColor(s) 
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {getStatusText(s)}
                  </button>
                ))}
              </div>

              {/* 核心数据 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">预算</p>
                  <p className="text-lg font-bold">¥{(showDetail.budget || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">合作费用</p>
                  <p className="text-lg font-bold">¥{(showDetail.fee || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">播放/曝光</p>
                  <p className="text-lg font-bold">{(showDetail.impressions || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">收藏/进店</p>
                  <p className="text-lg font-bold">{(showDetail.collections || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">成交单量</p>
                  <p className="text-lg font-bold">{(showDetail.orders || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">GMV</p>
                  <p className="text-lg font-bold">¥{(showDetail.gmv || 0).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">ROI</p>
                  <p className="text-lg font-bold">{showDetail.roi?.toFixed(2) || "0.00"}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500">进店次数</p>
                  <p className="text-lg font-bold">{(showDetail.store_visits || 0).toLocaleString()}</p>
                </div>
              </div>

              {/* 发布链接 */}
              {showDetail.post_link && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">发布链接：</span>
                  <UniversalLink 
                    to={showDetail.post_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    查看内容 <ExternalLink className="w-3 h-3" />
                  </UniversalLink>
                </div>
              )}

              {/* 基本信息 */}
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">基本信息</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">商品：</span>
                    <span>{showDetail.product_name || "-"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">合作时间：</span>
                    <span>{showDetail.start_date || "-"} ~ {showDetail.end_date || "-"}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">描述：</span>
                    <span>{showDetail.description || "-"}</span>
                  </div>
                </div>
              </div>

              {/* 关联达人 */}
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">关联达人 ({showDetail.kol_ids?.length || 0})</h4>
                <div className="space-y-2">
                  {showDetail.kol_ids?.map((kolId) => {
                    const kol = getSelectedKolDetails(kolId);
                    if (!kol) return null;
                    return (
                      <div key={kolId} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                        <img src={kol.avatar} alt={kol.nickname} className="w-10 h-10 rounded-full" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{kol.nickname}</p>
                          <p className="text-xs text-gray-500">{kol.platform} · {kol.kol_type} · {(kol.fans_count || 0).toLocaleString()} 粉丝</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑合作</DialogTitle>
          </DialogHeader>
          {editingCampaign && (
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>合作名称</Label>
                  <Input
                    required
                    value={editingCampaign.name}
                    onChange={e => setEditingCampaign({...editingCampaign, name: e.target.value})}
                    placeholder="输入合作名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>投放商品</Label>
                  <Input
                    required
                    value={editingCampaign.product_name || ""}
                    onChange={e => setEditingCampaign({...editingCampaign, product_name: e.target.value})}
                    placeholder="输入商品名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>合作平台</Label>
                  <Select value={editingCampaign.platform || ""} onValueChange={v => setEditingCampaign({...editingCampaign, platform: v})}>
                    <SelectTrigger className="min-w-[140px]">
                      <SelectValue placeholder="选择平台" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>合作品类</Label>
                  <Select value={editingCampaign.category || ""} onValueChange={v => setEditingCampaign({...editingCampaign, category: v})}>
                    <SelectTrigger className="min-w-[140px]">
                      <SelectValue placeholder="选择品类" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>预算 (¥)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">¥</span>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.budget)}
                      onChange={e => setEditingCampaign({...editingCampaign, budget: parseNumberInput(e.target.value)})}
                      placeholder="输入预算金额"
                      className="pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>合作费用 (¥)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">¥</span>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.fee)}
                      onChange={e => setEditingCampaign({...editingCampaign, fee: parseNumberInput(e.target.value)})}
                      placeholder="输入合作费用"
                      className="pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>开始日期</Label>
                  <Popover open={editStartOpen} onOpenChange={setEditStartOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {editStartDate ? format(editStartDate, "yyyy-MM-dd", { locale: zhCN }) : "选择开始日期"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={editStartDate}
                        onSelect={(date) => {
                          setEditStartDate(date);
                          setEditStartOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>结束日期</Label>
                  <Popover open={editEndOpen} onOpenChange={setEditEndOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {editEndDate ? format(editEndDate, "yyyy-MM-dd", { locale: zhCN }) : "选择结束日期"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={editEndDate}
                        onSelect={(date) => {
                          setEditEndDate(date);
                          setEditEndOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label>合作描述 / 备注</Label>
                <Textarea
                  value={editingCampaign.description || ""}
                  onChange={e => setEditingCampaign({...editingCampaign, description: e.target.value})}
                  placeholder="输入合作描述或备注信息"
                />
              </div>

              {/* 数据指标 */}
              <div className="space-y-3">
                <Label className="text-base font-medium">数据指标</Label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">曝光量</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.impressions)}
                      onChange={e => setEditingCampaign({...editingCampaign, impressions: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">收藏数</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.collections)}
                      onChange={e => setEditingCampaign({...editingCampaign, collections: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">进店次数</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.store_visits)}
                      onChange={e => setEditingCampaign({...editingCampaign, store_visits: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">成交单量</Label>
                    <Input
                      inputMode="numeric"
                      value={formatNumber(editingCampaign.orders)}
                      onChange={e => setEditingCampaign({...editingCampaign, orders: parseNumberInput(e.target.value)})}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">GMV (¥)</Label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">¥</span>
                      <Input
                        inputMode="numeric"
                        value={formatNumber(editingCampaign.gmv)}
                        onChange={e => setEditingCampaign({...editingCampaign, gmv: parseNumberInput(e.target.value)})}
                        placeholder="0"
                        className="pl-5"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-500">ROI</Label>
                    <Input
                      inputMode="decimal"
                      value={editingCampaign.roi || ""}
                      onChange={e => {
                        const value = e.target.value;
                        if (/^\d*\.?\d*$/.test(value)) {
                          setEditingCampaign({...editingCampaign, roi: value === "" ? 0 : parseFloat(value)});
                        }
                      }}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* 发布链接 */}
              <div className="space-y-2">
                <Label>发布链接</Label>
                <Input
                  value={editingCampaign.post_link || ""}
                  onChange={e => setEditingCampaign({...editingCampaign, post_link: e.target.value})}
                  placeholder="https://..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowEdit(false)}>
                  取消
                </Button>
                <Button type="submit">保存修改</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
