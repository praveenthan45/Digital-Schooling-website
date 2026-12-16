import { mockRequest } from './apiClient';

export const inquiryService = {
  async requestCounselling(payload) {
    return mockRequest(
      () => ({
        ticketId: `CNS-${Math.floor(1000 + Math.random() * 9000)}`,
        callbackWindow: 'Within 4 business hours (IST)',
        ...payload,
      }),
      { delayMs: 280 }
    );
  },
};
