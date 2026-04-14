import { useState, useEffect, useRef } from "react";
import { Plus, Search, Users, Sparkles, Wand2, X, Link2, UserPlus, Instagram, Radio, Video, Tv, Upload, Camera, Heart, LinkIcon, MessageCircle, Megaphone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { axiosForBackend } from "@lark-apaas/client-toolkit/utils/getAxiosForBackend";
import { capabilityClient } from "@lark-apaas/client-toolkit";
import { getDataloom } from "@lark-apaas/client-toolkit/dataloom";
import { getDefaultBucketId } from "@lark-apaas/client-toolkit/tools/storage";
import type { Kol, KolDetail } from "@shared/api.interface";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const platformFilters = [
  { key: "", label: "全部平台" },
  { key: "Instagram", label: "Instagram" },
  { key: "TikTok", label: "TikTok" },
  { key: "Youtube", label: "Youtube" },
  { key: "Facebook", label: "Facebook" },
];

const typeFilters = [
  { key: "", label: "全部类型" },
  { key: "KOL", label: "KOL" },
  { key: "KOC", label: "KOC" },
  { key: "主播", label: "主播" },
  { key: "Amateur", label: "素人" },
];

const cooperationTypes = ["图文植入", "短视频种草", "直播带货", "线下活动", "品牌代言"];
const verifiedTypes = ["蓝V认证", "企业认证", "个人认证", "无认证"];
const contentFormats = ["图文", "短视频", "直播", "长视频"];
const spendingPowers = ["高", "中", "低"];

export default function KOLManagement() {
  const [kols, setKols] = useState<Kol[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ platform: "", kol_type: "", search: "" });
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<"link" | "manual">("link");
  const [scrapeUrl, setScrapeUrl] = useState("");
  const [scrapeLoading, setScrapeLoading] = useState(false);
  const [newKol, setNewKol] = useState<Partial<Kol>>({
    nickname: "", platform: "Instagram", kol_type: "KOC", fans_count: 0,
    engagement_rate: 0, quote_price: 0, account_status: "活跃", tags: [],
    real_name: "", avatar: ""
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingEditAvatar, setUploadingEditAvatar] = useState(false);
  const newKolFileInputRef = useRef<HTMLInputElement>(null);
  const editKolFileInputRef = useRef<HTMLInputElement>(null);
  const [selectedKol, setSelectedKol] = useState<Kol | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  
  // 智能推荐相关
  const [isSmartSearchOpen, setIsSmartSearchOpen] = useState(false);
  const [smartSearchQuery, setSmartSearchQuery] = useState("");
  const [recommendationResult, setRecommendationResult] = useState("");
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendedKols, setRecommendedKols] = useState<Kol[]>([]);
  const [recommendationAnalysis, setRecommendationAnalysis] = useState("");
  
  // 编辑相关
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingKol, setEditingKol] = useState<Partial<KolDetail>>({});
  const [editTab, setEditTab] = useState("basic");

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.platform) params.append("platform", filters.platform);
      if (filters.kol_type) params.append("kol_type", filters.kol_type);
      if (filters.search) params.append("search", filters.search);
      const res = await axiosForBackend.get(`/api/kols?${params.toString()}`);
      let data = res.data;
      if (data && typeof data === "object" && Array.isArray(data.items)) {
        data = data.items;
      }
      setKols(data);
    } catch {
      setKols([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSmartRecommend = async () => {
    if (!smartSearchQuery.trim() || kols.length === 0) return;
    
    setIsRecommending(true);
    setRecommendationResult("");
    setRecommendedKols([]);
    setRecommendationAnalysis("");
    
    const talentInfo = kols.map(k => ({
      id: k.id,
      nickname: k.nickname,
      platform: k.platform,
      kol_type: k.kol_type,
      fans_count: k.fans_count,
      engagement_rate: k.engagement_rate,
      tags: k.tags || [],
      quote_price: k.quote_price
    }));
    
    try {
      let fullResponse = "";
      const stream = capabilityClient
        .load("talent_intelligent_recommendation_1")
        .callStream("textGenerate", {
          search_keywords: smartSearchQuery,
          talent_info_list: JSON.stringify(talentInfo, null, 2),
          output_format: "json"
        });
      
      for await (const chunk of stream) {
        const chunkData = chunk as { content?: string };
        if (chunkData.content) {
          fullResponse += chunkData.content;
        }
      }
      
      // 尝试解析JSON格式
      try {
        const data = JSON.parse(fullResponse);
        setRecommendationAnalysis(data.analysis || "");
        
        // 匹配达人数据
        if (data.recommendations && Array.isArray(data.recommendations)) {
          const recommendedIds = data.recommendations.map((r: { kol_id?: string }) => r.kol_id).filter(Boolean);
          const matchedKols = kols.filter(k => recommendedIds.includes(k.id));
          setRecommendedKols(matchedKols);
        }
      } catch {
        // JSON解析失败，尝试从文本中提取达人ID或昵称
        const matchedKols: Kol[] = [];
        
        // 尝试匹配达人ID (UUID格式)
        const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
        const foundIds: string[] = fullResponse.match(uuidPattern) || [];
        
        // 尝试匹配达人昵称
        kols.forEach(kol => {
          // 通过ID匹配
          if (foundIds.includes(kol.id as string)) {
            matchedKols.push(kol);
          }
          // 通过昵称匹配（如果昵称在文本中）
          else if (fullResponse.includes(kol.nickname)) {
            matchedKols.push(kol);
          }
        });
        
        if (matchedKols.length > 0) {
          setRecommendedKols(matchedKols);
          setRecommendationAnalysis("根据您的需求，为您推荐以下达人：");
        } else {
          // 无法匹配到具体达人，显示提示
          setRecommendationResult("未找到完全匹配的达人，请尝试调整搜索条件。");
        }
      }
    } catch (error) {
      setRecommendationResult("推荐分析出现错误，请稍后重试。");
    } finally {
      setIsRecommending(false);
    }
  };

  const detectPlatformFromUrl = (url: string): string => {
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes("tiktok.com")) return "TikTok";
    if (lowerUrl.includes("instagram.com")) return "Instagram";
    if (lowerUrl.includes("youtube.com") || lowerUrl.includes("youtu.be")) return "Youtube";
    if (lowerUrl.includes("facebook.com")) return "Facebook";
    return "Instagram";
  };

  const extractUsernameFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split("/").filter(Boolean);
      if (pathParts.length > 0) {
        return pathParts[0].replace("@", "");
      }
    } catch {
      const match = url.match(/@([^/\s?]+)/);
      if (match) return match[1];
    }
    return "New Creator";
  };

  const handleScrape = async () => {
    if (!scrapeUrl) return;
    setScrapeLoading(true);
    setTimeout(() => {
      const platform = detectPlatformFromUrl(scrapeUrl);
      const username = extractUsernameFromUrl(scrapeUrl);
      setNewKol({
        ...newKol,
        platform,
        nickname: username,
        fans_count: 123456,
        engagement_rate: 0.05,
        quote_price: 8888,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
      });
      setAddMode("manual");
      setScrapeLoading(false);
    }, 1500);
  };

  const handleAddKol = async () => {
    try {
      const res = await axiosForBackend.post("/api/kols", newKol);
      if (res.data) {
        setKols([res.data, ...kols]);
        setIsAddOpen(false);
        setNewKol({ nickname: "", platform: "Xiaohongshu", kol_type: "KOC", fans_count: 0, engagement_rate: 0, quote_price: 0, account_status: "活跃", tags: [], real_name: "", avatar: "" });
        setScrapeUrl("");
        setAddMode("link");
      }
    } catch {
      // 错误处理
    }
  };

  const handleAvatarUpload = async (file: File, isEdit = false) => {
    if (!file) return;
    
    if (isEdit) {
      setUploadingEditAvatar(true);
    } else {
      setUploadingAvatar(true);
    }
    
    try {
      const dataloom = await getDataloom();
      const { data, error } = await dataloom
        .storage
        .from(getDefaultBucketId())
        .uploadFile(file);
      
      if (error || !data) {
        throw new Error("头像上传失败");
      }
      
      if (isEdit) {
        setEditingKol({ ...editingKol, avatar: data.download_url });
      } else {
        setNewKol({ ...newKol, avatar: data.download_url });
      }
    } catch {
      // 错误处理
    } finally {
      if (isEdit) {
        setUploadingEditAvatar(false);
      } else {
        setUploadingAvatar(false);
      }
    }
  };

  const onAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAvatarUpload(file, isEdit);
    }
  };

  const handleEditKol = async (kol: Kol) => {
    try {
      const res = await axiosForBackend.get(`/api/kols/${kol.id}/detail`);
      setEditingKol(res.data);
      setIsEditOpen(true);
    } catch {
      // 错误处理
    }
  };

  const handleUpdateKol = async () => {
    try {
      const { id, metrics_detail, profile, audience, commercial, events, ...mainData } = editingKol;
      if (id) {
        const updateData = {
          ...mainData,
          ...(profile && { profile }),
          ...(metrics_detail && { metrics: metrics_detail }),
          ...(audience && { audience }),
          ...(commercial && { commercial }),
        };
        await axiosForBackend.put(`/api/kols/${id}/full`, updateData);
        
        // 保存事件数据
        if (events) {
          for (const event of events) {
            if (event.id?.startsWith('temp-')) {
              // 新建事件
              const { id: _, ...newEventData } = event;
              await axiosForBackend.post(`/api/kols/${id}/events`, newEventData);
            } else if (event.id) {
              // 更新事件
              await axiosForBackend.put(`/api/kols/${id}/events/${event.id}`, event);
            }
          }
        }
        
        loadData();
        setIsEditOpen(false);
      }
    } catch {
      // 错误处理
    }
  };

  const formatFansCount = (count: number | undefined | null) => {
    if (count == null) return "0";
    if (count >= 10000) return `${(count / 10000).toFixed(1)}w`;
    return count.toLocaleString();
  };

  const PlatformIcon = ({ platform }: { platform: string }) => {
    const iconClass = "w-5 h-5";
    switch (platform) {
      case "Instagram":
        return <Instagram className={iconClass} />;
      case "TikTok":
        return <Video className={iconClass} />;
      case "Youtube":
        return <Tv className={iconClass} />;
      case "Facebook":
        return <Radio className={iconClass} />;
      default:
        return <UserPlus className={iconClass} />;
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div>
          <h1 className="text-[30px] font-semibold text-[#333333] tracking-tight">
            达人资源库
          </h1>
          <p className="text-[14px] font-normal text-[#999999] mt-1">
            管理核心创作者资产 · 多维数据透视
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" strokeWidth={1.5} />
            <Input
              type="text"
              placeholder="搜索达人昵称..."
              className="pl-10 w-56 h-9 bg-white border-[#e5e7eb] focus:border-[#5E6AD2] focus:ring-[#5E6AD2]/20 text-[14px]"
              onChange={e => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          <Button 
            variant="outline" 
            className="gap-2 h-9 border-[#5E6AD2] text-[#5E6AD2] hover:bg-[#5E6AD2]/10"
            onClick={() => setIsSmartSearchOpen(true)}
          >
            <Wand2 className="w-4 h-4" />
            <span>智能推荐</span>
          </Button>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 h-9 bg-[#5E6AD2] hover:bg-[#4e5ac2] text-white text-[14px] font-medium shadow-sm hover:shadow-md transition-all duration-200">
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>入库</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px] bg-white">
              <DialogHeader>
                <DialogTitle className="text-[16px] font-semibold text-[#333333]">添加新达人</DialogTitle>
              </DialogHeader>

              <div className="py-5 space-y-5">
                <div className="flex bg-[#f8f9fa] p-1 rounded-lg">
                  {(["link", "manual"] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setAddMode(mode)}
                      className={`flex-1 py-2 text-[14px] font-medium rounded-md transition-all duration-200 ${
                        addMode === mode 
                          ? "bg-white text-[#333333] shadow-sm" 
                          : "text-[#666666] hover:text-[#333333]"
                      }`}
                    >
                      {mode === "link" ? "链接抓取" : "手动录入"}
                    </button>
                  ))}
                </div>

                {addMode === "link" ? (
                  <div className="space-y-3">
                    <Label className="text-[14px] font-medium text-[#666666]">达人主页链接</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" strokeWidth={1.5} />
                        <Input
                          className="pl-9 text-[14px]"
                          placeholder="粘贴主页链接..."
                          value={scrapeUrl}
                          onChange={e => setScrapeUrl(e.target.value)}
                        />
                      </div>
                      <Button 
                        onClick={handleScrape} 
                        disabled={!scrapeUrl || scrapeLoading}
                        className="shrink-0 bg-[#5E6AD2] hover:bg-[#4e5ac2]"
                      >
                        {scrapeLoading ? "..." : "抓取"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* 头像上传 */}
                    <div className="flex justify-center">
                      <input
                        type="file"
                        ref={newKolFileInputRef}
                        onChange={e => onAvatarFileChange(e, false)}
                        accept="image/*"
                        className="hidden"
                      />
                      <div
                        onClick={() => newKolFileInputRef.current?.click()}
                        className="relative w-20 h-20 rounded-full bg-[#f0f2f5] border-2 border-dashed border-[#d1d5db] flex items-center justify-center cursor-pointer hover:border-[#5E6AD2] hover:bg-[#f5f6ff] transition-all"
                      >
                        {newKol.avatar ? (
                          <img src={newKol.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <Camera className="w-8 h-8 text-[#9ca3af]" />
                        )}
                        {uploadingAvatar && (
                          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">昵称 *</Label>
                        <Input 
                          value={newKol.nickname} 
                          onChange={e => setNewKol({ ...newKol, nickname: e.target.value })}
                          className="text-[14px]"
                          placeholder="输入达人昵称"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">真实姓名</Label>
                        <Input 
                          value={newKol.real_name} 
                          onChange={e => setNewKol({ ...newKol, real_name: e.target.value })}
                          className="text-[14px]"
                          placeholder="输入真实姓名"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">平台</Label>
                        <Select value={newKol.platform} onValueChange={v => setNewKol({ ...newKol, platform: v })}>
                          <SelectTrigger className="text-[14px] min-w-[140px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Instagram">Instagram</SelectItem>
                            <SelectItem value="TikTok">TikTok</SelectItem>
                            <SelectItem value="Youtube">Youtube</SelectItem>
                            <SelectItem value="Facebook">Facebook</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">类型</Label>
                        <Select value={newKol.kol_type} onValueChange={v => setNewKol({ ...newKol, kol_type: v })}>
                          <SelectTrigger className="text-[14px] min-w-[140px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="KOL">KOL</SelectItem>
                            <SelectItem value="KOC">KOC</SelectItem>
                            <SelectItem value="主播">主播</SelectItem>
                            <SelectItem value="Amateur">素人</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">粉丝数</Label>
                        <Input 
                          type="number" 
                          value={newKol.fans_count} 
                          onChange={e => setNewKol({ ...newKol, fans_count: Number(e.target.value) })}
                          className="text-[14px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">报价 (¥)</Label>
                        <Input 
                          type="number" 
                          value={newKol.quote_price} 
                          onChange={e => setNewKol({ ...newKol, quote_price: Number(e.target.value) })}
                          className="text-[14px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">互动率 (%)</Label>
                        <Input 
                          type="number" 
                          step="0.01"
                          value={newKol.engagement_rate} 
                          onChange={e => setNewKol({ ...newKol, engagement_rate: Number(e.target.value) })}
                          className="text-[14px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[13px] font-medium text-[#666666]">账号状态</Label>
                        <Select value={newKol.account_status} onValueChange={v => setNewKol({ ...newKol, account_status: v })}>
                          <SelectTrigger className="text-[14px] min-w-[140px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="活跃">活跃</SelectItem>
                            <SelectItem value="暂停">暂停</SelectItem>
                            <SelectItem value="封禁">封禁</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button onClick={handleAddKol} className="w-full bg-[#5E6AD2] hover:bg-[#4e5ac2] h-10 text-[14px] font-medium">
                      确认入库
                    </Button>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 pb-2">
        {platformFilters.map(p => (
          <button
            key={p.key}
            onClick={() => setFilters({ ...filters, platform: p.key })}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
              filters.platform === p.key
                ? "bg-[#5E6AD2] text-white"
                : "bg-[#f0f2f5] text-[#666666] hover:bg-[#e5e7eb]"
            }`}
          >
            {p.label}
          </button>
        ))}
        <div className="w-px h-5 bg-[#e5e7eb] mx-1" />
        {typeFilters.map(t => (
          <button
            key={t.key}
            onClick={() => setFilters({ ...filters, kol_type: t.key })}
            className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
              filters.kol_type === t.key
                ? "bg-[#333333] text-white"
                : "bg-white border border-[#e5e7eb] text-[#666666] hover:border-[#5E6AD2] hover:text-[#5E6AD2]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-3 flex items-center justify-center py-20"
            >
              <div className="w-8 h-8 border-2 border-[#e5e7eb] border-t-[#5E6AD2] rounded-full animate-spin" />
            </motion.div>
          ) : kols.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="col-span-3 flex flex-col items-center justify-center py-20"
            >
              <div className="w-24 h-24 mb-4 rounded-full bg-[#f0f2f5] flex items-center justify-center">
                <Users className="w-10 h-10 text-[#999999]" strokeWidth={1.5} />
              </div>
              <p className="text-[16px] font-medium text-[#333333] mb-1">暂无匹配达人</p>
              <p className="text-[14px] text-[#999999] mb-4">尝试调整筛选条件或添加新达人</p>
              <Button 
                onClick={() => setIsAddOpen(true)}
                className="bg-[#5E6AD2] hover:bg-[#4e5ac2]"
              >
                <Plus className="w-4 h-4 mr-2" />
                添加达人
              </Button>
            </motion.div>
          ) : (
            kols.map((kol, index) => (
              <motion.div
                key={kol.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                onHoverStart={() => setHoveredId(kol.id)}
                onHoverEnd={() => setHoveredId(null)}
                onClick={() => setSelectedKol(kol)}
                className="relative cursor-pointer"
              >
                <div
                  className={`bg-white rounded-xl p-5 border transition-all duration-200 ${
                    hoveredId === kol.id
                      ? "border-[#5E6AD2]/30 shadow-[0_8px_16px_rgba(0,0,0,0.08)] scale-[1.01]"
                      : "border-[#e5e7eb] shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={kol.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${kol.id}`}
                        alt={kol.nickname}
                        className="w-12 h-12 rounded-full bg-[#f0f2f5] ring-2 ring-white"
                      />
                      <div>
                        <h3 className="text-[16px] font-semibold text-[#333333] truncate max-w-[140px]">
                          {kol.nickname}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge 
                            variant="secondary" 
                            className="text-[11px] px-1.5 py-0 bg-[#f0f2f5] text-[#666666] font-medium"
                          >
                            {kol.kol_type}
                          </Badge>
                          <span className={`w-2 h-2 rounded-full ${
                            kol.account_status === "活跃" ? "bg-green-500" : 
                            kol.account_status === "暂停" ? "bg-[#f5a623]" : "bg-red-500"
                          }`} />
                        </div>
                      </div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#f8f9fa]">
                      <PlatformIcon platform={kol.platform} />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[14px]">
                      <div className="flex items-center gap-1.5 text-[#666666]">
                        <Users className="w-3.5 h-3.5 text-[#999999]" strokeWidth={1.5} />
                        <span>粉丝数</span>
                      </div>
                      <span className="font-medium text-[#333333]">{formatFansCount(kol.fans_count)}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-[14px]">
                      <div className="flex items-center gap-1.5 text-[#666666]">
                        <Heart className="w-3.5 h-3.5 text-[#999999]" strokeWidth={1.5} />
                        <span>互动率</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-[#f0f2f5] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#5E6AD2] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min((kol.engagement_rate || 0) * 1000, 100)}%` }}
                          />
                        </div>
                        <span className="font-medium text-[#333333] w-10 text-right">
                          {kol.engagement_rate != null && !isNaN(kol.engagement_rate)
                            ? (kol.engagement_rate * 100).toFixed(1) 
                            : "0.0"}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-3 border-t border-[#f0f2f5]">
                      <span className="text-[13px] text-[#999999]">报价</span>
                      <span className="text-[16px] font-semibold text-[#5E6AD2]">
                        ¥{kol.quote_price?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#f0f2f5] flex items-center justify-between">
                    <div className="flex gap-1 flex-wrap">
                      {kol.tags?.slice(0, 2).map((tag, i) => (
                        <span 
                          key={i}
                          className="text-[11px] px-2 py-0.5 bg-[#f0f2f5] text-[#666666] rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditKol(kol);
                      }}
                      className={`text-[13px] font-medium transition-colors duration-200 border-b border-transparent ${
                        hoveredId === kol.id 
                          ? "text-[#5E6AD2] border-[#5E6AD2]" 
                          : "text-[#999999]"
                      }`}
                    >
                      编辑详情
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* 智能推荐弹窗 */}
      <Dialog 
        open={isSmartSearchOpen} 
        onOpenChange={(open) => {
          setIsSmartSearchOpen(open);
          if (!open) {
            setRecommendedKols([]);
            setRecommendationAnalysis("");
            setRecommendationResult("");
            setSmartSearchQuery("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-[#5E6AD2]" />
              AI智能达人推荐
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>描述您需要的达人类型</Label>
              <Textarea
                value={smartSearchQuery}
                onChange={e => setSmartSearchQuery(e.target.value)}
                placeholder="例如：需要一位擅长美妆护肤、粉丝以年轻女性为主的KOL，最好有高端品牌合作经验..."
                className="min-h-[100px]"
              />
            </div>
            <Button 
              onClick={handleSmartRecommend} 
              disabled={isRecommending || !smartSearchQuery.trim()}
              className="w-full bg-[#5E6AD2] hover:bg-[#4e5ac2]"
            >
              {isRecommending ? "分析中..." : "获取推荐"}
            </Button>
            
            {/* 推荐结果卡片展示 */}
            {(recommendedKols.length > 0 || recommendationAnalysis || recommendationResult) && (
              <div className="space-y-4">
                {/* AI分析说明 */}
                {recommendationAnalysis && (
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                    <p className="text-sm text-blue-800">{recommendationAnalysis}</p>
                  </div>
                )}
                
                {/* 纯文本分析结果 */}
                {recommendationResult && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700">{recommendationResult}</p>
                  </div>
                )}
                
                {/* 推荐达人卡片 */}
                {recommendedKols.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-700">推荐达人 ({recommendedKols.length})：</p>
                    <div className="grid grid-cols-2 gap-3">
                      {recommendedKols.map(kol => (
                        <Card 
                          key={kol.id}
                          className="cursor-pointer hover:shadow-md transition-shadow border-gray-200"
                          onClick={() => {
                            setSelectedKol(kol);
                            setIsSmartSearchOpen(false);
                          }}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <img 
                                src={kol.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${kol.id}`}
                                alt={kol.nickname}
                                className="w-12 h-12 rounded-full bg-gray-100"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm truncate text-gray-900">{kol.nickname}</h4>
                                <p className="text-xs text-gray-500">
                                  {kol.platform} · {kol.kol_type}
                                </p>
                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-600">
                                  <span>{formatFansCount(kol.fans_count)}粉丝</span>
                                  <span>¥{(kol.quote_price || 0).toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑达人弹窗 */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑达人信息</DialogTitle>
          </DialogHeader>
          <Tabs value={editTab} onValueChange={setEditTab} className="mt-4">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="basic">基本信息</TabsTrigger>
              <TabsTrigger value="profile">账号画像</TabsTrigger>
              <TabsTrigger value="metrics">内容表现</TabsTrigger>
              <TabsTrigger value="audience">粉丝洞察</TabsTrigger>
              <TabsTrigger value="commercial">商业合作</TabsTrigger>
              <TabsTrigger value="events">达人事项目</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              {/* 头像上传 */}
              <div className="flex justify-center">
                <input
                  type="file"
                  ref={editKolFileInputRef}
                  onChange={e => onAvatarFileChange(e, true)}
                  accept="image/*"
                  className="hidden"
                />
                <div
                  onClick={() => editKolFileInputRef.current?.click()}
                  className="relative w-24 h-24 rounded-full bg-[#f0f2f5] border-2 border-dashed border-[#d1d5db] flex items-center justify-center cursor-pointer hover:border-[#5E6AD2] hover:bg-[#f5f6ff] transition-all"
                >
                  {editingKol.avatar ? (
                    <img src={editingKol.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${editingKol.id}`} alt="avatar" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <Camera className="w-10 h-10 text-[#9ca3af]" />
                  )}
                  {uploadingEditAvatar && (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>昵称</Label>
                  <Input 
                    value={editingKol.nickname || ""} 
                    onChange={e => setEditingKol({ ...editingKol, nickname: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>真实姓名</Label>
                  <Input 
                    value={editingKol.real_name || ""} 
                    onChange={e => setEditingKol({ ...editingKol, real_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>平台</Label>
                  <Select value={editingKol.platform} onValueChange={v => setEditingKol({ ...editingKol, platform: v })}>
                    <SelectTrigger className="min-w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="TikTok">TikTok</SelectItem>
                      <SelectItem value="Youtube">Youtube</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>类型</Label>
                  <Select value={editingKol.kol_type} onValueChange={v => setEditingKol({ ...editingKol, kol_type: v })}>
                    <SelectTrigger className="min-w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KOL">KOL</SelectItem>
                      <SelectItem value="KOC">KOC</SelectItem>
                      <SelectItem value="主播">主播</SelectItem>
                      <SelectItem value="Amateur">素人</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>粉丝数</Label>
                  <Input 
                    type="number" 
                    value={editingKol.fans_count || 0} 
                    onChange={e => setEditingKol({ ...editingKol, fans_count: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>报价 (¥)</Label>
                  <Input 
                    type="number" 
                    value={editingKol.quote_price || 0} 
                    onChange={e => setEditingKol({ ...editingKol, quote_price: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>互动率 (%)</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={(editingKol.engagement_rate || 0) * 100} 
                    onChange={e => setEditingKol({ ...editingKol, engagement_rate: Number(e.target.value) / 100 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>账号状态</Label>
                  <Select value={editingKol.account_status} onValueChange={v => setEditingKol({ ...editingKol, account_status: v })}>
                    <SelectTrigger className="min-w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="活跃">活跃</SelectItem>
                      <SelectItem value="暂停">暂停</SelectItem>
                      <SelectItem value="封禁">封禁</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="profile" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>账号简介</Label>
                  <Textarea 
                    value={editingKol.profile?.bio || ""} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      profile: { ...editingKol.profile, bio: e.target.value } as any
                    })}
                    placeholder="达人账号简介"
                  />
                </div>
                <div className="space-y-2">
                  <Label>认证类型</Label>
                  <Select 
                    value={editingKol.profile?.verified_type || ""} 
                    onValueChange={v => setEditingKol({ 
                      ...editingKol, 
                      profile: { ...editingKol.profile, verified_type: v } as any
                    })}
                  >
                    <SelectTrigger className="min-w-[140px]"><SelectValue placeholder="选择认证类型" /></SelectTrigger>
                    <SelectContent>
                      {verifiedTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>内容形式</Label>
                  <Select 
                    value={editingKol.profile?.content_format || ""} 
                    onValueChange={v => setEditingKol({ 
                      ...editingKol, 
                      profile: { ...editingKol.profile, content_format: v } as any
                    })}
                  >
                    <SelectTrigger className="min-w-[140px]"><SelectValue placeholder="选择内容形式" /></SelectTrigger>
                    <SelectContent>
                      {contentFormats.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>地区</Label>
                  <Input 
                    value={editingKol.profile?.region || ""} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      profile: { ...editingKol.profile, region: e.target.value } as any
                    })}
                    placeholder="如：上海、北京"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>月均发文数</Label>
                  <Input 
                    type="number" 
                    value={editingKol.metrics_detail?.monthly_posts || 0} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, monthly_posts: Number(e.target.value) } as any
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>平均点赞数</Label>
                  <Input 
                    type="number" 
                    value={editingKol.metrics_detail?.avg_likes || 0} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, avg_likes: Number(e.target.value) } as any
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>平均评论数</Label>
                  <Input 
                    type="number" 
                    value={editingKol.metrics_detail?.avg_comments || 0} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, avg_comments: Number(e.target.value) } as any
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>平均收藏数</Label>
                  <Input 
                    type="number" 
                    value={editingKol.metrics_detail?.avg_saves || 0} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, avg_saves: Number(e.target.value) } as any
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>完播率 (%)</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={(editingKol.metrics_detail?.completion_rate || 0) * 100} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, completion_rate: Number(e.target.value) / 100 } as any
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>爆款内容占比 (%)</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={(editingKol.metrics_detail?.viral_content_ratio || 0) * 100} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      metrics_detail: { ...editingKol.metrics_detail, viral_content_ratio: Number(e.target.value) / 100 } as any
                    })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audience" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>消费能力</Label>
                  <Select 
                    value={editingKol.audience?.spending_power || ""} 
                    onValueChange={v => setEditingKol({ 
                      ...editingKol, 
                      audience: { ...editingKol.audience, spending_power: v } as any
                    })}
                  >
                    <SelectTrigger className="min-w-[140px]"><SelectValue placeholder="选择消费能力" /></SelectTrigger>
                    <SelectContent>
                      {spendingPowers.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="commercial" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>档期可用性</Label>
                  <Input 
                    value={editingKol.commercial?.available_slots || ""} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      commercial: { ...editingKol.commercial, available_slots: e.target.value } as any
                    })}
                    placeholder="如：2024年Q1已满，Q2可约"
                  />
                </div>
                <div className="space-y-2">
                  <Label>返点比例 (%)</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={(editingKol.commercial?.commission_rate || 0) * 100} 
                    onChange={e => setEditingKol({ 
                      ...editingKol, 
                      commercial: { ...editingKol.commercial, commission_rate: Number(e.target.value) / 100 } as any
                    })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="events" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-medium">达人事项目</Label>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      const newEvent = {
                        id: `temp-${Date.now()}`,
                        kol_id: editingKol.id || '',
                        event_type: '合作',
                        event_date: new Date().toISOString().split('T')[0],
                        title: '',
                        description: '',
                        status: '进行中',
                        impact: ''
                      };
                      setEditingKol({
                        ...editingKol,
                        events: [...(editingKol.events || []), newEvent]
                      });
                    }}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    添加事件
                  </Button>
                </div>
                
                {(editingKol.events || []).length === 0 ? (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                    暂无事件记录，点击上方按钮添加
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {(editingKol.events || []).map((event, index) => (
                      <div key={event.id} className="border rounded-lg p-4 bg-gray-50 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs text-gray-500">事件类型</Label>
                            <Select 
                              value={event.event_type || '合作'} 
                              onValueChange={v => {
                                const updatedEvents = [...(editingKol.events || [])];
                                updatedEvents[index] = { ...event, event_type: v };
                                setEditingKol({ ...editingKol, events: updatedEvents });
                              }}
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="合作">合作</SelectItem>
                                <SelectItem value="直播">直播</SelectItem>
                                <SelectItem value="内容发布">内容发布</SelectItem>
                                <SelectItem value="里程碑">里程碑</SelectItem>
                                <SelectItem value="其他">其他</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-gray-500">事件日期</Label>
                            <Input 
                              type="date"
                              value={event.event_date || ''} 
                              onChange={e => {
                                const updatedEvents = [...(editingKol.events || [])];
                                updatedEvents[index] = { ...event, event_date: e.target.value };
                                setEditingKol({ ...editingKol, events: updatedEvents });
                              }}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-gray-500">事件标题</Label>
                          <Input 
                            value={event.title || ''} 
                            placeholder="输入事件标题"
                            onChange={e => {
                              const updatedEvents = [...(editingKol.events || [])];
                              updatedEvents[index] = { ...event, title: e.target.value };
                              setEditingKol({ ...editingKol, events: updatedEvents });
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-gray-500">事件描述</Label>
                          <Textarea 
                            value={event.description || ''} 
                            placeholder="输入事件描述"
                            className="min-h-[60px]"
                            onChange={e => {
                              const updatedEvents = [...(editingKol.events || [])];
                              updatedEvents[index] = { ...event, description: e.target.value };
                              setEditingKol({ ...editingKol, events: updatedEvents });
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs text-gray-500">状态</Label>
                            <Select 
                              value={event.status || '进行中'} 
                              onValueChange={v => {
                                const updatedEvents = [...(editingKol.events || [])];
                                updatedEvents[index] = { ...event, status: v };
                                setEditingKol({ ...editingKol, events: updatedEvents });
                              }}
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="计划中">计划中</SelectItem>
                                <SelectItem value="进行中">进行中</SelectItem>
                                <SelectItem value="已完成">已完成</SelectItem>
                                <SelectItem value="已取消">已取消</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-end justify-end">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => {
                                const updatedEvents = (editingKol.events || []).filter((_, i) => i !== index);
                                setEditingKol({ ...editingKol, events: updatedEvents });
                              }}
                            >
                              删除
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>取消</Button>
            <Button onClick={handleUpdateKol} className="bg-[#5E6AD2] hover:bg-[#4e5ac2]">保存修改</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <AnimatePresence>
        {selectedKol && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
            onClick={() => setSelectedKol(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-2xl"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-[#5E6AD2] via-[#7B82E3] to-[#5E6AD2] rounded-2xl blur-lg opacity-20" />
              <div className="relative bg-white rounded-2xl p-8 shadow-2xl">
                <button
                  onClick={() => setSelectedKol(null)}
                  className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#f0f2f5] transition-colors"
                >
                  <X className="w-5 h-5 text-[#999999]" strokeWidth={1.5} />
                </button>

                <div className="flex items-start gap-5 mb-6">
                  <div className="relative shrink-0">
                    <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#5E6AD2] to-[#7B82E3] blur-sm opacity-30" />
                    <img
                      src={selectedKol.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedKol.id}`}
                      alt={selectedKol.nickname}
                      className="relative w-16 h-16 rounded-full ring-4 ring-white bg-[#f0f2f5]"
                    />
                  </div>
                  <div className="flex-1 pt-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-[20px] font-semibold text-[#333333]">{selectedKol.nickname}</h2>
                      <Badge className="bg-[#eef0ff] text-[#5E6AD2] hover:bg-[#eef0ff] text-[12px]">
                        {selectedKol.platform}
                      </Badge>
                      <Badge variant="secondary" className="text-[12px] bg-[#f0f2f5]">
                        {selectedKol.kol_type}
                      </Badge>
                    </div>
                    {selectedKol.real_name && (
                      <p className="text-[13px] text-[#999999] mt-1">真实姓名: {selectedKol.real_name}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`w-2 h-2 rounded-full ${
                        selectedKol.account_status === "活跃" ? "bg-green-500" : 
                        selectedKol.account_status === "暂停" ? "bg-[#f5a623]" : "bg-red-500"
                      }`} />
                      <span className="text-[13px] text-[#666666]">{selectedKol.account_status}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { icon: Users, label: "粉丝数", value: formatFansCount(selectedKol.fans_count) },
                    { icon: Heart, label: "互动率", value: `${(selectedKol.engagement_rate * 100).toFixed(1)}%` },
                    { icon: MessageCircle, label: "报价", value: `¥${selectedKol.quote_price?.toLocaleString()}` },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      className="bg-[#f8f9fa] rounded-xl p-4 text-center"
                    >
                      <item.icon className="w-5 h-5 mx-auto mb-2 text-[#5E6AD2]" strokeWidth={1.5} />
                      <p className="text-[18px] font-semibold text-[#333333]">{item.value}</p>
                      <p className="text-[12px] text-[#999999] mt-0.5">{item.label}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="bg-[#f8f9fa] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-[#5E6AD2]" strokeWidth={1.5} />
                    <h3 className="text-[14px] font-medium text-[#333333]">能力雷达</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={selectedKol.metrics || []} cx="50%" cy="50%" outerRadius="65%">
                      <PolarGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "#666666", fontSize: 11 }}
                        tickLine={false}
                      />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: "#999999" }} tickCount={4} />
                      <Radar
                        name="能力值"
                        dataKey="value"
                        stroke="#5E6AD2"
                        fill="#5E6AD2"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* 达人事项目 */}
                {(selectedKol as KolDetail).events && (selectedKol as KolDetail).events!.length > 0 && (
                  <div className="mt-6 bg-[#f8f9fa] rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Megaphone className="w-4 h-4 text-[#5E6AD2]" strokeWidth={1.5} />
                      <h3 className="text-[14px] font-medium text-[#333333]">达人事项目 ({(selectedKol as KolDetail).events!.length})</h3>
                    </div>
                    <div className="space-y-3 max-h-[200px] overflow-y-auto">
                      {(selectedKol as KolDetail).events!.map((event, index) => (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-white rounded-lg p-3 border border-[#e5e7eb]"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge className="text-[10px] bg-[#eef0ff] text-[#5E6AD2] hover:bg-[#eef0ff]">
                                  {event.event_type || '其他'}
                                </Badge>
                                <span className="text-[12px] text-[#999999]">{event.event_date}</span>
                                <Badge 
                                  variant="outline" 
                                  className={`text-[10px] ${
                                    event.status === '已完成' ? 'border-green-200 text-green-600' :
                                    event.status === '进行中' ? 'border-blue-200 text-blue-600' :
                                    event.status === '计划中' ? 'border-yellow-200 text-yellow-600' :
                                    'border-gray-200 text-gray-500'
                                  }`}
                                >
                                  {event.status || '进行中'}
                                </Badge>
                              </div>
                              <p className="text-[13px] font-medium text-[#333333]">{event.title}</p>
                              {event.description && (
                                <p className="text-[12px] text-[#666666] mt-1 line-clamp-2">{event.description}</p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <Button 
                    variant="outline" 
                    className="flex-1 h-10 text-[14px] border-[#e5e7eb] text-[#666666] hover:border-[#5E6AD2] hover:text-[#5E6AD2]"
                    onClick={() => {
                      setSelectedKol(null);
                      handleEditKol(selectedKol);
                    }}
                  >
                    编辑详情
                  </Button>
                  <Button 
                    className="flex-1 h-10 text-[14px] bg-[#5E6AD2] hover:bg-[#4e5ac2]"
                    onClick={() => {
                      setSelectedKol(null);
                    }}
                  >
                    建立合作
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
