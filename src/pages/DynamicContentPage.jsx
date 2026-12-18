import { SECTION_PAGES } from '@/mockData/sectionPages';
import { EditorialPageTemplate } from '@/components/layout/EditorialPageTemplate';
import { NotFoundPage } from '@/pages/NotFoundPage';

import aboutStudyJpg from '@/assets/images/section-about-study.jpg';
import aboutStudyWebp from '@/assets/images/section-about-study.webp';
import academicsStemJpg from '@/assets/images/section-academics-stem.jpg';
import academicsStemWebp from '@/assets/images/section-academics-stem.webp';
import howClassroomJpg from '@/assets/images/section-how-classroom.jpg';
import howClassroomWebp from '@/assets/images/section-how-classroom.webp';
import studentLifeJpg from '@/assets/images/section-student-life.jpg';
import studentLifeWebp from '@/assets/images/section-student-life.webp';
import admissionsFamilyJpg from '@/assets/images/section-admissions-family.jpg';
import admissionsFamilyWebp from '@/assets/images/section-admissions-family.webp';
import resourcesMentorJpg from '@/assets/images/section-resources-mentor.jpg';
import resourcesMentorWebp from '@/assets/images/section-resources-mentor.webp';

import teacherKavithaJpg from '@/assets/images/teacher-kavitha.jpg';
import teacherAravindhanJpg from '@/assets/images/teacher-aravindhan.jpg';
import teacherPriyaJpg from '@/assets/images/teacher-priyadharshini.jpg';
import teacherLiveJpg from '@/assets/images/teacher-live.jpg';

import heroNavSafetyJpg from '@/assets/images/hero-nav-safety.jpg';
import heroNavSubjectsJpg from '@/assets/images/hero-nav-subjects.jpg';
import heroNavScheduleJpg from '@/assets/images/hero-nav-schedule.jpg';
import heroNavPersonalizedJpg from '@/assets/images/hero-nav-personalized.jpg';
import heroNavTechnologyJpg from '@/assets/images/hero-nav-technology.jpg';
import heroNavMaterialsJpg from '@/assets/images/hero-nav-materials.jpg';
import heroNavEligibilityJpg from '@/assets/images/hero-nav-eligibility.jpg';
import heroNavTransferJpg from '@/assets/images/hero-nav-transfer.jpg';

const PAGE_LAYOUT_VARIANTS = {
  'about-mission': 'editorial',
  'about-why-choose-us': 'trust',
  'about-student-safety': 'specs',
  'academics-subjects': 'specs',
  'academics-stem': 'trust',
  'academics-special-learning': 'editorial',
  'academics-advanced-learning': 'specs',
  'how-online-classroom': 'trust',
  'how-personalized-learning': 'timeline',
  'how-technology': 'specs',
  'how-learning-materials': 'timeline',
  'admissions-eligibility': 'timeline',
  'admissions-transfer': 'timeline',
  'resources-parents': 'editorial',
  'resources-students': 'timeline',
  'resources-study-materials': 'specs',
  'resources-webinars': 'trust',
  'resources-help-center': 'trust',
};

const PAGE_HERO_MEDIA = {
  'about-mission': {
    jpg: aboutStudyJpg,
    webp: aboutStudyWebp,
    alt: 'South Indian student wearing headphones and studying on a laptop',
  },
  'about-why-choose-us': {
    jpg: studentLifeJpg,
    webp: studentLifeWebp,
    alt: 'Smiling South Indian student holding textbooks and a tablet',
  },
  'about-student-safety': {
    jpg: heroNavSafetyJpg,
    alt: 'South Indian mother and daughter learning calmly together at a safe home desk',
  },
  'academics-subjects': {
    jpg: heroNavSubjectsJpg,
    alt: 'South Indian student studying Tamil, Mathematics, and Science with textbooks and laptop',
  },
  'academics-stem': {
    jpg: academicsStemJpg,
    webp: academicsStemWebp,
    alt: 'South Indian STEM educator explaining concepts on a digital tablet',
  },
  'academics-special-learning': {
    jpg: teacherPriyaJpg,
    alt: 'South Indian educator supporting inclusive learning needs',
  },
  'academics-advanced-learning': {
    jpg: teacherAravindhanJpg,
    alt: 'Senior South Indian mathematics mentor guiding advanced learners',
  },
  'how-online-classroom': {
    jpg: howClassroomJpg,
    webp: howClassroomWebp,
    alt: 'South Indian student taking notes beside a laptop during live online class',
  },
  'how-personalized-learning': {
    jpg: heroNavPersonalizedJpg,
    alt: 'South Indian student using a stylus on a digital tablet for personalized practice',
  },
  'how-technology': {
    jpg: heroNavTechnologyJpg,
    alt: 'South Indian student adjusting laptop webcam beside headphones and 4G Wi-Fi router',
  },
  'how-learning-materials': {
    jpg: heroNavMaterialsJpg,
    alt: 'Young South Indian student unboxing printed textbooks and hands-on science kits',
  },
  'admissions-eligibility': {
    jpg: heroNavEligibilityJpg,
    alt: 'South Indian parents and young child waving during an online admission welcome session',
  },
  'admissions-transfer': {
    jpg: heroNavTransferJpg,
    alt: 'South Indian father and teenage student reviewing transfer folders on a video call',
  },
  'resources-parents': {
    jpg: resourcesMentorJpg,
    webp: resourcesMentorWebp,
    alt: 'Friendly South Indian academic mentor holding a study textbook',
  },
  'resources-students': {
    jpg: heroNavScheduleJpg,
    alt: 'South Indian student following a morning study timetable on a laptop',
  },
  'resources-study-materials': {
    jpg: teacherKavithaJpg,
    alt: 'South Indian educator preparing chapter revision guides and study sheets',
  },
  'resources-webinars': {
    jpg: teacherLiveJpg,
    alt: 'South Indian educator hosting a live parent and student webinar',
  },
  'resources-help-center': {
    jpg: admissionsFamilyJpg,
    webp: admissionsFamilyWebp,
    alt: 'South Indian parent and student exploring digital school support resources',
  },
};

export function DynamicContentPage({ pageKey }) {
  const page = SECTION_PAGES[pageKey];
  if (!page) return <NotFoundPage />;

  const heroMedia = PAGE_HERO_MEDIA[pageKey] || PAGE_HERO_MEDIA['about-mission'];
  const layoutVariant = PAGE_LAYOUT_VARIANTS[pageKey] || 'editorial';

  return (
    <EditorialPageTemplate
      {...page}
      heroMedia={heroMedia}
      layoutVariant={layoutVariant}
    />
  );
}
