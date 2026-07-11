import { DomainException } from './domain.exception';

export class GovernanceBlockedException extends DomainException {
  readonly code = 'GOVERNANCE_BLOCKED';

  constructor(message: string, details?: Record<string, unknown>) {
    super(message, details);
  }
}