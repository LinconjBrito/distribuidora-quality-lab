import { ValidatePaymentForOrderUseCase } from '@modules/payment-type/application/use-cases/validate-payment-for-order.use-case';
import { AcceptanceRule } from '@modules/payment-type/domain/value-objects/acceptance-rule.vo';
import {
  NotFoundException,
  BusinessRuleException,
  GovernanceBlockedException,
} from '@shared/domain/exceptions';
import { PaymentOperationalMetricsService } from '@shared/observability/metrics/payment-operational-metrics.service';
import { LoggerService } from '@shared/infrastructure/logging/logger.service';

describe('ValidatePaymentForOrderUseCase', () => {
  let useCase: ValidatePaymentForOrderUseCase;
  let paymentTypeRepository: {
    findById: jest.Mock;
    findByName: jest.Mock;
    findAll: jest.Mock;
    findAllActive: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };
  let loggerService: {
    logRequest: jest.Mock;
  };

  beforeEach(() => {
    paymentTypeRepository = {
      findById: jest.fn(),
      findByName: jest.fn(),
      findAll: jest.fn(),
      findAllActive: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    loggerService = {
      logRequest: jest.fn(),
    };

    useCase = new ValidatePaymentForOrderUseCase(
      paymentTypeRepository as any,
      undefined,
      loggerService as unknown as LoggerService,
    );
  });

  const paymentTypeId = '550e8400-e29b-41d4-a716-446655440000';

  function createActivePaymentType(rules: AcceptanceRule[] = []): any {
    return {
      id: paymentTypeId,
      name: 'Credit Card',
      active: true,
      rules,
    };
  }

  describe('execute', () => {
    it('when payment type is active and value is within rule range, then returns valid', async () => {
      const rule = AcceptanceRule.create(10.0, 1000.0);
      const paymentType = createActivePaymentType([rule]);
      paymentTypeRepository.findById.mockResolvedValue(paymentType);

      const result = await useCase.execute({
        paymentTypeId,
        orderValue: 500.0,
      });

      expect(result.valid).toBe(true);
      expect(result.paymentTypeName).toBe('Credit Card');
    });

    it('when payment type is active and has no rules, then returns valid', async () => {
      const paymentType = createActivePaymentType([]);
      paymentTypeRepository.findById.mockResolvedValue(paymentType);

      const result = await useCase.execute({
        paymentTypeId,
        orderValue: 9999.0,
      });

      expect(result.valid).toBe(true);
    });

    it('when payment type does not exist, then throws NotFoundException', async () => {
      paymentTypeRepository.findById.mockResolvedValue(null);

      await expect(
        useCase.execute({ paymentTypeId, orderValue: 100.0 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('when payment type is inactive, then throws GovernanceBlockedException', async () => {
      const paymentType = {
        id: paymentTypeId,
        name: 'Debit',
        active: false,
        status: 'inactive',
        rules: [],
      };
      paymentTypeRepository.findById.mockResolvedValue(paymentType);

      await expect(
        useCase.execute({ paymentTypeId, orderValue: 100.0 }),
      ).rejects.toThrow(GovernanceBlockedException);
    });

    it('when operation is disabled, then throws GovernanceBlockedException and emits a structured log', async () => {
      paymentTypeRepository.findById.mockResolvedValue({
        id: paymentTypeId,
        name: 'Debit',
        active: false,
        status: 'disabled',
        rules: [],
        isGovernanceBlocked: () => true,
      });

      await expect(
        useCase.execute({
          paymentTypeId,
          orderValue: 100.0,
        }),
      ).rejects.toThrow(GovernanceBlockedException);

      expect(loggerService.logRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'warn',
          event: 'governance.blocked',
          paymentTypeId,
          operationStatus: 'disabled',
          status_code: 422,
        }),
      );
    });

    it('when order value is outside all acceptance rules, then throws BusinessRuleException', async () => {
      const rule = AcceptanceRule.create(100.0, 500.0);
      const paymentType = createActivePaymentType([rule]);
      paymentTypeRepository.findById.mockResolvedValue(paymentType);

      await expect(
        useCase.execute({ paymentTypeId, orderValue: 50.0 }),
      ).rejects.toThrow(BusinessRuleException);
    });
  });

  describe('metrics integration', () => {
    let metricsService: PaymentOperationalMetricsService;
    let useCaseWithMetrics: ValidatePaymentForOrderUseCase;

    beforeEach(() => {
      metricsService = new PaymentOperationalMetricsService();
      useCaseWithMetrics = new ValidatePaymentForOrderUseCase(
        paymentTypeRepository as any,
        metricsService,
      );
    });

    it('records attempt and success when validation passes', async () => {
      const rule = AcceptanceRule.create(10.0, 1000.0);
      paymentTypeRepository.findById.mockResolvedValue(createActivePaymentType([rule]));

      await useCaseWithMetrics.execute({ paymentTypeId, orderValue: 500.0 });

      const snap = metricsService.snapshot();
      expect(snap.validationTotal).toBe(1);
      expect(snap.validationSuccess).toBe(1);
      expect(snap.inactiveBlocked).toBe(0);
      expect(snap.outOfRange).toBe(0);
    });

    it('records attempt and inactiveBlocked when payment type is inactive', async () => {
      paymentTypeRepository.findById.mockResolvedValue({
        id: paymentTypeId,
        name: 'Debit',
        active: false,
        status: 'inactive',
        rules: [],
      });

      await expect(
        useCaseWithMetrics.execute({ paymentTypeId, orderValue: 100.0 }),
      ).rejects.toThrow(GovernanceBlockedException);

      const snap = metricsService.snapshot();
      expect(snap.validationTotal).toBe(1);
      expect(snap.inactiveBlocked).toBe(1);
      expect(snap.validationSuccess).toBe(0);
    });

    it('records attempt and outOfRange when value is outside acceptance rule', async () => {
      const rule = AcceptanceRule.create(100.0, 500.0);
      paymentTypeRepository.findById.mockResolvedValue(createActivePaymentType([rule]));

      await expect(
        useCaseWithMetrics.execute({ paymentTypeId, orderValue: 50.0 }),
      ).rejects.toThrow(BusinessRuleException);

      const snap = metricsService.snapshot();
      expect(snap.validationTotal).toBe(1);
      expect(snap.outOfRange).toBe(1);
      expect(snap.validationSuccess).toBe(0);
    });

    it('works correctly without metrics service — no crash', async () => {
      paymentTypeRepository.findById.mockResolvedValue(createActivePaymentType([]));

      const result = await useCase.execute({ paymentTypeId, orderValue: 100.0 });

      expect(result.valid).toBe(true);
    });
  });
});
