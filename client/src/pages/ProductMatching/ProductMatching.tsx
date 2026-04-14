import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Sparkles, CheckCircle, TrendingUp, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { axiosForBackend } from "@lark-apaas/client-toolkit/utils/getAxiosForBackend";
import { logger } from '@lark-apaas/client-toolkit/logger';

interface KolMatch {
  id: number;
  name: string;
  platform: string;
  fans_count: number;
  engagement_rate: number;
  quote_price: number;
}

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
  const [results, setResults] = useState<KolMatch[]>([]);
  const [loading, setLoading] = useState(false);

  const handleMatch = async () => {
    setLoading(true);
    try {
      const res = await axiosForBackend.post("/api/match", criteria);
      setResults(res.data);
    } catch (err) {
      logger.error(err);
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
      const res = await axiosForBackend.post("/api/match", miningCriteria);
      setResults(res.data.filter((k: KolMatch) => k.engagement_rate > 0.05));
    } catch (err) {
      logger.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCooperate = async (kol: KolMatch) => {
    navigate(`/cooperations?productId=${id}&kolId=${kol.id}&kolName=${encodeURIComponent(kol.name)}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/products")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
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
            <div className="space-y-2">
              <Label>分类</Label>
              <Select value={criteria.category} onValueChange={value => setCriteria({...criteria, category: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beauty">美妆</SelectItem>
                  <SelectItem value="Food">食品</SelectItem>
                  <SelectItem value="Tech">科技</SelectItem>
                  <SelectItem value="Fashion">时尚</SelectItem>
                  <SelectItem value="Travel">旅行</SelectItem>
                  <SelectItem value="Parenting">母婴</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>平台</Label>
              <Select value={criteria.platform} onValueChange={value => setCriteria({...criteria, platform: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Xiaohongshu">小红书</SelectItem>
                  <SelectItem value="Douyin">抖音</SelectItem>
                  <SelectItem value="Weibo">微博</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {activeTab === "match" && (
              <div className="space-y-2">
                <Label>最高预算 (¥)</Label>
                <Input
                  type="number"
                  value={criteria.budget}
                  onChange={e => setCriteria({...criteria, budget: parseInt(e.target.value) || 0})}
                />
              </div>
            )}
            <Button
              onClick={activeTab === "match" ? handleMatch : handleMining}
              className="w-full gap-2"
              disabled={loading}
            >
              {loading ? "处理中..." : (
                activeTab === "match" ? <><Sparkles className="w-4 h-4" /> 开始 AI 匹配</> : <><TrendingUp className="w-4 h-4" /> 挖掘潜力 KOC</>
              )}
            </Button>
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
                      <Button onClick={() => handleCooperate(kol)} size="sm">
                        建立合作
                      </Button>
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
