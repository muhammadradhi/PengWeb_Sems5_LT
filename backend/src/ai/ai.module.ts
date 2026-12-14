import { Module } from '@nestjs/common';
import { PesananModule } from '../pesanan/pesanan.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { LlmService } from './llm.service';

@Module({
  imports: [PesananModule],
  controllers: [AiController],
  providers: [AiService, LlmService],
})
export class AiModule {}
