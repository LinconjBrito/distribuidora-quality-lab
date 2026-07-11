import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PaymentTypeOrmEntity } from './typeorm-payment-type.orm-entity';

@Entity('acceptance_rules')
export class AcceptanceRuleOrmEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  _id: string;

  @Column('decimal', { precision: 12, scale: 2, name: 'min_value' })
  _minValue: number;

  @Column('decimal', { precision: 12, scale: 2, name: 'max_value' })
  _maxValue: number;

  @ManyToOne(() => PaymentTypeOrmEntity, (paymentType) => paymentType._rules)
  @JoinColumn({ name: 'payment_type_id' })
  _paymentType: PaymentTypeOrmEntity;

  @CreateDateColumn({ name: 'created_at' })
  _createdAt: Date;

  get id(): string {
    return this._id;
  }

  get minValue(): number {
    return Number(this._minValue);
  }

  get maxValue(): number {
    return Number(this._maxValue);
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}