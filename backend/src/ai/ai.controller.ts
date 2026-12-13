import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/auth-request';
import { AiService } from './ai.service';
import {
  DeskripsiMenuDto,
  DeskripsiMenuResponse,
  InsightResponse,
} from './dto/ai.dto';

@ApiTags('AI (LLM)')
@ApiBearerAuth()
@ApiServiceUnavailableResponse({ description: 'LLM_API_KEY belum diisi' })
@ApiBadGatewayResponse({ description: 'Layanan LLM gagal merespons' })
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('deskripsi-menu')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate deskripsi menu otomatis' })
  deskripsiMenu(@Body() dto: DeskripsiMenuDto): Promise<DeskripsiMenuResponse> {
    return this.aiService.deskripsiMenu(dto);
  }

  @Get('insight-penjualan')
  @ApiOperation({
    summary: 'Analisis penjualan & stok + saran (di-cache 10 menit)',
  })
  @ApiQuery({ name: 'segarkan', required: false, type: Boolean })
  insight(
    @CurrentUser() user: JwtPayload,
    @Query('segarkan') segarkan?: string,
  ): Promise<InsightResponse> {
    return this.aiService.insightPenjualan(user.sub, segarkan === 'true');
  }
}
