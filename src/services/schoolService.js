import { mockRequest } from './apiClient';
import { SOUTH_INDIA_SCHOOLS, DISTRICTS_LIST } from '@/mockData/schools';

export const schoolService = {
  async listDistricts() {
    return mockRequest(() => DISTRICTS_LIST, { delayMs: 80 });
  },

  async findSchools({ query = '', district = 'All Districts', mode = 'All' } = {}) {
    return mockRequest(() => {
      const normalized = query.trim().toLowerCase();
      return SOUTH_INDIA_SCHOOLS.filter((school) => {
        const matchesDistrict =
          district === 'All Districts' || school.district.toLowerCase() === district.toLowerCase();
        const matchesMode = mode === 'All' || school.modes.includes(mode);
        const matchesQuery =
          !normalized ||
          school.name.toLowerCase().includes(normalized) ||
          school.district.toLowerCase().includes(normalized) ||
          school.state.toLowerCase().includes(normalized) ||
          school.pinCodes.some((pin) => pin.startsWith(normalized));

        return matchesDistrict && matchesMode && matchesQuery;
      });
    });
  },
};
