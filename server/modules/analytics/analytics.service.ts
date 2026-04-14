import { Injectable, Inject } from '@nestjs/common';
import { eq, sql, count, sum, desc } from 'drizzle-orm';
import {
  DRIZZLE_DATABASE,
  type PostgresJsDatabase,
} from '@lark-apaas/fullstack-nestjs-core';
import { campaigns, campaignKols, kols } from '@server/database/schema';
import type { AnalyticsOverview } from '@shared/api.interface';

@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase,
  ) {}

  async getOverview(): Promise<AnalyticsOverview> {
    const [
      stats,
      statusDistribution,
      topKolsByGmv,
      kolRoiComparison,
      trendByDate,
      platformComparison,
    ] = await Promise.all([
      this.getStats(),
      this.getStatusDistribution(),
      this.getTopKolsByGmv(),
      this.getKolRoiComparison(),
      this.getTrendByDate(),
      this.getPlatformComparison(),
    ]);

    return {
      stats: {
        ...stats,
        statusDistribution,
      },
      charts: {
        topKolsByGmv,
        kolRoiComparison,
        trendByDate,
        platformComparison,
        costBenefit: trendByDate.map(d => ({
          date: d.date,
          cost: Math.round(d.gmv / Math.max(d.roi, 0.1) * 0.3) || 0, // 估算成本
          gmv: d.gmv,
          profit: Math.round(d.gmv * 0.3) || 0, // 估算利润
        })),
      },
    };
  }

  private async getStats() {
    const result = await this.db
      .select({
        total: count(),
        online: sql<number>`count(case when ${campaigns.status} = 'online' then 1 end)`,
        totalFee: sum(campaigns.fee),
        totalGmv: sum(campaigns.gmv),
        totalOrders: sum(campaigns.orders),
        totalBudget: sum(campaigns.budget),
      })
      .from(campaigns);

    const row = result[0];
    const totalFee = Number(row.totalFee || 0);
    const totalGmv = Number(row.totalGmv || 0);
    const overallRoi = totalFee > 0 ? totalGmv / totalFee : 0;

    return {
      totalCampaigns: Number(row.total || 0),
      onlineCampaigns: Number(row.online || 0),
      totalFee,
      totalCommission: Math.round(totalFee * 0.2), // 估算佣金为费用的20%
      totalGmv,
      totalOrders: Number(row.totalOrders || 0),
      overallRoi: Math.round(overallRoi * 100) / 100,
    };
  }

  private async getStatusDistribution() {
    const result = await this.db
      .select({
        status: campaigns.status,
        count: count(),
      })
      .from(campaigns)
      .groupBy(campaigns.status);

    const distribution = {
      pending: 0,
      executing: 0,
      online: 0,
      pending_settlement: 0,
      completed: 0,
    };

    for (const row of result) {
      const status = row.status as keyof typeof distribution;
      if (status in distribution) {
        distribution[status] = Number(row.count);
      }
    }

    return distribution;
  }

  private async getTopKolsByGmv() {
    // 通过 campaign_kols 关联表查询达人的总GMV、ROI、订单量
    const result = await this.db
      .select({
        kolId: campaignKols.kolId,
        nickname: kols.nickname,
        totalGmv: sum(campaigns.gmv),
        totalOrders: sum(campaigns.orders),
        avgRoi: sql<number>`avg(${campaigns.roi})`,
      })
      .from(campaignKols)
      .innerJoin(campaigns, eq(campaignKols.campaignId, campaigns.id))
      .innerJoin(kols, eq(campaignKols.kolId, kols.id))
      .groupBy(campaignKols.kolId, kols.nickname)
      .orderBy(desc(sum(campaigns.gmv)))
      .limit(10);

    return result.map(row => ({
      nickname: row.nickname || '未知达人',
      gmv: Number(row.totalGmv || 0),
      roi: Math.round(Number(row.avgRoi || 0) * 100) / 100,
      orders: Number(row.totalOrders || 0),
    }));
  }

  private async getKolRoiComparison() {
    const result = await this.db
      .select({
        kolId: campaignKols.kolId,
        nickname: kols.nickname,
        avgRoi: sql<number>`avg(${campaigns.roi})`,
      })
      .from(campaignKols)
      .innerJoin(campaigns, eq(campaignKols.campaignId, campaigns.id))
      .innerJoin(kols, eq(campaignKols.kolId, kols.id))
      .groupBy(campaignKols.kolId, kols.nickname)
      .orderBy(desc(sql<number>`avg(${campaigns.roi})`))
      .limit(15);

    return result.map(row => ({
      nickname: row.nickname || '未知达人',
      roi: Math.round(Number(row.avgRoi || 0) * 100) / 100,
    }));
  }

  private async getTrendByDate() {
    // 按开始日期分组统计
    const result = await this.db
      .select({
        date: campaigns.startDate,
        impressions: sum(campaigns.impressions),
        gmv: sum(campaigns.gmv),
        orders: sum(campaigns.orders),
        avgRoi: sql<number>`avg(${campaigns.roi})`,
      })
      .from(campaigns)
      .where(sql`${campaigns.startDate} is not null`)
      .groupBy(campaigns.startDate)
      .orderBy(campaigns.startDate);

    return result.map(row => ({
      date: row.date || '',
      impressions: Number(row.impressions || 0),
      gmv: Number(row.gmv || 0),
      orders: Number(row.orders || 0),
      roi: Math.round(Number(row.avgRoi || 0) * 100) / 100,
    }));
  }

  private async getPlatformComparison() {
    const result = await this.db
      .select({
        platform: campaigns.platform,
        totalCost: sum(campaigns.fee),
        totalGmv: sum(campaigns.gmv),
      })
      .from(campaigns)
      .where(sql`${campaigns.platform} is not null`)
      .groupBy(campaigns.platform);

    return result.map(row => {
      const cost = Number(row.totalCost || 0);
      const gmv = Number(row.totalGmv || 0);
      const roi = cost > 0 ? gmv / cost : 0;

      return {
        platform: row.platform || '其他',
        cost,
        gmv,
        roi: Math.round(roi * 100) / 100,
      };
    });
  }
}
