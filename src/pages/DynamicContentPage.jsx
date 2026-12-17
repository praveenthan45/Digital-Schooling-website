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

import heroAdmissionsJpg from '@/assets/images/hero-admissions-online.jpg';
import heroAdmissionsWebp from '@/assets/images/hero-admissions-online.webp';
import heroSchoolsJpg from '@/assets/images/hero-schools-student.jpg';
import heroSchoolsWebp from '@/assets/images/hero-schools-student.webp';
import heroCurriculumJpg from '@/assets/images/hero-curriculum-teacher.jpg';
import heroCurriculumWebp from '@/assets/images/hero-curriculum-teacher.webp';
import heroServicesJpg from '@/assets/images/hero-services-tutoring.jpg';
import heroServicesWebp from '@/assets/images/hero-services-tutoring.webp';
import heroBlogJpg from '@/assets/images/hero-blog-reading.jpg';
import heroBlogWebp from '@/assets/images/hero-blog-reading.webp';
import heroScienceBoyJpg from '@/assets/images/hero-science-boy.jpg';
import heroScienceBoyWebp from '@/assets/images/hero-science-boy.webp';
import heroGradeStageJpg from '@/assets/images/hero-grade-stage.jpg';
import heroGradeStageWebp from '@/assets/images/hero-grade-stage.webp';

import teacherKavithaJpg from '@/assets/images/teacher-kavitha.jpg';
import teacherAravindhanJpg from '@/assets/images/teacher-aravindhan.jpg';
import teacherPriyaJpg from '@/assets/images/teacher-priyadharshini.jpg';
import studentArtsJpg from '@/assets/images/student-arts.jpg';
import parentPartnerJpg from '@/assets/images/parent-partner.jpg';

const SECTION_MEDIA_SETS = {
  about: {
    hero: {
      jpg: aboutStudyJpg,
      webp: aboutStudyWebp,
      alt: 'South Indian student wearing headphones and studying on a laptop',
    },
    block1: {
      jpg: teacherKavithaJpg,
      alt: 'South Indian senior educator guiding live Tamil-first learning',
      badge: 'TN TET Certified',
      backdrop: 'bg-[#38BDF8]/25',
    },
    block2: {
      jpg: parentPartnerJpg,
      alt: 'South Indian parent and child learning calmly together at home',
      badge: 'Home Safety First',
      backdrop: 'bg-[#FDE047]/45',
    },
  },
  academics: {
    hero: {
      jpg: academicsStemJpg,
      webp: academicsStemWebp,
      alt: 'South Indian STEM educator explaining concepts on a digital tablet',
    },
    block1: {
      jpg: heroCurriculumJpg,
      webp: heroCurriculumWebp,
      alt: 'South Indian mathematics teacher demonstrating geometry live',
      badge: 'Samacheer Kalvi',
      backdrop: 'bg-[#FDE047]/45',
    },
    block2: {
      jpg: heroScienceBoyJpg,
      webp: heroScienceBoyWebp,
      alt: 'South Indian middle-school boy listening to an online science lesson',
      badge: 'STEM & Labs',
      backdrop: 'bg-[#38BDF8]/25',
    },
  },
  how: {
    hero: {
      jpg: howClassroomJpg,
      webp: howClassroomWebp,
      alt: 'South Indian student taking notes beside a laptop during live online class',
    },
    block1: {
      jpg: heroServicesJpg,
      webp: heroServicesWebp,
      alt: 'South Indian educator leading a 1-on-1 online doubt-clearing session',
      badge: 'Live IST Cohorts',
      backdrop: 'bg-[#38BDF8]/25',
    },
    block2: {
      jpg: heroSchoolsJpg,
      webp: heroSchoolsWebp,
      alt: 'South Indian student wearing headphones and writing notes from home',
      badge: '4G Low-Bandwidth',
      backdrop: 'bg-[#86EFAC]/40',
    },
  },
  student: {
    hero: {
      jpg: studentLifeJpg,
      webp: studentLifeWebp,
      alt: 'Smiling South Indian student holding textbooks and a tablet',
    },
    block1: {
      jpg: studentArtsJpg,
      alt: 'South Indian student exploring creative arts and music clubs',
      badge: 'Clubs & Arts',
      backdrop: 'bg-[#FDE047]/45',
    },
    block2: {
      jpg: heroGradeStageJpg,
      webp: heroGradeStageWebp,
      alt: 'Young South Indian student raising her hand during an interactive class',
      badge: 'Moderated Peer Rooms',
      backdrop: 'bg-[#38BDF8]/25',
    },
  },
  admissions: {
    hero: {
      jpg: admissionsFamilyJpg,
      webp: admissionsFamilyWebp,
      alt: 'South Indian parent and student reviewing digital school programs on a laptop',
    },
    block1: {
      jpg: heroAdmissionsJpg,
      webp: heroAdmissionsWebp,
      alt: 'South Indian teacher conducting an online orientation session',
      badge: 'LKG – Class 12',
      backdrop: 'bg-[#38BDF8]/25',
    },
    block2: {
      jpg: teacherPriyaJpg,
      alt: 'South Indian admissions mentor supporting transfer families',
      badge: 'TC & EMIS Ready',
      backdrop: 'bg-[#FDE047]/45',
    },
  },
  resources: {
    hero: {
      jpg: resourcesMentorJpg,
      webp: resourcesMentorWebp,
      alt: 'Friendly South Indian academic mentor holding a study textbook',
    },
    block1: {
      jpg: heroBlogJpg,
      webp: heroBlogWebp,
      alt: 'South Indian mother and daughter reading study guides together',
      badge: 'Parent Toolkits',
      backdrop: 'bg-[#FDE047]/45',
    },
    block2: {
      jpg: teacherAravindhanJpg,
      alt: 'South Indian educator preparing chapter revision materials',
      badge: 'Tamil & English',
      backdrop: 'bg-[#38BDF8]/25',
    },
  },
};

export function DynamicContentPage({ pageKey }) {
  const page = SECTION_PAGES[pageKey];
  if (!page) return <NotFoundPage />;

  const category = pageKey.split('-')[0];
  const mediaSet = SECTION_MEDIA_SETS[category] || SECTION_MEDIA_SETS.about;

  return (
    <EditorialPageTemplate
      {...page}
      heroMedia={mediaSet.hero}
      sectionMedia={[mediaSet.block1, mediaSet.block2]}
    />
  );
}
