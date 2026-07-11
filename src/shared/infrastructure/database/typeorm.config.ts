import { DataSource, DataSourceOptions } from 'typeorm';
import { PaymentTypeOrmEntity } from '@modules/payment-type/infrastructure/persistence/typeorm-payment-type.orm-entity';
import { AcceptanceRuleOrmEntity } from '@modules/payment-type/infrastructure/persistence/typeorm-acceptance-rule.orm-entity';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgresql://distribuidora:distribuidora@db:5432/distribuidora',
  synchronize: false,
  migrationsRun: true,
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  entities: [
    __dirname + '/../../**/*.aggregate{.ts,.js}',
    __dirname + '/../../**/*.entity{.ts,.js}',
    PaymentTypeOrmEntity,
    AcceptanceRuleOrmEntity,
  ],
  logging: process.env.NODE_ENV === 'development' ? ['error', 'migration'] : ['error'],
};

export default new DataSource(dataSourceOptions);