import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { CampaignService } from './campaign.service';

@Controller('api/campaigns')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Get()
  async findAll(@Query('status') status?: string) {
    return this.campaignService.findAll(status);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.campaignService.findOne(id);
  }

  @Post()
  async create(@Body() data: any) {
    return this.campaignService.create(data);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.campaignService.update(id, data);
  }

  @Patch(':id')
  async patch(@Param('id') id: string, @Body() data: any) {
    return this.campaignService.update(id, data);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.campaignService.remove(id);
  }

  @Get(':id/kols')
  async getCampaignKols(@Param('id') id: string) {
    return this.campaignService.getCampaignKols(id);
  }
}
