import { PaymentTypeEntity } from '../../domain/entities/payment-type.entity';
import { AcceptanceRule } from '../../domain/value-objects/acceptance-rule.vo';
import { PaymentTypeOrmEntity } from './typeorm-payment-type.orm-entity';
import { AcceptanceRuleOrmEntity } from './typeorm-acceptance-rule.orm-entity';

export class PaymentTypeMapper {
  static toDomain(ormEntity: PaymentTypeOrmEntity): PaymentTypeEntity {
    const rules = (ormEntity._rules ?? []).map((rule) =>
      AcceptanceRule.rehydrate({
        id: rule._id,
        minValue: Number(rule._minValue),
        maxValue: Number(rule._maxValue),
        createdAt: rule._createdAt,
      }),
    );

    return PaymentTypeEntity.rehydrate({
      id: ormEntity._id,
      name: ormEntity._name,
      description: ormEntity._description,
      active: ormEntity._active,
      status: ormEntity._status,
      rules,
      createdAt: ormEntity._createdAt,
      updatedAt: ormEntity._updatedAt,
    });
  }

  static toOrm(domainEntity: PaymentTypeEntity): PaymentTypeOrmEntity {
    const ormEntity = new PaymentTypeOrmEntity();
    ormEntity._id = domainEntity.id;
    ormEntity._name = domainEntity.name;
    ormEntity._description = domainEntity.description;
    ormEntity._active = domainEntity.active;
    ormEntity._status = domainEntity.status;
    ormEntity._createdAt = domainEntity.createdAt;
    ormEntity._updatedAt = domainEntity.updatedAt;
    ormEntity._rules = (domainEntity.rules ?? []).map((rule) => {
      const ormRule = new AcceptanceRuleOrmEntity();
      ormRule._id = rule.id;
      ormRule._minValue = rule.minValue;
      ormRule._maxValue = rule.maxValue;
      ormRule._createdAt = rule.createdAt;
      ormRule._paymentType = ormEntity;
      return ormRule;
    });

    return ormEntity;
  }
}