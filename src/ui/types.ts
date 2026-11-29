import type { EntityType } from '../detect/types';

export const TYPE_LABEL: Record<EntityType, string> = {
  PERSON: 'Person', ORG: 'Organization', LOCATION: 'Location', ADDRESS: 'Address', EMAIL: 'Email',
  PHONE: 'Phone', ID_NUMBER: 'ID number', CARD: 'Card', ACCOUNT: 'Account', DATE_OF_BIRTH: 'Date of birth',
  MEDICAL: 'Medical', FINANCIAL: 'Financial', OTHER: 'Other',
};
