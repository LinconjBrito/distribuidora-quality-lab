import { AddAcceptanceRuleUseCase } from '@modules/payment-type/application/use-cases/add-acceptance-rule.use-case';
import { PaymentTypeEntity } from '@modules/payment-type/domain/entities/payment-type.entity';
import { ValidationException } from '@shared/domain/exceptions';
import { PaymentOperationalMetricsService } from '@shared/observability/metrics/payment-operational-metrics.service';

describe('AddAcceptanceRuleUseCase', () => {
  let useCase: AddAcceptanceRuleUseCase;
  let paymentTypeRepository: {
    findById: jest.Mock;
    findByName: jest.Mock;
    findAll: jest.Mock;
    findAllActive: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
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

    useCase = new AddAcceptanceRuleUseCase(paymentTypeRepository as any);
  });

  it('adds acceptance rule and records metrics when successful', async () => {
    const metrics = new PaymentOperationalMetricsService();
    const useCaseWithMetrics = new AddAcceptanceRuleUseCase(paymentTypeRepository as any, metrics);
    const paymentType = PaymentTypeEntity.rehydrate({
      id: 'pt-1',
      name: 'PIX',
      status: 'active',
      active: true,
    });

    paymentTypeRepository.findById.mockResolvedValue(paymentType);
    paymentTypeRepository.save.mockImplementation(async (entity) => entity);

    const result = await useCaseWithMetrics.execute({
      paymentTypeId: 'pt-1',
      minValue: 10,
      maxValue: 100,
    });

    expect(result.paymentTypeId).toBe('pt-1');
    expect(metrics.snapshot()).toMatchObject({
      addRuleTotal: 1,
      addRuleSuccess: 1,
    });
  });

  it('throws ValidationException when minValue is greater than maxValue', async () => {
    const paymentType = PaymentTypeEntity.rehydrate({
      id: 'pt-1',
      name: 'PIX',
      status: 'active',
      active: true,
    });

    paymentTypeRepository.findById.mockResolvedValue(paymentType);

    await expect(
      useCase.execute({
        paymentTypeId: 'pt-1',
        minValue: 100,
        maxValue: 10,
      }),
    ).rejects.toThrow(ValidationException);
  });
});