import { PaymentOperationalMetricsService } from '@shared/observability/metrics/payment-operational-metrics.service';

describe('PaymentOperationalMetricsService', () => {
  let service: PaymentOperationalMetricsService;

  beforeEach(() => {
    service = new PaymentOperationalMetricsService();
  });

  describe('initial state', () => {
    it('all counters start at zero', () => {
      expect(service.snapshot()).toEqual({
        validationTotal: 0,
        validationSuccess: 0,
        inactiveBlocked: 0,
        outOfRange: 0,
        createTotal: 0,
        createSuccess: 0,
        addRuleTotal: 0,
        addRuleSuccess: 0,
      });
    });

    it('blockRate returns null when no validations have occurred', () => {
      expect(service.blockRate()).toBeNull();
    });
  });

  describe('recordValidationAttempt', () => {
    it('increments validationTotal', () => {
      service.recordValidationAttempt();
      service.recordValidationAttempt();
      expect(service.snapshot().validationTotal).toBe(2);
    });
  });

  describe('recordValidationSuccess', () => {
    it('increments validationSuccess', () => {
      service.recordValidationSuccess();
      expect(service.snapshot().validationSuccess).toBe(1);
    });
  });

  describe('recordInactiveBlocked', () => {
    it('increments inactiveBlocked', () => {
      service.recordInactiveBlocked();
      expect(service.snapshot().inactiveBlocked).toBe(1);
    });
  });

  describe('recordOutOfRange', () => {
    it('increments outOfRange', () => {
      service.recordOutOfRange();
      expect(service.snapshot().outOfRange).toBe(1);
    });
  });

  describe('recordCreateAttempt', () => {
    it('increments createTotal', () => {
      service.recordCreateAttempt();
      expect(service.snapshot().createTotal).toBe(1);
    });
  });

  describe('recordCreateSuccess', () => {
    it('increments createSuccess', () => {
      service.recordCreateSuccess();
      expect(service.snapshot().createSuccess).toBe(1);
    });
  });

  describe('recordAddRuleAttempt', () => {
    it('increments addRuleTotal', () => {
      service.recordAddRuleAttempt();
      expect(service.snapshot().addRuleTotal).toBe(1);
    });
  });

  describe('recordAddRuleSuccess', () => {
    it('increments addRuleSuccess', () => {
      service.recordAddRuleSuccess();
      expect(service.snapshot().addRuleSuccess).toBe(1);
    });
  });

  describe('blockRate', () => {
    it('returns 0 when all validations succeeded', () => {
      service.recordValidationAttempt();
      service.recordValidationSuccess();
      expect(service.blockRate()).toBe(0);
    });

    it('returns 1 when all validations were blocked', () => {
      service.recordValidationAttempt();
      service.recordInactiveBlocked();
      expect(service.blockRate()).toBe(1);
    });

    it('returns 0.5 when half were blocked', () => {
      service.recordValidationAttempt();
      service.recordValidationSuccess();
      service.recordValidationAttempt();
      service.recordOutOfRange();
      expect(service.blockRate()).toBe(0.5);
    });

    it('counts both inactiveBlocked and outOfRange as blocks', () => {
      service.recordValidationAttempt();
      service.recordInactiveBlocked();
      service.recordValidationAttempt();
      service.recordOutOfRange();
      service.recordValidationAttempt();
      service.recordValidationSuccess();
      expect(service.blockRate()).toBeCloseTo(2 / 3);
    });
  });

  describe('snapshot', () => {
    it('returns a copy — mutations do not affect internal state', () => {
      service.recordValidationAttempt();
      const snap = service.snapshot();
      snap.validationTotal = 999;
      expect(service.snapshot().validationTotal).toBe(1);
    });
  });
});
