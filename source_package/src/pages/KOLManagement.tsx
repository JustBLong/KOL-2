import { useState, useEffect } from "react";
import { Search, Filter, Plus, Eye, MoreHorizontal, TrendingUp, Users, DollarSign, X, ChevronLeft, ChevronRight, Link as LinkIcon, Edit2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";

// --- Types ---
interface Kol {
  id: number;
  name: string;
  platform: string;
  category: string;
  fans_count: number;
  engagement_rate: number;
  avg_interaction?: number;
  cpe?: number;
  quote_price: number;
  tags?: string;
  tier: string;
  avatar?: string;
  // Metrics for Radar Chart
  metrics?: {
    subject: string;
    A: number;
    fullMark: number;
  }[];
}

// --- Mock Data Generator ---
const generateMockKols = (count: number): Kol[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1000,
    name: `Creator ${i + 1}`,
    platform: i % 3 === 0 ? "Xiaohongshu" : i % 3 === 1 ? "Douyin" : "Weibo",
    category: ["Beauty", "Tech", "Lifestyle", "Fashion"][i % 4],
    fans_count: Math.floor(Math.random() * 1000000) + 50000,
    engagement_rate: Math.random() * 0.1,
    quote_price: Math.floor(Math.random() * 50000) + 5000,
    tier: ["KOL", "KOC", "Amateur"][i % 3],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`,
    metrics: [
      { subject: '粉丝力', A: Math.floor(Math.random() * 40) + 60, fullMark: 100 },
      { subject: '互动力', A: Math.floor(Math.random() * 40) + 60, fullMark: 100 },
      { subject: '内容力', A: Math.floor(Math.random() * 40) + 60, fullMark: 100 },
      { subject: '种草力', A: Math.floor(Math.random() * 40) + 60, fullMark: 100 },
      { subject: '性价比', A: Math.floor(Math.random() * 40) + 60, fullMark: 100 },
    ]
  }));
};

export default function KOLManagement() {
  const [kols, setKols] = useState<Kol[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ platform: "", tier: "", search: "" });
  
  // Add KOL State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<'link' | 'manual'>('link');
  const [scrapeUrl, setScrapeUrl] = useState("");
  const [scrapeLoading, setScrapeLoading] = useState(false);
  const [newKol, setNewKol] = useState<Partial<Kol>>({
    name: "", platform: "Xiaohongshu", category: "Beauty", fans_count: 0, 
    engagement_rate: 0, quote_price: 0, tier: "KOC"
  });

  // Detail Modal State
  const [selectedKolIndex, setSelectedKolIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.platform) params.append("platform", filters.platform);
            if (filters.tier) params.append("tier", filters.tier);
            if (filters.search) params.append("search", filters.search);
            
            const res = await fetch(`/api/kols?${params.toString()}`);
            let data = await res.json();
            if (!data || data.length === 0) {
                data = generateMockKols(9); 
            }
            setKols(data);
        } catch (e) {
            console.error("Failed to load", e);
            setKols(generateMockKols(9));
        } finally {
            setLoading(false);
        }
    };
    loadData();
  }, [filters]);

  // Handlers
  const handleScrape = async () => {
    if (!scrapeUrl) return;
    setScrapeLoading(true);
    // Mock scraping delay
    setTimeout(() => {
        setNewKol({
            ...newKol,
            name: "New Creator",
            fans_count: 123456,
            engagement_rate: 0.05,
            quote_price: 8888,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`
        });
        setAddMode('manual');
        setScrapeLoading(false);
    }, 1500);
  };

  const handleAddKol = async () => {
    const kolToAdd = {
        ...newKol,
        id: Date.now(),
        metrics: [
            { subject: '粉丝力', A: 80, fullMark: 100 },
            { subject: '互动力', A: 75, fullMark: 100 },
            { subject: '内容力', A: 85, fullMark: 100 },
            { subject: '种草力', A: 70, fullMark: 100 },
            { subject: '性价比', A: 90, fullMark: 100 },
        ]
    } as Kol;
    
    setKols([kolToAdd, ...kols]);
    setIsAddOpen(false);
    // Reset form
    setNewKol({ name: "", platform: "Xiaohongshu", category: "Beauty", fans_count: 0, engagement_rate: 0, quote_price: 0, tier: "KOC" });
    setScrapeUrl("");
    setAddMode('link');
  };

  const navigateDetail = (newDirection: number) => {
    if (selectedKolIndex === null) return;
    const newIndex = selectedKolIndex + newDirection;
    if (newIndex >= 0 && newIndex < kols.length) {
      setDirection(newDirection);
      setSelectedKolIndex(newIndex);
    }
  };

  // Noise Texture
  const NoiseOverlay = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 mix-blend-overlay" 
         style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-light tracking-tight text-slate-900">
              达人资源 <span className="text-slate-400 font-thin">/ Library</span>
            </h1>
            <p className="text-slate-500 max-w-lg leading-relaxed">
              管理您的核心创作者资产。通过多维数据透视，精准匹配品牌调性。
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="搜索姓名或标签..." 
                className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all w-64 shadow-sm"
                onChange={e => setFilters({...filters, search: e.target.value})}
              />
            </div>
            
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>入库</span>
                </motion.button>
              </DialogTrigger>
              <DialogContent className="bg-white/95 backdrop-blur-xl border-slate-200 sm:max-w-[500px]">
                 <DialogHeader>
                  <DialogTitle>添加新达人</DialogTitle>
                </DialogHeader>
                
                <div className="py-4 space-y-6">
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        <button 
                            onClick={() => setAddMode('link')}
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${addMode === 'link' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            链接抓取
                        </button>
                        <button 
                            onClick={() => setAddMode('manual')}
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${addMode === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            手动录入
                        </button>
                    </div>

                    {addMode === 'link' ? (
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-2">达人主页链接</label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input 
                                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                            placeholder="粘贴小红书/抖音/微博主页链接..."
                                            value={scrapeUrl}
                                            onChange={e => setScrapeUrl(e.target.value)}
                                        />
                                    </div>
                                    <button 
                                        onClick={handleScrape}
                                        disabled={!scrapeUrl || scrapeLoading}
                                        className="px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[80px]"
                                    >
                                        {scrapeLoading ? '...' : '抓取'}
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 mt-2">系统将自动解析头像、昵称、粉丝数等基础信息。</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-500">昵称</label>
                                    <input 
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newKol.name}
                                        onChange={e => setNewKol({...newKol, name: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-500">平台</label>
                                    <select 
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newKol.platform}
                                        onChange={e => setNewKol({...newKol, platform: e.target.value})}
                                    >
                                        <option value="Xiaohongshu">小红书</option>
                                        <option value="Douyin">抖音</option>
                                        <option value="Weibo">微博</option>
                                    </select>
                                </div>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-500">粉丝数</label>
                                    <input 
                                        type="number"
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newKol.fans_count}
                                        onChange={e => setNewKol({...newKol, fans_count: Number(e.target.value)})}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-slate-500">报价 (¥)</label>
                                    <input 
                                        type="number"
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newKol.quote_price}
                                        onChange={e => setNewKol({...newKol, quote_price: Number(e.target.value)})}
                                    />
                                </div>
                             </div>
                             <button 
                                onClick={handleAddKol}
                                className="w-full py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors mt-2"
                             >
                                确认入库
                             </button>
                        </div>
                    )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-200/60">
           {['全部', 'Xiaohongshu', 'Douyin', 'Weibo'].map(p => (
               <button 
                key={p}
                onClick={() => setFilters({...filters, platform: p === '全部' ? '' : p})}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                    (p === '全部' && !filters.platform) || filters.platform === p 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
               >
                   {p === 'Xiaohongshu' ? '小红书' : p === 'Douyin' ? '抖音' : p === 'Weibo' ? '微博' : p}
               </button>
           ))}
           <div className="w-px h-6 bg-slate-200 mx-2" />
           <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors">
               <Filter className="w-3.5 h-3.5" />
               <span>高级筛选</span>
           </button>
        </div>

        {/* Bento Grid Layout */}
        <Reorder.Group 
            axis="y" 
            values={kols} 
            onReorder={setKols}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
            <AnimatePresence>
                {kols.map((kol, index) => (
                    <Reorder.Item 
                        key={kol.id} 
                        value={kol}
                        initial={{ opacity: 0, y: 20, x: 20 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ 
                            duration: 0.4, 
                            delay: index * 0.05,
                            type: "spring",
                            stiffness: 300,
                            damping: 30
                        }}
                        className="group relative cursor-grab active:cursor-grabbing"
                    >
                        {/* Card Container */}
                        <motion.div 
                            className="relative h-full bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                            whileHover={{ 
                                y: -4, 
                                scale: 1.01,
                                borderColor: "rgba(99, 102, 241, 0.4)",
                                boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)"
                            }}
                            onClick={() => { setSelectedKolIndex(index); setDirection(0); }}
                        >
                            <NoiseOverlay />
                            
                            {/* Card Content */}
                            <div className="relative z-10 p-6 flex flex-col h-full aspect-[4/3]">
                                {/* Top Row */}
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-white shadow-sm flex items-center justify-center overflow-hidden">
                                                {kol.avatar ? (
                                                    <img src={kol.avatar} alt={kol.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-lg font-bold text-slate-400">{kol.name[0]}</span>
                                                )}
                                            </div>
                                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] ${
                                                kol.platform === 'Xiaohongshu' ? 'bg-red-500 text-white' :
                                                kol.platform === 'Douyin' ? 'bg-black text-white' : 'bg-yellow-400 text-white'
                                            }`}>
                                                {kol.platform[0]}
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-900 leading-tight">{kol.name}</h3>
                                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-medium tracking-wide uppercase">
                                                {kol.tier}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <button className="text-slate-400 hover:text-indigo-500 transition-colors p-1">
                                        <MoreHorizontal className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Base Metrics (Hidden on Hover) */}
                                <motion.div 
                                    className="grid grid-cols-2 gap-4 mb-6 flex-1"
                                    initial={{ opacity: 1 }}
                                    whileHover={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                                            <Users className="w-3.5 h-3.5" />
                                            <span>粉丝量</span>
                                        </div>
                                        <p className="text-lg font-semibold text-slate-700 font-mono tracking-tight">
                                            {(kol.fans_count / 10000).toFixed(1)}
                                            <span className="text-sm text-slate-400 ml-0.5">w</span>
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                                            <DollarSign className="w-3.5 h-3.5" />
                                            <span>报价</span>
                                        </div>
                                        <p className="text-lg font-semibold text-slate-700 font-mono tracking-tight">
                                            ¥{(kol.quote_price / 1000).toFixed(1)}
                                            <span className="text-sm text-slate-400 ml-0.5">k</span>
                                        </p>
                                    </div>
                                    <div className="col-span-2 pt-2">
                                        <div className="flex flex-wrap gap-2">
                                            <span className="px-2 py-1 bg-slate-50 text-slate-500 text-xs rounded border border-slate-100">{kol.category}</span>
                                            <span className="px-2 py-1 bg-slate-50 text-slate-500 text-xs rounded border border-slate-100">高互动</span>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Radar Chart Overlay (Visible on Hover) */}
                                <motion.div 
                                    className="absolute inset-0 top-20 z-20 flex items-center justify-center pointer-events-none"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileHover={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="w-full h-40">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={kol.metrics || []}>
                                                <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                                                <Radar
                                                    name={kol.name}
                                                    dataKey="A"
                                                    stroke="#6366f1"
                                                    strokeWidth={2}
                                                    fill="#818cf8"
                                                    fillOpacity={0.3}
                                                />
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </motion.div>
                                
                                {/* Decorative Gradient Line */}
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500/40 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            </div>
                        </motion.div>
                    </Reorder.Item>
                ))}
            </AnimatePresence>
        </Reorder.Group>
        
        {/* Full Screen Detail Modal */}
        <AnimatePresence>
            {selectedKolIndex !== null && kols[selectedKolIndex] && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <motion.div 
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedKolIndex(null)}
                    />
                    <motion.div 
                        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[80vh]"
                        layoutId={`card-${kols[selectedKolIndex].id}`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                        {/* Navigation Controls */}
                        <button 
                            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 backdrop-blur rounded-full shadow-lg flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:scale-110 transition-all disabled:opacity-0"
                            onClick={(e) => { e.stopPropagation(); navigateDetail(-1); }}
                            disabled={selectedKolIndex <= 0}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 backdrop-blur rounded-full shadow-lg flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:scale-110 transition-all disabled:opacity-0"
                            onClick={(e) => { e.stopPropagation(); navigateDetail(1); }}
                            disabled={selectedKolIndex >= kols.length - 1}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                        <button 
                            className="absolute top-4 right-4 z-20 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                            onClick={() => setSelectedKolIndex(null)}
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {/* Parallax Content Container */}
                        <div className="flex w-full h-full relative overflow-hidden">
                            <AnimatePresence initial={false} custom={direction} mode="popLayout">
                                <motion.div 
                                    key={selectedKolIndex}
                                    custom={direction}
                                    variants={{
                                        enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }),
                                        center: { x: 0, opacity: 1 },
                                        exit: (direction: number) => ({ x: direction < 0 ? '100%' : '-100%', opacity: 0 })
                                    }}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    className="absolute inset-0 flex flex-col md:flex-row w-full h-full"
                                >
                                    {/* Left Panel: Visual & Core Info */}
                                    <div className="w-full md:w-1/3 bg-slate-50 p-8 flex flex-col items-center justify-center border-r border-slate-100 relative overflow-hidden">
                                        <NoiseOverlay />
                                        <div className="relative z-10 text-center">
                                            <div className="w-32 h-32 rounded-full bg-white p-1 shadow-xl mb-6 mx-auto">
                                                <img src={kols[selectedKolIndex].avatar} alt="" className="w-full h-full rounded-full object-cover" />
                                            </div>
                                            <h2 className="text-2xl font-bold text-slate-900 mb-2">{kols[selectedKolIndex].name}</h2>
                                            <div className="flex items-center justify-center gap-2 mb-6">
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium text-white ${
                                                    kols[selectedKolIndex].platform === 'Xiaohongshu' ? 'bg-red-500' :
                                                    kols[selectedKolIndex].platform === 'Douyin' ? 'bg-black' : 'bg-yellow-400'
                                                }`}>
                                                    {kols[selectedKolIndex].platform}
                                                </span>
                                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-700">
                                                    {kols[selectedKolIndex].tier}
                                                </span>
                                            </div>
                                            <div className="flex gap-4 justify-center">
                                                <div className="text-center">
                                                    <p className="text-sm text-slate-400">粉丝数</p>
                                                    <p className="text-xl font-bold text-slate-700">{(kols[selectedKolIndex].fans_count/10000).toFixed(1)}w</p>
                                                </div>
                                                <div className="w-px h-10 bg-slate-200" />
                                                <div className="text-center">
                                                    <p className="text-sm text-slate-400">报价</p>
                                                    <p className="text-xl font-bold text-slate-700">¥{(kols[selectedKolIndex].quote_price/1000).toFixed(1)}k</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Panel: Detailed Analytics */}
                                    <div className="w-full md:w-2/3 p-8 overflow-y-auto bg-white">
                                        <div className="space-y-8">
                                            <div>
                                                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                                                    六维能力模型
                                                </h3>
                                                <div className="h-64 w-full bg-slate-50 rounded-xl border border-slate-100">
                                                     <ResponsiveContainer width="100%" height="100%">
                                                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={kols[selectedKolIndex].metrics || []}>
                                                            <PolarGrid />
                                                            <PolarAngleAxis dataKey="subject" />
                                                            <Radar name={kols[selectedKolIndex].name} dataKey="A" stroke="#6366f1" fill="#818cf8" fillOpacity={0.5} />
                                                        </RadarChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-6">
                                                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-indigo-100 transition-colors">
                                                    <p className="text-sm text-slate-500 mb-1">互动率</p>
                                                    <p className="text-2xl font-bold text-slate-800">{(kols[selectedKolIndex].engagement_rate * 100).toFixed(2)}%</p>
                                                    <div className="mt-2 w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                                        <div className="h-full bg-green-500" style={{ width: `${kols[selectedKolIndex].engagement_rate * 500}%` }} />
                                                    </div>
                                                </div>
                                                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-indigo-100 transition-colors">
                                                    <p className="text-sm text-slate-500 mb-1">CPE (互动成本)</p>
                                                    <p className="text-2xl font-bold text-slate-800">¥{((kols[selectedKolIndex].quote_price / (kols[selectedKolIndex].fans_count * kols[selectedKolIndex].engagement_rate)) || 0).toFixed(2)}</p>
                                                    <p className="text-xs text-green-600 mt-1">低于大盘 12%</p>
                                                </div>
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-semibold text-slate-900 mb-4">近期笔记表现</h3>
                                                <div className="space-y-3">
                                                    {[1, 2, 3].map((_, i) => (
                                                        <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group">
                                                            <div className="w-16 h-12 bg-slate-200 rounded-md overflow-hidden">
                                                                <img src={`https://source.unsplash.com/random/100x100?sig=${i+kols[selectedKolIndex].id}`} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="text-sm font-medium text-slate-800 line-clamp-1">
                                                                    {['夏季防晒大作战，这几款真的绝了！', '沉浸式护肤 | 25岁抗初老干货分享', '平价好物开箱，学生党必看'][i]}
                                                                </p>
                                                                <p className="text-xs text-slate-400 mt-1">发布于 2天前</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-sm font-bold text-slate-700">{Math.floor(Math.random()*5000)+1000}</p>
                                                                <p className="text-xs text-slate-400">互动</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end pt-4">
                                                <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-medium shadow-lg hover:bg-slate-800 hover:scale-105 transition-all">
                                                    <Edit2 className="w-4 h-4" />
                                                    编辑达人信息
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
}
