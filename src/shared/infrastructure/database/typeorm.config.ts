import { DataSource, DataSourceOptions } from 'typeorm';
import { PaymentTypeEntity } from '@modules/payment-type/domain/entities/payment-type.entity';
import { AcceptanceRule } from '@modules/payment-type/domain/value-objects/acceptance-rule.vo';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgresql://distribuidora:distribuidora@db:5432/distribuidora',
  synchronize: false,
  migrationsRun: true,
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  entities: [
    __dirname + '/../../**/*.aggregate{.ts,.js}',
    __dirname + '/../../**/*.entity{.ts,.js}',
    PaymentTypeEntity,
    AcceptanceRule,
  ],
  logging: process.env.NODE_ENV === 'development' ? ['error', 'migration'] : ['error'],
};

export default new DataSource(dataSourceOptions);