import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { PaymentTypeOperationalStatus } from '../../domain/entities/payment-type.entity';
import { AcceptanceRuleOrmEntity } from './typeorm-acceptance-rule.orm-entity';

@Entity('payment_types')
export class PaymentTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  _id: string;

  @Column({ name: 'name', length: 100, unique: true })
  _name: string;

  @Column({ name: 'description', length: 500, nullable: true })
  _description: string;

  @Column({ name: 'active', default: true })
  _active: boolean;

  @Column({
    name: 'status',
    type: 'varchar',
    length: 20,
    default: 'active',
  })
  _status: PaymentTypeOperationalStatus;

  @OneToMany(() => AcceptanceRuleOrmEntity, (rule) => rule._paymentType, {
    cascade: true,
  })
  _rules: AcceptanceRuleOrmEntity[];

  @CreateDateColumn({ name: 'created_at' })
  _createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  _updatedAt: Date;

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get active(): boolean {
    return this._active;
  }

  get status(): PaymentTypeOperationalStatus {
    return this._status;
  }

  get rules(): AcceptanceRuleOrmEntity[] {
    return this._rules ?? [];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}