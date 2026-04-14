/**
 * 达人(KOL)相关接口类型定义
 */

// 达人主数据
export interface Kol {
  id: string;
  nickname: string;
  real_name?: string;
  platform: string;
  kol_type: string;
  fans_count: number;
  engagement_rate: number;
  quote_price: number;
  account_status: string;
  avatar?: string;
  tags: string[];
  metrics?: KolMetricsRadar[];
  created_at?: string;
  updated_at?: string;
}

// 6芒星雷达图数据
export interface KolMetricsRadar {
  subject: string;
  value: number;
  fullMark: number;
}

// 账号画像扩展
export interface KolProfile {
  id: string;
  kol_id: string;
  bio?: string;
  verified_type?: string;
  content_categories?: string[];
  content_format?: string;
  region?: string;
}

// 内容表现数据
export interface KolMetrics {
  id: string;
  kol_id: string;
  monthly_posts: number;
  avg_likes: number;
  avg_comments: number;
  avg_saves: number;
  completion_rate: number;
  viral_content_ratio: number;
  content_keywords: string[];
}

// 粉丝洞察数据
export interface KolAudience {
  id: string;
  kol_id: string;
  age_distribution?: {
    "18-24": number;
    "25-34": number;
    "35+": number;
  };
  gender_ratio?: {
    male: number;
    female: number;
    other: number;
  };
  region_distribution?: {
    tier1: number;
    tier2: number;
    tier3: number;
  };
  spending_power?: string;
  interest_tags: string[];
}

// 商业合作数据
export interface KolCommercial {
  id: string;
  kol_id: string;
  past_brands: string[];
  preferred_categories: string[];
  available_slots?: string;
  cooperation_types: string[];
  commission_rate: number;
}

// 达人事项目
export interface KolEvent {
  id: string;
  kol_id: string;
  event_type?: string;
  event_date?: string;
  title?: string;
  description?: string;
  related_campaign_id?: string;
  related_campaign_name?: string;
  status?: string;
  impact?: string;
  created_at?: string;
  updated_at?: string;
}

// 达人详情（包含所有扩展数据）
export interface KolDetail extends Kol {
  profile?: KolProfile;
  metrics_detail?: KolMetrics;
  audience?: KolAudience;
  commercial?: KolCommercial;
  events?: KolEvent[];
}

// 查询参数
export interface KolListParams {
  platform?: string;
  kol_type?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

// 列表响应
export interface KolListResponse {
  items: Kol[];
  total: number;
  page: number;
  pageSize: number;
}

// 创建达人请求
export interface CreateKolRequest {
  nickname: string;
  real_name?: string;
  platform: string;
  kol_type: string;
  fans_count: number;
  engagement_rate: number;
  quote_price: number;
  account_status?: string;
  avatar?: string;
  tags?: string[];
}

// 更新达人请求
export interface UpdateKolRequest extends Partial<CreateKolRequest> {}

// 创建扩展数据请求
export interface CreateKolProfileRequest {
  kol_id: string;
  bio?: string;
  verified_type?: string;
  content_categories?: string[];
  content_format?: string;
  region?: string;
}

export interface CreateKolMetricsRequest {
  kol_id: string;
  monthly_posts?: number;
  avg_likes?: number;
  avg_comments?: number;
  avg_saves?: number;
  completion_rate?: number;
  viral_content_ratio?: number;
  content_keywords?: string[];
}

export interface CreateKolAudienceRequest {
  kol_id: string;
  age_distribution?: KolAudience["age_distribution"];
  gender_ratio?: KolAudience["gender_ratio"];
  region_distribution?: KolAudience["region_distribution"];
  spending_power?: string;
  interest_tags?: string[];
}

export interface CreateKolCommercialRequest {
  kol_id: string;
  past_brands?: string[];
  preferred_categories?: string[];
  available_slots?: string;
  cooperation_types?: string[];
  commission_rate?: number;
}

// 创建达人事项目请求
export interface CreateKolEventRequest {
  kol_id: string;
  event_type?: string;
  event_date?: string;
  title?: string;
  description?: string;
  related_campaign_id?: string;
  status?: string;
  impact?: string;
}

// 更新达人事项目请求
export interface UpdateKolEventRequest extends Partial<CreateKolEventRequest> {}

// 投放合作项目
export interface Campaign {
  id: string;
  name: string;
  product_name: string;
  budget: number;
  start_date?: string;
  end_date?: string;
  description?: string;
  status: 'pending' | 'executing' | 'online' | 'pending_settlement' | 'completed';
  progress: number;
  kols_count: number;
  impressions: number;
  // 新增字段
  platform?: string;
  category?: string;
  fee?: number;
  collections?: number;
  store_visits?: number;
  orders?: number;
  gmv?: number;
  roi?: number;
  post_link?: string;
  kol_ids?: string[];
  kol_list?: Kol[];
  created_at?: string;
}

// 创建合作项目请求
export interface CreateCampaignRequest {
  name: string;
  product_name: string;
  budget: number;
  start_date?: string;
  end_date?: string;
  description?: string;
  status?: string;
  progress?: number;
  kols_count?: number;
  impressions?: number;
  kol_ids?: string[];
  // 新增字段
  platform?: string;
  category?: string;
  fee?: number;
  collections?: number;
  store_visits?: number;
  orders?: number;
  gmv?: number;
  roi?: number;
  post_link?: string;
}

// 更新达人完整信息（包含关联表）
export interface UpdateKolFullRequest extends Partial<CreateKolRequest> {
  profile?: Partial<CreateKolProfileRequest>;
  metrics?: Partial<CreateKolMetricsRequest>;
  audience?: Partial<CreateKolAudienceRequest>;
  commercial?: Partial<CreateKolCommercialRequest>;
}

// 数据分析概览响应
export interface AnalyticsOverview {
  stats: {
    totalCampaigns: number;
    onlineCampaigns: number;
    totalFee: number;
    totalCommission: number;
    totalGmv: number;
    totalOrders: number;
    overallRoi: number;
    statusDistribution: {
      pending: number;
      executing: number;
      online: number;
      pending_settlement: number;
      completed: number;
    };
  };
  charts: {
    topKolsByGmv: Array<{
      nickname: string;
      gmv: number;
      roi: number;
      orders: number;
    }>;
    kolRoiComparison: Array<{
      nickname: string;
      roi: number;
    }>;
    trendByDate: Array<{
      date: string;
      impressions: number;
      gmv: number;
      orders: number;
      roi: number;
    }>;
    platformComparison: Array<{
      platform: string;
      cost: number;
      gmv: number;
      roi: number;
    }>;
    costBenefit: Array<{
      date: string;
      cost: number;
      gmv: number;
      profit: number;
    }>;
  };
}
