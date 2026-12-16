import { mockRequest } from './apiClient';
import { GRADE_BANDS } from '@/mockData/programs';
import {
  ACADEMIC_YEARS,
  CURRICULUM_EXPLORER_DATA,
  HSC_STREAMS_CONFIG,
  STAGE_DETAILS,
  WEEKLY_TIMETABLES,
} from '@/mockData/academicDiscovery';
import { TEACHER_PROFILES } from '@/mockData/homeSections';

export const academicService = {
  async getAllStages() {
    return mockRequest(() => GRADE_BANDS, { delayMs: 80 });
  },

  async getStagePackage(stageId) {
    return mockRequest(() => {
      const band = GRADE_BANDS.find((b) => b.id === stageId) || GRADE_BANDS[0];
      const details = STAGE_DETAILS[stageId] || STAGE_DETAILS.primary;
      const timetable = WEEKLY_TIMETABLES[stageId] || WEEKLY_TIMETABLES.primary;
      const teachers = TEACHER_PROFILES.slice(0, 3);
      return {
        band,
        details,
        timetable,
        teachers,
        hscStreams: stageId === 'hsc' ? HSC_STREAMS_CONFIG : null,
      };
    }, { delayMs: 100 });
  },

  async getExplorerData({ subject = 'All', gradeGroup = 'All' } = {}) {
    return mockRequest(() => {
      const units = CURRICULUM_EXPLORER_DATA.chaptersCatalog.filter((unit) => {
        const matchSub = subject === 'All' || unit.subject === subject;
        const matchGrade = gradeGroup === 'All' || unit.gradeBand === gradeGroup || unit.gradeBand === 'All Classes';
        return matchSub && matchGrade;
      });
      return {
        academicYears: ACADEMIC_YEARS,
        units,
      };
    }, { delayMs: 100 });
  },

  async downloadResource(resource) {
    return mockRequest(
      () => ({
        resourceId: resource.id,
        title: resource.title,
        status: 'ready',
        message: `Prepared demonstration file "${resource.title}" (${resource.format}).`,
      }),
      { delayMs: 220 }
    );
  },
};
