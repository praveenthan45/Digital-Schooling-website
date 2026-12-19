import { apiRequest } from './apiClient';
import {
  ADMISSION_STEPS,
  INDIAN_DOCUMENT_CHECKLIST,
  ACADEMIC_CALENDAR_IST,
} from '@/mockData/admissions';
import { getLiveFeeSchedule } from '@/services/feeScheduleStore';

/**
 * Ephemeral in-memory session store for simulated application tracking.
 * Never persists real children's personal info or identity documents to disk.
 */
const EPHEMERAL_APPLICATIONS = new Map([
  [
    'KN-2026-84210',
    {
      applicationId: 'KN-2026-84210',
      studentLabel: 'Demo Scholar A (Class 6)',
      district: 'Chennai, Tamil Nadu',
      curriculum: 'TN State Board (Samacheer Kalvi)',
      submittedAtIST: '12 Dec 2026, 10:15 AM IST',
      currentStageIndex: 2,
      timeline: [
        { stage: 'Application Submitted', status: 'completed', dateIST: '12 Dec 2026', note: 'Reference ID generated in demonstration portal.' },
        { stage: 'Document Verification (Demo)', status: 'completed', dateIST: '13 Dec 2026', note: 'Simulated TC & Birth Certificate check passed.' },
        { stage: 'Academic Readiness Interaction', status: 'current', dateIST: 'Scheduled: 18 Dec 2026, 11:00 AM IST', note: 'Friendly 20-minute Tamil & English interaction.' },
        { stage: 'Fee Confirmation & Kit Dispatch', status: 'upcoming', dateIST: 'Pending', note: 'Portal login & Samacheer Kalvi kit dispatch.' },
      ],
    },
  ],
  [
    'KN-2026-51904',
    {
      applicationId: 'KN-2026-51904',
      studentLabel: 'Demo Scholar B (Class 11 HSC)',
      district: 'Coimbatore, Tamil Nadu',
      curriculum: 'TN State Board (Samacheer Kalvi)',
      submittedAtIST: '05 Dec 2026, 03:40 PM IST',
      currentStageIndex: 3,
      timeline: [
        { stage: 'Application Submitted', status: 'completed', dateIST: '05 Dec 2026', note: 'Group I (Bio-Maths) stream selected.' },
        { stage: 'Document Verification (Demo)', status: 'completed', dateIST: '06 Dec 2026', note: 'Simulated SSLC marksheet verified.' },
        { stage: 'Academic Readiness Interaction', status: 'completed', dateIST: '08 Dec 2026', note: 'Counsellor interaction completed.' },
        { stage: 'Fee Confirmation & Kit Dispatch', status: 'current', dateIST: 'In Progress', note: 'Awaiting simulated term confirmation.' },
      ],
    },
  ],
]);

export const ADMISSION_ENDPOINTS = {
  OVERVIEW: '/api/v1/admissions/overview',
  FEE_ESTIMATE: '/api/v1/admissions/fee-estimate',
  APPLICATIONS: '/api/v1/admissions/applications',
  TRACK_APPLICATION: (id) => `/api/v1/admissions/applications/${encodeURIComponent(id)}`,
  ENQUIRIES: '/api/v1/admissions/enquiries',
  DEMO_BOOKINGS: '/api/v1/admissions/demo-bookings',
  CALLBACKS: '/api/v1/admissions/callbacks',
  COUNSELLING: '/api/v1/admissions/counselling',
};

export const admissionsService = {
  async getOverview() {
    return apiRequest(ADMISSION_ENDPOINTS.OVERVIEW, {
      delayMs: 100,
      mockResolver: () => ({
        steps: ADMISSION_STEPS,
        documents: INDIAN_DOCUMENT_CHECKLIST,
        fees: getLiveFeeSchedule().fees,
        calendar: ACADEMIC_CALENDAR_IST,
      }),
    });
  },

  async estimateFee({ bandId, paymentPlan = 'annual', hasSiblingDiscount = false }) {
    return apiRequest(ADMISSION_ENDPOINTS.FEE_ESTIMATE, {
      method: 'POST',
      body: { bandId, paymentPlan, hasSiblingDiscount },
      delayMs: 80,
      mockResolver: () => {
        const liveFees = getLiveFeeSchedule().fees;
        const band = liveFees.find((f) => f.bandId === bandId) || liveFees[1];
        const base = paymentPlan === 'term' ? band.termFee * 3 : band.annualFee;
        const discount = hasSiblingDiscount ? Math.round(base * 0.1) : 0;
        const total = base - discount + band.kitFee;
        return {
          bandLabel: band.label,
          tuitionINR: base,
          kitINR: band.kitFee,
          siblingDiscountINR: discount,
          totalAnnualINR: total,
        };
      },
    });
  },

  async submitApplication(payload) {
    return apiRequest(ADMISSION_ENDPOINTS.APPLICATIONS, {
      method: 'POST',
      body: payload,
      delayMs: 300,
      mockResolver: () => {
        const applicationId = `KN-2026-${Math.floor(10000 + Math.random() * 90000)}`;
        const submittedAtIST = `${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`;

        const trackingRecord = {
          applicationId,
          studentLabel: `${payload.studentFirstName} (${payload.targetGrade})`,
          district: `${payload.district}, ${payload.state}`,
          curriculum: payload.targetCurriculum,
          submittedAtIST,
          currentStageIndex: 0,
          timeline: [
            {
              stage: 'Application Submitted',
              status: 'completed',
              dateIST: submittedAtIST,
              note: 'Simulated application received (ephemeral session preview).',
            },
            {
              stage: 'Document Verification (Demo)',
              status: 'current',
              dateIST: 'Within 24 Hours (IST)',
              note: 'Admissions desk reviews simulated document metadata.',
            },
            {
              stage: 'Academic Readiness Interaction',
              status: 'upcoming',
              dateIST: 'Within 48 Hours (IST)',
              note: 'Friendly Tamil/English counsellor call.',
            },
            {
              stage: 'Fee Confirmation & Kit Dispatch',
              status: 'upcoming',
              dateIST: 'Pending',
              note: 'No live payment collected in frontend preview.',
            },
          ],
        };

        EPHEMERAL_APPLICATIONS.set(applicationId, trackingRecord);

        return {
          applicationId,
          submittedAtIST,
          trackingRecord,
        };
      },
    });
  },

  async trackApplication(referenceId) {
    return apiRequest(ADMISSION_ENDPOINTS.TRACK_APPLICATION(referenceId), {
      delayMs: 180,
      mockResolver: () => {
        const key = String(referenceId || '').trim().toUpperCase();
        return EPHEMERAL_APPLICATIONS.get(key) || null;
      },
    });
  },

  async submitEnquiry(payload) {
    return apiRequest(ADMISSION_ENDPOINTS.ENQUIRIES, {
      method: 'POST',
      body: payload,
      delayMs: 220,
      mockResolver: () => ({
        ticketId: `ENQ-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Simulated Enquiry Logged',
        ...payload,
      }),
    });
  },

  async scheduleCounselling(payload) {
    return apiRequest(ADMISSION_ENDPOINTS.COUNSELLING, {
      method: 'POST',
      body: payload,
      delayMs: 220,
      mockResolver: () => ({
        ticketId: `CNS-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Simulated Counselling Scheduled',
        ...payload,
      }),
    });
  },
};
