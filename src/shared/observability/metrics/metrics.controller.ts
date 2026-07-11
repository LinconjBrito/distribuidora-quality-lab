import { Controller, Get, Header } from '@nestjs/common';
import { PaymentOperationalMetricsService } from './payment-operational-metrics.service';

@Controller('metrics')
export class MetricsController {
  private readonly startTime = Date.now();

  constructor(private readonly paymentMetrics: PaymentOperationalMetricsService) {}

  @Get()
  @Header('Content-Type', 'text/plain; charset=utf-8')
  getMetrics(): string {
    const uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
    const memoryUsage = process.memoryUsage();
    const paymentCounters = this.paymentMetrics.snapshot();
    const blockRate = this.paymentMetrics.blockRate();

    const lines: string[] = [
      '# HELP process_uptime_seconds The number of seconds the process has been running',
      '# TYPE process_uptime_seconds gauge',
      `process_uptime_seconds ${uptimeSeconds}`,
      '',
      '# HELP process_heap_bytes The size of the V8 heap in bytes',
      '# TYPE process_heap_bytes gauge',
      `process_heap_bytes{type="used"} ${memoryUsage.heapUsed}`,
      `process_heap_bytes{type="total"} ${memoryUsage.heapTotal}`,
      '',
      '# HELP process_rss_bytes Resident Set Size in bytes',
      '# TYPE process_rss_bytes gauge',
      `process_rss_bytes ${memoryUsage.rss}`,
      '',
      '# HELP process_external_bytes External memory usage in bytes',
      '# TYPE process_external_bytes gauge',
      `process_external_bytes ${memoryUsage.external}`,
      '',
      '# HELP nodejs_version_info Node.js version info',
      '# TYPE nodejs_version_info gauge',
      `nodejs_version_info{version="${process.version}"} 1`,
      '',
      '# HELP process_cpu_user_seconds_total Total user CPU time spent in seconds',
      '# TYPE process_cpu_user_seconds_total counter',
      `process_cpu_user_seconds_total ${(process.cpuUsage().user / 1e6).toFixed(3)}`,
      '',
      '# HELP process_cpu_system_seconds_total Total system CPU time spent in seconds',
      '# TYPE process_cpu_system_seconds_total counter',
      `process_cpu_system_seconds_total ${(process.cpuUsage().system / 1e6).toFixed(3)}`,
      '',
      '# HELP payment_validation_total Total number of payment validation attempts',
      '# TYPE payment_validation_total counter',
      `payment_validation_total ${paymentCounters.validationTotal}`,
      '',
      '# HELP payment_validation_success_total Total number of successful payment validations',
      '# TYPE payment_validation_success_total counter',
      `payment_validation_success_total ${paymentCounters.validationSuccess}`,
      '',
      '# HELP payment_validation_inactive_blocked_total Validations blocked due to inactive payment type',
      '# TYPE payment_validation_inactive_blocked_total counter',
      `payment_validation_inactive_blocked_total ${paymentCounters.inactiveBlocked}`,
      '',
      '# HELP payment_validation_out_of_range_total Validations blocked due to value outside acceptance range',
      '# TYPE payment_validation_out_of_range_total counter',
      `payment_validation_out_of_range_total ${paymentCounters.outOfRange}`,
      '',
      '# HELP payment_validation_block_rate Ratio of blocked validations to total attempts (0–1)',
      '# TYPE payment_validation_block_rate gauge',
      `payment_validation_block_rate ${blockRate !== null ? blockRate.toFixed(4) : 0}`,
      '',
      '# HELP payment_create_total Total number of payment type creation attempts',
      '# TYPE payment_create_total counter',
      `payment_create_total ${paymentCounters.createTotal ?? 0}`,
      '',
      '# HELP payment_create_success_total Total number of successful payment type creations',
      '# TYPE payment_create_success_total counter',
      `payment_create_success_total ${paymentCounters.createSuccess ?? 0}`,
      '',
      '# HELP payment_add_rule_total Total number of acceptance rule addition attempts',
      '# TYPE payment_add_rule_total counter',
      `payment_add_rule_total ${paymentCounters.addRuleTotal ?? 0}`,
      '',
      '# HELP payment_add_rule_success_total Total number of successful acceptance rule additions',
      '# TYPE payment_add_rule_success_total counter',
      `payment_add_rule_success_total ${paymentCounters.addRuleSuccess ?? 0}`,
    ];

    return lines.join('\n');
  }
}
