import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  @Get()
  async check() {
    const dbCheck = await this.checkDatabase();
    const paymentCheck = await this.checkActivePaymentTypes();

    const allOk = dbCheck.status === 'ok' && paymentCheck.status === 'ok';
    const overallStatus = allOk ? 'ok' : 'degraded';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      checks: {
        database: dbCheck,
        activePaymentTypes: paymentCheck,
      },
    };
  }

  private async checkDatabase(): Promise<{ status: string; message?: string }> {
    try {
      await this.dataSource.query('SELECT 1');
      return { status: 'ok' };
    } catch {
      return { status: 'error', message: 'Database unreachable' };
    }
  }

  private async checkActivePaymentTypes(): Promise<{
    status: string;
    count?: number;
    message?: string;
  }> {
    try {
      const [row] = await this.dataSource.query(
        `SELECT COUNT(*)::int AS count FROM payment_types WHERE active = true`,
      );
      const count: number = row.count;

      if (count === 0) {
        return {
          status: 'degraded',
          count,
          message: 'No active payment types — orders cannot be paid',
        };
      }

      return { status: 'ok', count };
    } catch {
      return { status: 'error', message: 'Could not verify active payment types' };
    }
  }
}
