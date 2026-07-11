import { Entity as DomainEntity } from '@shared/domain/entity';
import { ValidationException } from '@shared/domain/exceptions';
import { AcceptanceRule } from '../value-objects/acceptance-rule.vo';

export type PaymentTypeOperationalStatus = 'active' | 'inactive' | 'suspended' | 'disabled';

interface CreatePaymentTypeProps {
  name: string;
  description?: string;
}

interface UpdatePaymentTypeProps {
  name?: string;
  description?: string;
  active?: boolean;
  status?: PaymentTypeOperationalStatus;
}

export class PaymentTypeEntity extends DomainEntity {
  private _id: string;

  private _name: string;

  private _description: string;

  private _active: boolean;

  private _status: PaymentTypeOperationalStatus;

  private _rules: AcceptanceRule[];

  private _createdAt: Date;

  private _updatedAt: Date;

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
    return this._status ? this._status === 'active' : !!this._active;
  }

  get status(): PaymentTypeOperationalStatus {
    return this._status ?? (this._active ? 'active' : 'inactive');
  }

  get rules(): AcceptanceRule[] {
    return this._rules ?? [];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  static rehydrate(props: {
    id: string;
    name: string;
    description?: string;
    active?: boolean;
    status?: PaymentTypeOperationalStatus;
    rules?: AcceptanceRule[];
    createdAt?: Date;
    updatedAt?: Date;
  }): PaymentTypeEntity {
    const paymentType = new PaymentTypeEntity();
    paymentType._id = props.id;
    paymentType._name = props.name;
    paymentType._description = props.description ?? '';
    paymentType.applyOperationalStatus(props.status ?? (props.active ? 'active' : 'inactive'));
    paymentType._rules = props.rules ?? [];
    paymentType._createdAt = props.createdAt as Date;
    paymentType._updatedAt = props.updatedAt as Date;

    return paymentType;
  }

  static create(props: CreatePaymentTypeProps): PaymentTypeEntity {
    PaymentTypeEntity.validateName(props.name);

    if (props.description !== undefined) {
      PaymentTypeEntity.validateDescription(props.description);
    }

    const paymentType = new PaymentTypeEntity();
    paymentType._name = props.name;
    paymentType._description = props.description ?? '';
    paymentType._active = true;
    paymentType._status = 'active';
    paymentType._rules = [];

    return paymentType;
  }

  update(props: UpdatePaymentTypeProps): void {
    if (props.name !== undefined) {
      PaymentTypeEntity.validateName(props.name);
      this._name = props.name;
    }

    if (props.description !== undefined) {
      PaymentTypeEntity.validateDescription(props.description);
      this._description = props.description;
    }

    if (props.active !== undefined) {
      this.applyOperationalStatus(props.active ? 'active' : 'inactive');
    }

    if (props.status !== undefined) {
      this.applyOperationalStatus(props.status);
    }
  }

  deactivate(): void {
    this.applyOperationalStatus('inactive');
  }

  activate(): void {
    this.applyOperationalStatus('active');
  }

  suspend(): void {
    this.applyOperationalStatus('suspended');
  }

  disable(): void {
    this.applyOperationalStatus('disabled');
  }

  isGovernanceBlocked(): boolean {
    return this.status !== 'active';
  }

  addRule(rule: AcceptanceRule): void {
    if (!this._rules) {
      this._rules = [];
    }
    this._rules.push(rule);
  }

  private applyOperationalStatus(status: PaymentTypeOperationalStatus): void {
    this._status = status;
    this._active = status === 'active';
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationException('Name is required', {
        name: ['name must be between 1 and 100 characters'],
      });
    }

    if (name.length > 100) {
      throw new ValidationException('Name exceeds maximum length', {
        name: ['name must be between 1 and 100 characters'],
      });
    }
  }

  private static validateDescription(description: string): void {
    if (description.length > 500) {
      throw new ValidationException('Description exceeds maximum length', {
        description: ['description must be at most 500 characters'],
      });
    }
  }
}
