import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import type { AnalyticsOverview } from '@shared/api.interface';

@Controller('api/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  async getOverview(): Promise<AnalyticsOverview> {
    return this.analyticsService.getOverview();
  }
}
