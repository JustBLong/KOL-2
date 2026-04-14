import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Search, Sparkles, CheckCircle, TrendingUp, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function ProductMatching() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("match");
  const [criteria, setCriteria] = useState({
    category: "Beauty",
    platform: "Xiaohongshu",
    budget: 50000,
    minFans: 10000,
    maxFans: 1000000
  });
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Load product details to pre-fill criteria (mock)
  useEffect(() => {
    // In a real app, fetch product by ID and set category
  }, [id]);

  const handleMatch = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(criteria)
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMining = async () => {
    setLoading(true);
    const miningCriteria = {
      ...criteria,
      minFans: 1000,
      maxFans: 50000,
      budget: 1000000
    };
    
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(miningCriteria)
      });
      const data = await res.json();
      setResults(data.filter((k: any) => k.engagement_rate > 0.05));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCooperate = async (kol: any) => {
    // Navigate to create cooperation with this KOL and Product
    navigate(`/cooperations?productId=${id}&kolId=${kol.id}&kolName=${encodeURIComponent(kol.name)}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/products")} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-3xl font-bold tracking-tight">商品达人匹配</h1>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => { setActiveTab("match"); setResults([]); }}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-md transition-all",
              activeTab === "match" ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-900"
            )}
          >
            AI 智能匹配
          </button>
          <button
            onClick={() => { setActiveTab("mining"); setResults([]); }}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-md transition-all",
              activeTab === "mining" ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-900"
            )}
          >
            潜力达人挖掘
          </button>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>
              {activeTab === "match" ? "投放条件" : "挖掘参数"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">分类</label>
              <select 
                className="w-full mt-1 border rounded-md p-2"
                value={criteria.category}
                onChange={e => setCriteria({...criteria, category: e.target.value})}
              >
                <option>Beauty</option>
                <option>Food</option>
                <option>Tech</option>
                <option>Fashion</option>
                <option>Travel</option>
                <option>Parenting</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">平台</label>
              <select 
                className="w-full mt-1 border rounded-md p-2"
                value={criteria.platform}
                onChange={e => setCriteria({...criteria, platform: e.target.value})}
              >
                <option>Xiaohongshu</option>
                <option>Douyin</option>
                <option>Weibo</option>
              </select>
            </div>
            {activeTab === "match" && (
              <div>
                <label className="text-sm font-medium">最高预算 (¥)</label>
                <input 
                  type="number" 
                  className="w-full mt-1 border rounded-md p-2"
                  value={criteria.budget}
                  onChange={e => setCriteria({...criteria, budget: parseInt(e.target.value)})}
                />
              </div>
            )}
            <button 
              onClick={activeTab === "match" ? handleMatch : handleMining}
              className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? "处理中..." : (
                activeTab === "match" ? <><Sparkles className="w-4 h-4" /> 开始 AI 匹配</> : <><TrendingUp className="w-4 h-4" /> 挖掘潜力 KOC</>
              )}
            </button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>匹配结果</CardTitle>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                {activeTab === "match" ? "运行匹配算法以查看结果。" : "开始挖掘以发现潜力新星。"}
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((kol) => (
                  <div key={kol.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                        {kol.name[0]}
                      </div>
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {kol.name}
                          {activeTab === "mining" && <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">高潜力</span>}
                        </div>
                        <div className="text-sm text-gray-500">
                          {kol.platform} • {(kol.fans_count / 10000).toFixed(1)}w 粉丝
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div>
                        <div className="font-bold text-indigo-600">¥{kol.quote_price.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">
                          互动率: {(kol.engagement_rate * 100).toFixed(1)}%
                        </div>
                      </div>
                      <button 
                        onClick={() => handleCooperate(kol)}
                        className="bg-indigo-600 text-white px-3 py-1.5 rounded text-sm hover:bg-indigo-700"
                      >
                        建立合作
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
