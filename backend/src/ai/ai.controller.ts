import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBearerAuth,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { DeskripsiMenuDto, DeskripsiMenuResponse } from './dto/ai.dto';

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
}
