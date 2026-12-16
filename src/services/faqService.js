import { mockRequest } from './apiClient';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '@/mockData/faqs';

export const faqService = {
  async getCategories() {
    return mockRequest(() => FAQ_CATEGORIES, { delayMs: 60 });
  },

  async searchFaqs({ category = 'All', query = '' } = {}) {
    return mockRequest(() => {
      const q = query.trim().toLowerCase();
      return FAQ_ITEMS.filter((item) => {
        const matchesCat = category === 'All' || item.category === category;
        const matchesQ =
          !q ||
          item.question.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q);
        return matchesCat && matchesQ;
      });
    }, { delayMs: 100 });
  },
};
