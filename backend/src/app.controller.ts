import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from './common/decorators/public.decorator';
import { AppService } from './app.service';

@ApiTags('Umum')
@Public()
@SkipThrottle()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Info API' })
  info() {
    return this.appService.info();
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check server & database' })
  health() {
    return this.appService.health();
  }
}
