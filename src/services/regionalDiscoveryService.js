import { mockRequest } from './apiClient';
import {
  REGIONAL_PROGRAMS_DATA,
  SOUTH_INDIA_STATES_META,
} from '@/mockData/regionalDiscovery';

export const regionalDiscoveryService = {
  async getStatesMetadata() {
    return mockRequest(() => SOUTH_INDIA_STATES_META, { delayMs: 80 });
  },

  async searchPrograms({
    query = '',
    state = 'All States',
    district = 'All Districts',
    pinCode = '',
    grade = 'All Grades',
    curriculum = 'All Curricula',
    teachingLanguage = 'All Languages',
    academicYear = 'All Years',
    programType = 'All Types',
  } = {}) {
    return mockRequest(() => {
      const cleanQuery = query.trim().toLowerCase();
      const cleanPin = pinCode.trim();
      const pinPrefix = cleanPin.length >= 3 ? cleanPin.slice(0, 3) : '';

      return REGIONAL_PROGRAMS_DATA.filter((prog) => {
        if (cleanQuery) {
          const isNumericPin = /^\d{3,6}$/.test(cleanQuery);
          const pinMatch = isNumericPin
            ? prog.pinPrefixes.some((p) => cleanQuery.startsWith(p) || p.startsWith(cleanQuery.slice(0, 3))) ||
              (prog.samplePin && prog.samplePin.startsWith(cleanQuery))
            : false;

          const textMatch =
            prog.title.toLowerCase().includes(cleanQuery) ||
            (prog.area && prog.area.toLowerCase().includes(cleanQuery)) ||
            prog.district.toLowerCase().includes(cleanQuery) ||
            prog.state.toLowerCase().includes(cleanQuery) ||
            (prog.samplePin && prog.samplePin.includes(cleanQuery));

          if (!pinMatch && !textMatch) return false;
        }

        if (state !== 'All States' && prog.state !== state) return false;
        if (district !== 'All Districts') {
          const stateMeta = SOUTH_INDIA_STATES_META.find((s) => s.id === prog.state);
          const districtInState = stateMeta?.districts?.includes(district);
          const exactMatch =
            prog.district === district ||
            (district.startsWith(prog.district) && districtInState);
          // For online programs in the same state, keep them available when filtering any district in that state
          if (!exactMatch && !(prog.isAvailableDemo && districtInState)) {
            if (!districtInState) return false;
          }
        }
        if (pinPrefix && !prog.pinPrefixes.some((p) => p.startsWith(pinPrefix))) return false;
        if (grade !== 'All Grades' && !prog.gradesEligible.includes(grade)) return false;
        if (curriculum !== 'All Curricula' && prog.curriculum !== curriculum) return false;
        if (teachingLanguage !== 'All Languages' && prog.teachingLanguage !== teachingLanguage) {
          return false;
        }
        if (academicYear !== 'All Years' && prog.academicYear !== academicYear) return false;
        if (programType !== 'All Types' && prog.programType !== programType) return false;

        return true;
      });
    }, { delayMs: 120 });
  },
};
