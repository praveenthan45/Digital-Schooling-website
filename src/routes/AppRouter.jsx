import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routeConfig';
import { MainLayout } from '@/layouts/MainLayout';
import { HomePage } from '@/pages/HomePage';
import teacherLiveImg from '@/assets/images/teacher-live.jpg';

const lazyNamed = (loader, name) =>
  lazy(() => loader().then((mod) => ({ default: mod[name] })));

const ProgramsPage = lazyNamed(() => import('@/pages/ProgramsPage'), 'ProgramsPage');
const CurriculumPage = lazyNamed(() => import('@/pages/CurriculumPage'), 'CurriculumPage');
const SchoolDiscoveryPage = lazyNamed(() => import('@/pages/SchoolDiscoveryPage'), 'SchoolDiscoveryPage');
const AdmissionsPage = lazyNamed(() => import('@/pages/AdmissionsPage'), 'AdmissionsPage');
const StudentLifePage = lazyNamed(() => import('@/pages/StudentLifePage'), 'StudentLifePage');
const ParentsTeachersPage = lazyNamed(() => import('@/pages/ParentsTeachersPage'), 'ParentsTeachersPage');
const LearningServicesPage = lazyNamed(() => import('@/pages/LearningServicesPage'), 'LearningServicesPage');
const ServiceDetailPage = lazyNamed(() => import('@/pages/ServiceDetailPage'), 'ServiceDetailPage');
const FaqPage = lazyNamed(() => import('@/pages/FaqPage'), 'FaqPage');
const AboutPage = lazyNamed(() => import('@/pages/AboutPage'), 'AboutPage');
const DynamicContentPage = lazyNamed(() => import('@/pages/DynamicContentPage'), 'DynamicContentPage');
const GradeStagePage = lazyNamed(() => import('@/pages/GradeStagePage'), 'GradeStagePage');
const BookDemoPage = lazyNamed(() => import('@/pages/BookDemoPage'), 'BookDemoPage');
const EnrollPage = lazyNamed(() => import('@/pages/EnrollPage'), 'EnrollPage');
const ContactPage = lazyNamed(() => import('@/pages/ContactPage'), 'ContactPage');
const BlogPage = lazyNamed(() => import('@/pages/BlogPage'), 'BlogPage');
const StandaloneSectionPage = lazyNamed(() => import('@/pages/StandaloneSectionPage'), 'StandaloneSectionPage');
const SampleLessonPreview = lazyNamed(() => import('@/components/home/SampleLessonPreview'), 'SampleLessonPreview');
const LiveClassroomDemo = lazyNamed(() => import('@/components/home/LiveClassroomDemo'), 'LiveClassroomDemo');
const DayInLifeSection = lazyNamed(() => import('@/components/home/DayInLifeSection'), 'DayInLifeSection');
const NotFoundPage = lazyNamed(() => import('@/pages/NotFoundPage'), 'NotFoundPage');

// LMS & Role Dashboards (Code-split chunks)
const LmsLayout = lazyNamed(() => import('@/layouts/LmsLayout'), 'LmsLayout');
const LmsOverviewPage = lazyNamed(() => import('@/pages/lms/LmsOverviewPage'), 'LmsOverviewPage');
const LmsClassroomPage = lazyNamed(() => import('@/pages/lms/LmsClassroomPage'), 'LmsClassroomPage');
const LmsLessonsPage = lazyNamed(() => import('@/pages/lms/LmsLessonsPage'), 'LmsLessonsPage');
const LmsAssignmentsPage = lazyNamed(() => import('@/pages/lms/LmsAssignmentsPage'), 'LmsAssignmentsPage');
const LmsAssessmentsPage = lazyNamed(() => import('@/pages/lms/LmsAssessmentsPage'), 'LmsAssessmentsPage');
const LmsProgressPage = lazyNamed(() => import('@/pages/lms/LmsProgressPage'), 'LmsProgressPage');

const StudentDashboardLayout = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentDashboardLayout');
const StudentOverview = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentOverview');
const StudentTimetablePage = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentTimetablePage');
const StudentAttendancePage = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentAttendancePage');
const StudentAssignmentsSubPage = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentAssignmentsSubPage');
const StudentProgressSubPage = lazyNamed(() => import('@/pages/dashboards/StudentDashboard'), 'StudentProgressSubPage');

const ParentDashboardLayout = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentDashboardLayout');
const ParentOverview = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentOverview');
const ParentPerformancePage = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentPerformancePage');
const ParentCommunicationPage = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentCommunicationPage');
const ParentFeesPage = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentFeesPage');
const ParentMeetingsPage = lazyNamed(() => import('@/pages/dashboards/ParentDashboard'), 'ParentMeetingsPage');

const TeacherDashboardLayout = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherDashboardLayout');
const TeacherOverview = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherOverview');
const TeacherClassesPage = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherClassesPage');
const TeacherAttendancePage = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherAttendancePage');
const TeacherAssessmentsPage = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherAssessmentsPage');
const TeacherStudentsPage = lazyNamed(() => import('@/pages/dashboards/TeacherDashboard'), 'TeacherStudentsPage');

const AdminDashboardLayout = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminDashboardLayout');
const AdminOverview = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminOverview');
const AdminRecordsPage = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminRecordsPage');
const AdminAcademicsPage = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminAcademicsPage');
const AdminFinancePage = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminFinancePage');
const AdminOperationsPage = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminOperationsPage');
const AdminKalviAiKnowledgePage = lazyNamed(() => import('@/pages/dashboards/AdminDashboard'), 'AdminKalviAiKnowledgePage');

function RouteLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-8 text-sm font-medium text-muted-foreground">
      Loading page...
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.PROGRAMS} element={<ProgramsPage />} />
            <Route path={ROUTES.CURRICULUM} element={<CurriculumPage />} />
            <Route path={ROUTES.SCHOOLS} element={<SchoolDiscoveryPage />} />
            <Route path={ROUTES.SERVICES} element={<LearningServicesPage />} />
            <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
            <Route path={ROUTES.FAQS} element={<FaqPage />} />
            <Route path={ROUTES.PARENTS_TEACHERS} element={<ParentsTeachersPage />} />

            {/* About Us */}
            <Route path={ROUTES.ABOUT} element={<AboutPage />} />
            <Route path={ROUTES.ABOUT_MISSION} element={<DynamicContentPage pageKey="about-mission" />} />
            <Route path={ROUTES.ABOUT_TEACHERS} element={<ParentsTeachersPage />} />
            <Route path={ROUTES.ABOUT_WHY_CHOOSE_US} element={<DynamicContentPage pageKey="about-why-choose-us" />} />
            <Route path={ROUTES.ABOUT_STUDENT_SAFETY} element={<DynamicContentPage pageKey="about-student-safety" />} />
            <Route path={ROUTES.ABOUT_CONTACT} element={<ContactPage />} />

            {/* Academics */}
            <Route path="/academics" element={<ProgramsPage />} />
            <Route path={ROUTES.ACADEMICS_KINDERGARTEN} element={<GradeStagePage bandId="foundation" />} />
            <Route path={ROUTES.ACADEMICS_PRIMARY} element={<GradeStagePage bandId="primary" />} />
            <Route path={ROUTES.ACADEMICS_MIDDLE} element={<GradeStagePage bandId="middle" />} />
            <Route path={ROUTES.ACADEMICS_SECONDARY} element={<GradeStagePage bandId="sslc" />} />
            <Route path={ROUTES.ACADEMICS_HIGHER_SECONDARY} element={<GradeStagePage bandId="hsc" />} />
            <Route path={ROUTES.ACADEMICS_SUBJECTS} element={<DynamicContentPage pageKey="academics-subjects" />} />
            <Route
              path={ROUTES.ACADEMICS_SAMPLE_LESSONS}
              element={
                <StandaloneSectionPage
                  breadcrumbs={[{ label: 'Academics', path: '/programs' }, { label: 'Sample Lessons' }]}
                >
                  <SampleLessonPreview />
                  <LiveClassroomDemo teacherImage={teacherLiveImg} />
                </StandaloneSectionPage>
              }
            />
            <Route path={ROUTES.ACADEMICS_STEM} element={<DynamicContentPage pageKey="academics-stem" />} />
            <Route path={ROUTES.ACADEMICS_SPECIAL_LEARNING} element={<DynamicContentPage pageKey="academics-special-learning" />} />
            <Route path={ROUTES.ACADEMICS_ADVANCED_LEARNING} element={<DynamicContentPage pageKey="academics-advanced-learning" />} />

            {/* How It Works */}
            <Route path="/how-it-works" element={<DynamicContentPage pageKey="how-online-classroom" />} />
            <Route path={ROUTES.HOW_ONLINE_CLASSROOM} element={<DynamicContentPage pageKey="how-online-classroom" />} />
            <Route
              path={ROUTES.HOW_DAILY_SCHEDULE}
              element={
                <StandaloneSectionPage
                  breadcrumbs={[{ label: 'How It Works', path: '/how-it-works/online-classroom' }, { label: 'Daily Schedule' }]}
                >
                  <DayInLifeSection />
                </StandaloneSectionPage>
              }
            />
            <Route path={ROUTES.HOW_PERSONALIZED_LEARNING} element={<DynamicContentPage pageKey="how-personalized-learning" />} />
            <Route path={ROUTES.HOW_PARENT_PARTNER} element={<ParentsTeachersPage />} />
            <Route path={ROUTES.HOW_TECHNOLOGY} element={<DynamicContentPage pageKey="how-technology" />} />
            <Route path={ROUTES.HOW_LEARNING_MATERIALS} element={<DynamicContentPage pageKey="how-learning-materials" />} />

            {/* Student Life */}
            <Route path={ROUTES.STUDENT_LIFE} element={<StudentLifePage />} />
            <Route path={ROUTES.STUDENT_CLUBS} element={<StudentLifePage />} />
            <Route path={ROUTES.STUDENT_COMPETITIONS} element={<DynamicContentPage pageKey="student-competitions" />} />
            <Route path={ROUTES.STUDENT_EVENTS} element={<DynamicContentPage pageKey="student-events" />} />
            <Route path={ROUTES.STUDENT_SPORTS_WELLNESS} element={<DynamicContentPage pageKey="student-sports-wellness" />} />
            <Route path={ROUTES.STUDENT_CAREER_GUIDANCE} element={<DynamicContentPage pageKey="student-career-guidance" />} />
            <Route path={ROUTES.STUDENT_COMMUNITY} element={<DynamicContentPage pageKey="student-community" />} />

            {/* Admissions */}
            <Route path={ROUTES.ADMISSIONS} element={<AdmissionsPage />} />
            <Route path={ROUTES.ADMISSIONS_FIND_PROGRAM} element={<SchoolDiscoveryPage />} />
            <Route path={ROUTES.ADMISSIONS_ELIGIBILITY} element={<DynamicContentPage pageKey="admissions-eligibility" />} />
            <Route path={ROUTES.ADMISSIONS_FEES} element={<AdmissionsPage />} />
            <Route path={ROUTES.ADMISSIONS_TRANSFER} element={<DynamicContentPage pageKey="admissions-transfer" />} />
            <Route path={ROUTES.ADMISSIONS_CHECKLIST} element={<AdmissionsPage />} />
            <Route path={ROUTES.ADMISSIONS_BOOK_DEMO} element={<BookDemoPage />} />
            <Route path={ROUTES.ADMISSIONS_APPLY} element={<AdmissionsPage />} />
            <Route path="/enroll" element={<EnrollPage />} />

            {/* Resources */}
            <Route path="/resources" element={<DynamicContentPage pageKey="resources-parents" />} />
            <Route path={ROUTES.RESOURCES_PARENTS} element={<DynamicContentPage pageKey="resources-parents" />} />
            <Route path={ROUTES.RESOURCES_STUDENTS} element={<DynamicContentPage pageKey="resources-students" />} />
            <Route path={ROUTES.RESOURCES_STUDY_MATERIALS} element={<DynamicContentPage pageKey="resources-study-materials" />} />
            <Route path={ROUTES.RESOURCES_BLOG} element={<BlogPage />} />
            <Route path={ROUTES.RESOURCES_WEBINARS} element={<DynamicContentPage pageKey="resources-webinars" />} />
            <Route path={ROUTES.RESOURCES_HELP_CENTER} element={<DynamicContentPage pageKey="resources-help-center" />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Student Learning Management System (LMS) */}
          <Route path="/lms" element={<LmsLayout />}>
            <Route index element={<LmsOverviewPage />} />
            <Route path="classroom" element={<LmsClassroomPage />} />
            <Route path="lessons" element={<LmsLessonsPage />} />
            <Route path="assignments" element={<LmsAssignmentsPage />} />
            <Route path="assessments" element={<LmsAssessmentsPage />} />
            <Route path="progress" element={<LmsProgressPage />} />
          </Route>

          {/* 4 Separate Role-Based Dashboards */}
          <Route path="/student" element={<StudentDashboardLayout />}>
            <Route index element={<StudentOverview />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="assignments" element={<StudentAssignmentsSubPage />} />
            <Route path="progress" element={<StudentProgressSubPage />} />
          </Route>

          <Route path="/parent" element={<ParentDashboardLayout />}>
            <Route index element={<ParentOverview />} />
            <Route path="performance" element={<ParentPerformancePage />} />
            <Route path="communication" element={<ParentCommunicationPage />} />
            <Route path="fees" element={<ParentFeesPage />} />
            <Route path="meetings" element={<ParentMeetingsPage />} />
          </Route>

          <Route path="/teacher" element={<TeacherDashboardLayout />}>
            <Route index element={<TeacherOverview />} />
            <Route path="classes" element={<TeacherClassesPage />} />
            <Route path="attendance" element={<TeacherAttendancePage />} />
            <Route path="assessments" element={<TeacherAssessmentsPage />} />
            <Route path="students" element={<TeacherStudentsPage />} />
          </Route>

          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="records" element={<AdminRecordsPage />} />
            <Route path="academics" element={<AdminAcademicsPage />} />
            <Route path="finance" element={<AdminFinancePage />} />
            <Route path="operations" element={<AdminOperationsPage />} />
            <Route path="kalvi-ai" element={<AdminKalviAiKnowledgePage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
