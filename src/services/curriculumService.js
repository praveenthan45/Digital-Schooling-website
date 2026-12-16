import { mockRequest } from './apiClient';
import { getAllCurricula, CURRICULA_REGISTRY } from '@/config/curricula.config';
import { SAMACHEER_SUBJECT_MATRIX } from '@/mockData/curricula';
import { GRADE_BANDS, SAMPLE_IST_TIMETABLE } from '@/mockData/programs';

export const curriculumService = {
  async getCurricula() {
    return mockRequest(() => getAllCurricula(), { delayMs: 100 });
  },

  async getCurriculumById(boardId) {
    return mockRequest(() => CURRICULA_REGISTRY[boardId] || CURRICULA_REGISTRY.tn_samacheer, { delayMs: 100 });
  },

  async getSubjectMatrix() {
    return mockRequest(() => SAMACHEER_SUBJECT_MATRIX, { delayMs: 120 });
  },

  async getGradeBands() {
    return mockRequest(() => GRADE_BANDS, { delayMs: 100 });
  },

  async getIstTimetable() {
    return mockRequest(() => SAMPLE_IST_TIMETABLE, { delayMs: 80 });
  },
};
