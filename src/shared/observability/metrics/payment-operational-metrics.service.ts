import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentOperationalMetricsService {
  private counters = {
    validationTotal: 0,
    validationSuccess: 0,
    inactiveBlocked: 0,
    outOfRange: 0,
    createTotal: 0,
    createSuccess: 0,
    addRuleTotal: 0,
    addRuleSuccess: 0,
  };

  recordValidationAttempt() {
    this.counters.validationTotal++;
  }

  recordValidationSuccess() {
    this.counters.validationSuccess++;
  }

  recordInactiveBlocked() {
    this.counters.inactiveBlocked++;
  }

  recordOutOfRange() {
    this.counters.outOfRange++;
  }

  recordCreateAttempt() {
    this.counters.createTotal++;
  }

  recordCreateSuccess() {
    this.counters.createSuccess++;
  }

  recordAddRuleAttempt() {
    this.counters.addRuleTotal++;
  }

  recordAddRuleSuccess() {
    this.counters.addRuleSuccess++;
  }

  snapshot() {
    return { ...this.counters };
  }

  blockRate(): number | null {
    if (this.counters.validationTotal === 0) return null;
    return (this.counters.inactiveBlocked + this.counters.outOfRange) / this.counters.validationTotal;
  }
}
