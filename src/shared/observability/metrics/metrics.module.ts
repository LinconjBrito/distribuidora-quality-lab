import { Module } from '@nestjs/common';
import { MetricsController } from './metrics.controller';
import { PaymentOperationalMetricsService } from './payment-operational-metrics.service';

@Module({
  controllers: [MetricsController],
  providers: [PaymentOperationalMetricsService],
  exports: [PaymentOperationalMetricsService],
})
export class MetricsModule {}
