import { Injectable, Inject, Optional } from '@nestjs/common';
import {
  PaymentTypeRepository,
  PAYMENT_TYPE_REPOSITORY,
} from '../../domain/repositories/payment-type.repository';
import {
  NotFoundException,
  BusinessRuleException,
  GovernanceBlockedException,
} from '@shared/domain/exceptions';
import { PaymentOperationalMetricsService } from '@shared/observability/metrics/payment-operational-metrics.service';
import { LoggerService } from '@shared/infrastructure/logging/logger.service';

export interface ValidatePaymentInput {
  paymentTypeId: string;
  orderValue: number;
}

export interface ValidatePaymentOutput {
  valid: boolean;
  paymentTypeId: string;
  paymentTypeName: string;
}

@Injectable()
export class ValidatePaymentForOrderUseCase {
  constructor(
    @Inject(PAYMENT_TYPE_REPOSITORY)
    private readonly paymentTypeRepository: PaymentTypeRepository,
    @Optional()
    private readonly metricsService?: PaymentOperationalMetricsService,
    @Optional()
    private readonly loggerService?: LoggerService,
  ) {}

  async execute(input: ValidatePaymentInput): Promise<ValidatePaymentOutput> {
    this.metricsService?.recordValidationAttempt();

    const paymentType = await this.paymentTypeRepository.findById(input.paymentTypeId);

    if (!paymentType) {
      throw new NotFoundException('Payment type not found', {
        paymentTypeId: input.paymentTypeId,
      });
    }

    const governanceBlockReason = this.getGovernanceBlockReason(paymentType);

    if (governanceBlockReason) {
      this.metricsService?.recordInactiveBlocked();
      this.loggerService?.logRequest({
        level: 'warn',
        message: 'Governance block prevented payment validation',
        event: 'governance.blocked',
        rule: 'payment_type_and_operation_must_be_active',
        paymentTypeId: input.paymentTypeId,
        paymentTypeName: paymentType.name,
        paymentTypeActive: paymentType.active,
        operationStatus: paymentType.status,
        orderValue: input.orderValue,
        status_code: 422,
        reason: governanceBlockReason,
      });

      throw new GovernanceBlockedException('Governance block: payment validation is not allowed', {
        paymentTypeId: input.paymentTypeId,
        paymentTypeName: paymentType.name,
        paymentTypeActive: paymentType.active,
        operationStatus: paymentType.status,
        rule: 'payment_type_and_operation_must_be_active',
        reason: governanceBlockReason,
      });
    }

    const rules = paymentType.rules;

    if (rules.length > 0) {
      const accepted = rules.some((rule) => rule.isValueAccepted(input.orderValue));

      if (!accepted) {
        this.metricsService?.recordOutOfRange();
        const applicableRule = rules[0];
        throw new BusinessRuleException('Order value outside acceptance range', {
          paymentTypeId: input.paymentTypeId,
          paymentTypeName: paymentType.name,
          orderValue: input.orderValue,
          minValue: applicableRule ? applicableRule.minValue : null,
          maxValue: applicableRule ? applicableRule.maxValue : null,
          reason: `Order value ${input.orderValue} is outside the accepted range`,
        });
      }
    }

    this.metricsService?.recordValidationSuccess();
    return {
      valid: true,
      paymentTypeId: paymentType.id,
      paymentTypeName: paymentType.name,
    };
  }

  private getGovernanceBlockReason(
    paymentType: {
      active: boolean;
      status?: string;
      isGovernanceBlocked?: () => boolean;
    },
  ): string | null {
    if (paymentType.isGovernanceBlocked?.()) {
      return `Payment type status is ${paymentType.status ?? 'inactive'} and cannot proceed`;
    }

    if (paymentType.status && paymentType.status !== 'active') {
      return `Payment type status is ${paymentType.status} and cannot proceed`;
    }

    if (!paymentType.active) {
      return 'Payment type is inactive and cannot proceed';
    }

    return null;
  }
}
