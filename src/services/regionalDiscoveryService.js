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
      const cleanPin = pinCode.trim();
      const pinPrefix = cleanPin.length >= 3 ? cleanPin.slice(0, 3) : '';

      return REGIONAL_PROGRAMS_DATA.filter((prog) => {
        if (state !== 'All States' && prog.state !== state) return false;
        if (district !== 'All Districts' && prog.district !== district) return false;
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
    }, { delayMs: 160 });
  },
};
