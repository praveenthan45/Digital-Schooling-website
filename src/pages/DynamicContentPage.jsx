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

const SECTION_HERO_MEDIA = {
  about: {
    jpg: aboutStudyJpg,
    webp: aboutStudyWebp,
    alt: 'South Indian student wearing headphones and studying on a laptop',
  },
  academics: {
    jpg: academicsStemJpg,
    webp: academicsStemWebp,
    alt: 'South Indian STEM educator explaining concepts on a digital tablet',
  },
  how: {
    jpg: howClassroomJpg,
    webp: howClassroomWebp,
    alt: 'South Indian student taking notes beside a laptop during live online class',
  },
  student: {
    jpg: studentLifeJpg,
    webp: studentLifeWebp,
    alt: 'Smiling South Indian student holding textbooks and a tablet',
  },
  admissions: {
    jpg: admissionsFamilyJpg,
    webp: admissionsFamilyWebp,
    alt: 'South Indian parent and student reviewing digital school programs on a laptop',
  },
  resources: {
    jpg: resourcesMentorJpg,
    webp: resourcesMentorWebp,
    alt: 'Friendly South Indian academic mentor holding a study textbook',
  },
};

export function DynamicContentPage({ pageKey }) {
  const page = SECTION_PAGES[pageKey];
  if (!page) return <NotFoundPage />;

  const category = pageKey.split('-')[0];
  const heroMedia = SECTION_HERO_MEDIA[category] || SECTION_HERO_MEDIA.about;

  return <EditorialPageTemplate {...page} heroMedia={heroMedia} />;
}
