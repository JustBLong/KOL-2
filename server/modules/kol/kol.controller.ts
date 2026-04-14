import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { KolService } from './kol.service';
import type { Request } from 'express';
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

@Controller('api/kols')
export class KolController {
  constructor(private readonly kolService: KolService) {}

  @Get()
  async findAll(@Query() params: KolListParams) {
    return this.kolService.findAll(params);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.kolService.findOne(id);
  }

  @Get(':id/detail')
  async findDetail(@Param('id') id: string) {
    return this.kolService.findDetail(id);
  }

  @Post()
  async create(@Body() data: CreateKolRequest, @Req() req: Request) {
    const userId = req.userContext?.userId;
    return this.kolService.create(data, userId);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: UpdateKolRequest) {
    return this.kolService.update(id, data);
  }

  @Put(':id/full')
  async updateFull(@Param('id') id: string, @Body() data: any) {
    return this.kolService.updateFull(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.kolService.remove(id);
  }

  // Profile endpoints
  @Get(':id/profile')
  async getProfile(@Param('id') kolId: string) {
    return this.kolService.getProfile(kolId);
  }

  @Post(':id/profile')
  async createProfile(
    @Param('id') kolId: string,
    @Body() data: CreateKolProfileRequest,
  ) {
    return this.kolService.createProfile({ ...data, kol_id: kolId });
  }

  // Metrics endpoints
  @Get(':id/metrics')
  async getMetrics(@Param('id') kolId: string) {
    return this.kolService.getMetrics(kolId);
  }

  @Post(':id/metrics')
  async createMetrics(
    @Param('id') kolId: string,
    @Body() data: CreateKolMetricsRequest,
  ) {
    return this.kolService.createMetrics({ ...data, kol_id: kolId });
  }

  // Audience endpoints
  @Get(':id/audience')
  async getAudience(@Param('id') kolId: string) {
    return this.kolService.getAudience(kolId);
  }

  @Post(':id/audience')
  async createAudience(
    @Param('id') kolId: string,
    @Body() data: CreateKolAudienceRequest,
  ) {
    return this.kolService.createAudience({ ...data, kol_id: kolId });
  }

  // Commercial endpoints
  @Get(':id/commercial')
  async getCommercial(@Param('id') kolId: string) {
    return this.kolService.getCommercial(kolId);
  }

  @Post(':id/commercial')
  async createCommercial(
    @Param('id') kolId: string,
    @Body() data: CreateKolCommercialRequest,
  ) {
    return this.kolService.createCommercial({ ...data, kol_id: kolId });
  }

  // Event endpoints
  @Get(':id/events')
  async getEvents(@Param('id') kolId: string) {
    const events = await this.kolService.getEvents(kolId);
    return events;
  }

  @Post(':id/events')
  async createEvent(
    @Param('id') kolId: string,
    @Body() data: CreateKolEventRequest,
  ) {
    return this.kolService.createEvent({ ...data, kol_id: kolId });
  }

  @Put(':id/events/:eventId')
  async updateEvent(
    @Param('eventId') eventId: string,
    @Body() data: UpdateKolEventRequest,
  ) {
    return this.kolService.updateEvent(eventId, data);
  }

  @Delete(':id/events/:eventId')
  async removeEvent(@Param('eventId') eventId: string) {
    return this.kolService.removeEvent(eventId);
  }
}
