import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { eq, sql, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { campaigns, kols } from '@server/database/schema';
import type { CreateCampaignRequest } from '@shared/api.interface';

@Injectable()
export class CampaignService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  // 转换驼峰命名为蛇形命名
  private formatCampaignResponse(campaign: any) {
    return {
      ...campaign,
      product_name: campaign.productName,
      start_date: campaign.startDate,
      end_date: campaign.endDate,
      kols_count: campaign.kolsCount,
      kol_ids: campaign.kolIds,
      store_visits: campaign.storeVisits,
      post_link: campaign.postLink,
      created_at: campaign.createdAt,
    };
  }

  async findAll(status?: string) {
    let query = this.db.select().from(campaigns);
    
    if (status) {
      query = query.where(eq(campaigns.status, status)) as typeof query;
    }
    
    const result = await query.orderBy(sql`${campaigns.createdAt} DESC`);
    return result.map(c => this.formatCampaignResponse(c));
  }

  async findOne(id: string) {
    const result = await this.db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, id))
      .limit(1);
    
    if (result.length === 0) {
      throw new NotFoundException('项目不存在');
    }
    
    const campaign = result[0];
    
    // 查询关联的达人
    let kolList: any[] = [];
    if (campaign.kolIds && campaign.kolIds.length > 0) {
      kolList = await this.db
        .select()
        .from(kols)
        .where(inArray(kols.id, campaign.kolIds));
    }
    
    return {
      ...this.formatCampaignResponse(campaign),
      kol_list: kolList,
    };
  }

  async create(data: CreateCampaignRequest) {
    const insertData: any = {
      name: data.name,
      budget: data.budget || 0,
      status: data.status || 'pending',
      progress: data.progress || 0,
      kolsCount: data.kol_ids?.length || 0,
      impressions: data.impressions || 0,
      kolIds: data.kol_ids || [],
    };

    if (data.product_name) insertData.productName = data.product_name;
    if (data.start_date) insertData.startDate = data.start_date;
    if (data.end_date) insertData.endDate = data.end_date;
    if (data.description) insertData.description = data.description;
    if (data.platform) insertData.platform = data.platform;
    if (data.category) insertData.category = data.category;
    if (data.fee !== undefined) insertData.fee = data.fee;
    if (data.collections !== undefined) insertData.collections = data.collections;
    if (data.store_visits !== undefined) insertData.storeVisits = data.store_visits;
    if (data.orders !== undefined) insertData.orders = data.orders;
    if (data.gmv !== undefined) insertData.gmv = data.gmv;
    if (data.roi !== undefined) insertData.roi = data.roi;
    if (data.post_link) insertData.postLink = data.post_link;

    const result = await this.db.insert(campaigns).values(insertData).returning();
    return this.formatCampaignResponse(result[0]);
  }

  async update(id: string, data: any) {
    const updateData: any = {};
    
    if (data.name !== undefined) updateData.name = data.name;
    if (data.budget !== undefined) updateData.budget = data.budget;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.progress !== undefined) updateData.progress = data.progress;
    if (data.impressions !== undefined) updateData.impressions = data.impressions;
    if (data.product_name !== undefined) updateData.productName = data.product_name;
    if (data.start_date !== undefined) updateData.startDate = data.start_date;
    if (data.end_date !== undefined) updateData.endDate = data.end_date;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.platform !== undefined) updateData.platform = data.platform;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.fee !== undefined) updateData.fee = data.fee;
    if (data.collections !== undefined) updateData.collections = data.collections;
    if (data.store_visits !== undefined) updateData.storeVisits = data.store_visits;
    if (data.orders !== undefined) updateData.orders = data.orders;
    if (data.gmv !== undefined) updateData.gmv = data.gmv;
    if (data.roi !== undefined) updateData.roi = data.roi;
    if (data.post_link !== undefined) updateData.postLink = data.post_link;
    if (data.kol_ids !== undefined) {
      updateData.kolIds = data.kol_ids;
      updateData.kolsCount = data.kol_ids.length;
    }

    const result = await this.db
      .update(campaigns)
      .set(updateData)
      .where(eq(campaigns.id, id))
      .returning();

    if (result.length === 0) {
      throw new NotFoundException('项目不存在');
    }

    return result[0];
  }

  async remove(id: string) {
    const result = await this.db
      .delete(campaigns)
      .where(eq(campaigns.id, id))
      .returning();
    
    if (result.length === 0) {
      throw new NotFoundException('项目不存在');
    }
    return { success: true };
  }

  // 获取项目的达人列表
  async getCampaignKols(campaignId: string) {
    const campaign = await this.findOne(campaignId);
    return campaign.kol_list || [];
  }
}
