import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq, and, ilike, or, sql } from 'drizzle-orm';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import {
  kols,
  kolProfiles,
  kolMetrics,
  kolAudience,
  kolCommercial,
  kolEvents,
} from '@server/database/schema';
import type {
  KolListParams,
  CreateKolRequest,
  UpdateKolRequest,
  CreateKolProfileRequest,
  CreateKolMetricsRequest,
  CreateKolAudienceRequest,
  CreateKolCommercialRequest,
  CreateKolEventRequest,
  UpdateKolEventRequest,
} from '@shared/api.interface';

// 将数据库驼峰命名转换为 API 蛇形命名
function formatKolResponse(kol: any) {
  return {
    id: kol.id,
    nickname: kol.nickname,
    real_name: kol.realName,
    platform: kol.platform,
    kol_type: kol.kolType,
    fans_count: kol.fansCount,
    engagement_rate: kol.engagementRate,
    quote_price: kol.quotePrice,
    account_status: kol.accountStatus,
    avatar: kol.avatar,
    tags: kol.tags,
    created_at: kol.createdAt,
    updated_at: kol.updatedAt,
  };
}

// 格式化 profile 响应
function formatProfileResponse(profile: any) {
  if (!profile) return null;
  return {
    id: profile.id,
    kol_id: profile.kolId,
    bio: profile.bio,
    verified_type: profile.verifiedType,
    content_categories: profile.contentCategories,
    content_format: profile.contentFormat,
    region: profile.region,
  };
}

// 格式化 metrics 响应
function formatMetricsResponse(metrics: any) {
  if (!metrics) return null;
  return {
    id: metrics.id,
    kol_id: metrics.kolId,
    monthly_posts: metrics.monthlyPosts,
    avg_likes: metrics.avgLikes,
    avg_comments: metrics.avgComments,
    avg_saves: metrics.avgSaves,
    completion_rate: metrics.completionRate,
    viral_content_ratio: metrics.viralContentRatio,
    content_keywords: metrics.contentKeywords,
  };
}

// 格式化 audience 响应
function formatAudienceResponse(audience: any) {
  if (!audience) return null;
  return {
    id: audience.id,
    kol_id: audience.kolId,
    age_distribution: audience.ageDistribution,
    gender_ratio: audience.genderRatio,
    region_distribution: audience.regionDistribution,
    spending_power: audience.spendingPower,
    interest_tags: audience.interestTags,
  };
}

// 格式化 commercial 响应
function formatCommercialResponse(commercial: any) {
  if (!commercial) return null;
  return {
    id: commercial.id,
    kol_id: commercial.kolId,
    past_brands: commercial.pastBrands,
    preferred_categories: commercial.preferredCategories,
    available_slots: commercial.availableSlots,
    cooperation_types: commercial.cooperationTypes,
    commission_rate: commercial.commissionRate,
  };
}

// 格式化 event 响应
function formatEventResponse(event: any) {
  if (!event) return null;
  return {
    id: event.id,
    kol_id: event.kolId,
    event_type: event.eventType,
    event_date: event.eventDate,
    title: event.title,
    description: event.description,
    related_campaign_id: event.relatedCampaignId,
    status: event.status,
    impact: event.impact,
    created_at: event.createdAt,
    updated_at: event.updatedAt,
  };
}

@Injectable()
export class KolService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async findAll(params: KolListParams) {
    const { platform, kol_type, search, page = 1, pageSize = 20 } = params;
    const limit = Math.min(pageSize, 50);
    const offset = (page - 1) * limit;

    let query = this.db.select().from(kols);

    const conditions = [];
    if (platform) {
      conditions.push(eq(kols.platform, platform));
    }
    if (kol_type) {
      conditions.push(eq(kols.kolType, kol_type));
    }
    if (search) {
      conditions.push(
        or(
          ilike(kols.nickname, `%${search}%`),
          ilike(kols.realName, `%${search}%`),
        ),
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    const [data, countResult] = await Promise.all([
      query.limit(limit).offset(offset),
      this.db.select({ count: sql<number>`count(*)` }).from(kols),
    ]);

    // 生成6芒星雷达图数据
    const items = data.map((kol) => ({
      ...formatKolResponse(kol),
      metrics: this.generateRadarData(kol.id),
    }));

    return {
      items,
      total: Number(countResult[0]?.count || 0),
      page,
      pageSize: limit,
    };
  }

  private generateRadarData(kolId: string) {
    // 基于kolId生成稳定的随机数
    const seed = kolId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = (min: number, max: number) => {
      const x = Math.sin(seed + max) * 10000;
      return Math.floor((x - Math.floor(x)) * (max - min) + min);
    };

    return [
      { subject: '粉丝力', value: random(60, 95), fullMark: 100 },
      { subject: '互动力', value: random(60, 95), fullMark: 100 },
      { subject: '内容力', value: random(60, 95), fullMark: 100 },
      { subject: '种草力', value: random(60, 95), fullMark: 100 },
      { subject: '性价比', value: random(60, 95), fullMark: 100 },
      { subject: '成长性', value: random(60, 95), fullMark: 100 },
    ];
  }

  async findOne(id: string) {
    const result = await this.db.select().from(kols).where(eq(kols.id, id)).limit(1);
    if (result.length === 0) {
      throw new NotFoundException('达人不存在');
    }
    return {
      ...formatKolResponse(result[0]),
      metrics: this.generateRadarData(id),
    };
  }

  async findDetail(id: string) {
    const kol = await this.findOne(id);
    const [profile, metrics, audience, commercial, events] = await Promise.all([
      this.getProfile(id),
      this.getMetrics(id),
      this.getAudience(id),
      this.getCommercial(id),
      this.getEvents(id),
    ]);

    return {
      ...kol,
      profile: formatProfileResponse(profile),
      metrics_detail: formatMetricsResponse(metrics),
      audience: formatAudienceResponse(audience),
      commercial: formatCommercialResponse(commercial),
      events: events.map(formatEventResponse),
    };
  }

  async create(data: CreateKolRequest, userId?: string) {
    // 如果没有头像，使用默认头像
    const avatar = data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`;
    
    const result = await this.db
      .insert(kols)
      .values({
        ...data,
        avatar,
        kolType: data.kol_type,
        fansCount: data.fans_count,
        engagementRate: data.engagement_rate,
        quotePrice: data.quote_price,
        accountStatus: data.account_status || '活跃',
        realName: data.real_name,
      })
      .returning();
    return formatKolResponse(result[0]);
  }

  async update(id: string, data: UpdateKolRequest) {
    const updateData: Partial<typeof kols.$inferInsert> = {};
    if (data.nickname !== undefined) updateData.nickname = data.nickname;
    if (data.real_name !== undefined) updateData.realName = data.real_name;
    if (data.platform !== undefined) updateData.platform = data.platform;
    if (data.kol_type !== undefined) updateData.kolType = data.kol_type;
    if (data.fans_count !== undefined) updateData.fansCount = data.fans_count;
    if (data.engagement_rate !== undefined)
      updateData.engagementRate = data.engagement_rate;
    if (data.quote_price !== undefined) updateData.quotePrice = data.quote_price;
    if (data.account_status !== undefined)
      updateData.accountStatus = data.account_status;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.tags !== undefined) updateData.tags = data.tags;

    const result = await this.db
      .update(kols)
      .set(updateData)
      .where(eq(kols.id, id))
      .returning();

    if (result.length === 0) {
      throw new NotFoundException('达人不存在');
    }
    return result[0];
  }

  async remove(id: string) {
    const result = await this.db.delete(kols).where(eq(kols.id, id)).returning();
    if (result.length === 0) {
      throw new NotFoundException('达人不存在');
    }
    return { success: true };
  }

  // Profile methods
  async getProfile(kolId: string) {
    const result = await this.db
      .select()
      .from(kolProfiles)
      .where(eq(kolProfiles.kolId, kolId))
      .limit(1);
    return result[0] || null;
  }

  async createProfile(data: CreateKolProfileRequest) {
    const result = await this.db
      .insert(kolProfiles)
      .values({
        kolId: data.kol_id,
        bio: data.bio,
        verifiedType: data.verified_type,
        contentCategories: data.content_categories,
        contentFormat: data.content_format,
        region: data.region,
      })
      .returning();
    return result[0];
  }

  // Metrics methods
  async getMetrics(kolId: string) {
    const result = await this.db
      .select()
      .from(kolMetrics)
      .where(eq(kolMetrics.kolId, kolId))
      .limit(1);
    return result[0] || null;
  }

  async createMetrics(data: CreateKolMetricsRequest) {
    const result = await this.db
      .insert(kolMetrics)
      .values({
        kolId: data.kol_id,
        monthlyPosts: data.monthly_posts,
        avgLikes: data.avg_likes,
        avgComments: data.avg_comments,
        avgSaves: data.avg_saves,
        completionRate: data.completion_rate,
        viralContentRatio: data.viral_content_ratio,
        contentKeywords: data.content_keywords,
      })
      .returning();
    return result[0];
  }

  // Audience methods
  async getAudience(kolId: string) {
    const result = await this.db
      .select()
      .from(kolAudience)
      .where(eq(kolAudience.kolId, kolId))
      .limit(1);
    return result[0] || null;
  }

  async createAudience(data: CreateKolAudienceRequest) {
    const result = await this.db
      .insert(kolAudience)
      .values({
        kolId: data.kol_id,
        ageDistribution: data.age_distribution,
        genderRatio: data.gender_ratio,
        regionDistribution: data.region_distribution,
        spendingPower: data.spending_power,
        interestTags: data.interest_tags,
      })
      .returning();
    return result[0];
  }

  // Commercial methods
  async getCommercial(kolId: string) {
    const result = await this.db
      .select()
      .from(kolCommercial)
      .where(eq(kolCommercial.kolId, kolId))
      .limit(1);
    return result[0] || null;
  }

  async createCommercial(data: CreateKolCommercialRequest) {
    const result = await this.db
      .insert(kolCommercial)
      .values({
        kolId: data.kol_id,
        pastBrands: data.past_brands,
        preferredCategories: data.preferred_categories,
        availableSlots: data.available_slots,
        cooperationTypes: data.cooperation_types,
        commissionRate: data.commission_rate,
      })
      .returning();
    return result[0];
  }

  // Update methods for related tables
  async updateProfile(kolId: string, data: Partial<CreateKolProfileRequest>) {
    const updateData: any = {};
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.verified_type !== undefined) updateData.verifiedType = data.verified_type;
    if (data.content_categories !== undefined) updateData.contentCategories = data.content_categories;
    if (data.content_format !== undefined) updateData.contentFormat = data.content_format;
    if (data.region !== undefined) updateData.region = data.region;

    // 如果没有要更新的字段，检查记录是否存在
    if (Object.keys(updateData).length === 0) {
      const existing = await this.getProfile(kolId);
      if (existing) return existing;
      // 如果数据中有 id 但没有其他字段，也创建新记录
      return this.createProfile({ kol_id: kolId, ...data } as CreateKolProfileRequest);
    }

    const result = await this.db
      .update(kolProfiles)
      .set(updateData)
      .where(eq(kolProfiles.kolId, kolId))
      .returning();
    
    if (result.length === 0) {
      // 如果不存在则创建
      return this.createProfile({ kol_id: kolId, ...data } as CreateKolProfileRequest);
    }
    return result[0];
  }

  async updateMetrics(kolId: string, data: Partial<CreateKolMetricsRequest>) {
    const updateData: any = {};
    if (data.monthly_posts !== undefined) updateData.monthlyPosts = data.monthly_posts;
    if (data.avg_likes !== undefined) updateData.avgLikes = data.avg_likes;
    if (data.avg_comments !== undefined) updateData.avgComments = data.avg_comments;
    if (data.avg_saves !== undefined) updateData.avgSaves = data.avg_saves;
    if (data.completion_rate !== undefined) updateData.completionRate = data.completion_rate;
    if (data.viral_content_ratio !== undefined) updateData.viralContentRatio = data.viral_content_ratio;
    if (data.content_keywords !== undefined) updateData.contentKeywords = data.content_keywords;

    // 如果没有要更新的字段，检查记录是否存在
    if (Object.keys(updateData).length === 0) {
      const existing = await this.getMetrics(kolId);
      if (existing) return existing;
      return this.createMetrics({ kol_id: kolId, ...data } as CreateKolMetricsRequest);
    }

    const result = await this.db
      .update(kolMetrics)
      .set(updateData)
      .where(eq(kolMetrics.kolId, kolId))
      .returning();
    
    if (result.length === 0) {
      return this.createMetrics({ kol_id: kolId, ...data } as CreateKolMetricsRequest);
    }
    return result[0];
  }

  async updateAudience(kolId: string, data: Partial<CreateKolAudienceRequest>) {
    const updateData: any = {};
    if (data.age_distribution !== undefined) updateData.ageDistribution = data.age_distribution;
    if (data.gender_ratio !== undefined) updateData.genderRatio = data.gender_ratio;
    if (data.region_distribution !== undefined) updateData.regionDistribution = data.region_distribution;
    if (data.spending_power !== undefined) updateData.spendingPower = data.spending_power;
    if (data.interest_tags !== undefined) updateData.interestTags = data.interest_tags;

    // 如果没有要更新的字段，检查记录是否存在
    if (Object.keys(updateData).length === 0) {
      const existing = await this.getAudience(kolId);
      if (existing) return existing;
      return this.createAudience({ kol_id: kolId, ...data } as CreateKolAudienceRequest);
    }

    const result = await this.db
      .update(kolAudience)
      .set(updateData)
      .where(eq(kolAudience.kolId, kolId))
      .returning();
    
    if (result.length === 0) {
      return this.createAudience({ kol_id: kolId, ...data } as CreateKolAudienceRequest);
    }
    return result[0];
  }

  async updateCommercial(kolId: string, data: Partial<CreateKolCommercialRequest>) {
    const updateData: any = {};
    if (data.past_brands !== undefined) updateData.pastBrands = data.past_brands;
    if (data.preferred_categories !== undefined) updateData.preferredCategories = data.preferred_categories;
    if (data.available_slots !== undefined) updateData.availableSlots = data.available_slots;
    if (data.cooperation_types !== undefined) updateData.cooperationTypes = data.cooperation_types;
    if (data.commission_rate !== undefined) updateData.commissionRate = data.commission_rate;

    // 如果没有要更新的字段，检查记录是否存在
    if (Object.keys(updateData).length === 0) {
      const existing = await this.getCommercial(kolId);
      if (existing) return existing;
      return this.createCommercial({ kol_id: kolId, ...data } as CreateKolCommercialRequest);
    }

    const result = await this.db
      .update(kolCommercial)
      .set(updateData)
      .where(eq(kolCommercial.kolId, kolId))
      .returning();
    
    if (result.length === 0) {
      return this.createCommercial({ kol_id: kolId, ...data } as CreateKolCommercialRequest);
    }
    return result[0];
  }

  // Full update with all related tables
  async updateFull(id: string, data: any) {
    // 更新主表
    const mainData: Partial<UpdateKolRequest> = {};
    if (data.nickname !== undefined) mainData.nickname = data.nickname;
    if (data.real_name !== undefined) mainData.real_name = data.real_name;
    if (data.platform !== undefined) mainData.platform = data.platform;
    if (data.kol_type !== undefined) mainData.kol_type = data.kol_type;
    if (data.fans_count !== undefined) mainData.fans_count = data.fans_count;
    if (data.engagement_rate !== undefined) mainData.engagement_rate = data.engagement_rate;
    if (data.quote_price !== undefined) mainData.quote_price = data.quote_price;
    if (data.account_status !== undefined) mainData.account_status = data.account_status;
    if (data.avatar !== undefined) mainData.avatar = data.avatar;
    if (data.tags !== undefined) mainData.tags = data.tags;

    if (Object.keys(mainData).length > 0) {
      await this.update(id, mainData);
    }

    // 更新关联表
    if (data.profile) {
      await this.updateProfile(id, data.profile);
    }
    if (data.metrics) {
      await this.updateMetrics(id, data.metrics);
    }
    if (data.audience) {
      await this.updateAudience(id, data.audience);
    }
    if (data.commercial) {
      await this.updateCommercial(id, data.commercial);
    }

    return this.findDetail(id);
  }

  // Event methods
  async getEvents(kolId: string) {
    const result = await this.db
      .select()
      .from(kolEvents)
      .where(eq(kolEvents.kolId, kolId))
      .orderBy(sql`${kolEvents.eventDate} DESC`);
    return result;
  }

  async createEvent(data: CreateKolEventRequest) {
    const result = await this.db
      .insert(kolEvents)
      .values({
        kolId: data.kol_id,
        eventType: data.event_type,
        eventDate: data.event_date,
        title: data.title,
        description: data.description,
        relatedCampaignId: data.related_campaign_id,
        status: data.status,
        impact: data.impact,
      })
      .returning();
    return result[0];
  }

  async updateEvent(eventId: string, data: UpdateKolEventRequest) {
    const updateData: any = {};
    if (data.event_type !== undefined) updateData.eventType = data.event_type;
    if (data.event_date !== undefined) updateData.eventDate = data.event_date;
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.related_campaign_id !== undefined) updateData.relatedCampaignId = data.related_campaign_id;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.impact !== undefined) updateData.impact = data.impact;

    const result = await this.db
      .update(kolEvents)
      .set(updateData)
      .where(eq(kolEvents.id, eventId))
      .returning();
    
    if (result.length === 0) {
      throw new NotFoundException('事件不存在');
    }
    return result[0];
  }

  async removeEvent(eventId: string) {
    const result = await this.db
      .delete(kolEvents)
      .where(eq(kolEvents.id, eventId))
      .returning();
    
    if (result.length === 0) {
      throw new NotFoundException('事件不存在');
    }
    return { success: true };
  }
}
