/**
 * Centralized Synthetic Datasets for Student, Parent, Teacher, and Admin Dashboards
 * Strictly demonstration data for frontend preview.
 */

export const DEMO_USERS = {
  student: {
    role: 'student',
    name: 'Kavin Aravind',
    id: 'KN-STU-1042',
    subtitle: 'Class 8 • TN Samacheer Kalvi (Tamil-First)',
    avatarInitials: 'KA',
    email: 'kavin.demo@kalvinet.edu.in',
  },
  parent: {
    role: 'parent',
    name: 'Meenakshi Aravindhan',
    id: 'KN-PAR-2081',
    subtitle: 'Parent Learning Partner • Chennai',
    avatarInitials: 'MA',
    email: 'meenakshi.demo@example.com',
  },
  teacher: {
    role: 'teacher',
    name: 'Kavitha Balasubramanian',
    id: 'KN-FAC-0114',
    subtitle: 'Lead Tamil & Humanities Educator • Madurai',
    avatarInitials: 'KB',
    email: 'kavitha.b@kalvinet.edu.in',
  },
  admin: {
    role: 'admin',
    name: 'Sundararajan V.',
    id: 'KN-ADM-0001',
    subtitle: 'Academic Operations Director • Chennai HQ',
    avatarInitials: 'SV',
    email: 'admin@kalvinet.edu.in',
  },
};

export const ROLE_NOTIFICATIONS = {
  student: [
    { id: 'sn1', title: 'Tamil Class Starts at 09:00 AM IST', time: 'Today, 08:45 AM', read: false },
    { id: 'sn2', title: 'Science Worksheet Due 18 Dec', time: 'Yesterday', read: false },
    { id: 'sn3', title: 'Badge Earned: Thirukkural Orator', time: '10 Dec 2026', read: true },
  ],
  parent: [
    { id: 'pn1', title: 'PTM Scheduled: 20 Dec, 06:30 PM IST', time: 'Today, 10:00 AM', read: false },
    { id: 'pn2', title: 'Term II Fee Receipt Available (INR)', time: '12 Dec 2026', read: false },
    { id: 'pn3', title: 'Kavin scored 94% in Maths Unit Test', time: '09 Dec 2026', read: true },
  ],
  teacher: [
    { id: 'tn1', title: '14 Science Worksheets Pending Grading', time: 'Today, 09:30 AM', read: false },
    { id: 'tn2', title: 'Parent Message from Meenakshi A.', time: 'Yesterday', read: false },
    { id: 'tn3', title: 'Class 8 Half-Yearly Blueprint Approved', time: '11 Dec 2026', read: true },
  ],
  admin: [
    { id: 'an1', title: '5 New 2026–27 Applications Awaiting Review', time: 'Today, 09:15 AM', read: false },
    { id: 'an2', title: '2 Support Tickets Marked Urgent (TC/EMIS)', time: 'Yesterday', read: false },
    { id: 'an3', title: 'Pongal Vizha Event Schedule Published', time: '10 Dec 2026', read: true },
  ],
};

export const STUDENT_DATA = {
  achievements: [
    { title: 'Thirukkural Orator', detail: 'Recited 25 couplets with meaning in Tamil Mandram', date: 'Nov 2026' },
    { title: '95%+ IST Attendance', detail: 'Consistent morning attendance in Term I & II', date: 'Dec 2026' },
    { title: 'Python Loop Builder', detail: 'Completed 10 coding challenges in Computer Science', date: 'Oct 2026' },
  ],
  teacherMessages: [
    { id: 'tm1', teacher: 'Kavitha Balasubramanian', subject: 'Tamil', date: '14 Dec 2026', message: 'Excellent annotation in Unit 2 Thirukkural essay. Keep practicing formal prose.' },
    { id: 'tm2', teacher: 'Aravindhan Sundaram', subject: 'Mathematics', date: '11 Dec 2026', message: 'Great improvement in linear graph plotting! Remember to label both axes clearly.' },
  ],
};

export const PARENT_DATA = {
  child: {
    name: 'Kavin Aravind (Demo)',
    grade: 'Class 8',
    rollId: 'KN-STU-1042',
    curriculum: 'TN State Board (Samacheer Kalvi)',
    teachingLanguage: 'Tamil (Primary)',
    attendancePct: 94,
    overallGrade: 'A1 (92.2%)',
    admissionStatus: 'Active • 2026–27 Enrolled',
  },
  feeLedger: [
    { id: 'FEE-01', term: 'Term I Tuition + Activity Kit (Jun 2026)', amountINR: 16700, status: 'Paid', date: '05 Jun 2026' },
    { id: 'FEE-02', term: 'Term II Tuition (Oct 2026)', amountINR: 13200, status: 'Paid', date: '04 Oct 2026' },
    { id: 'FEE-03', term: 'Term III Tuition (Jan 2027)', amountINR: 13200, status: 'Upcoming', date: 'Due 10 Jan 2027' },
  ],
  ptmMeetings: [
    { id: 'PTM-1', teacher: 'Karthik Veerappan (Homeroom)', dateIST: '20 Dec 2026, 06:30 PM IST', language: 'Tamil', status: 'Confirmed' },
    { id: 'PTM-2', teacher: 'Kavitha Balasubramanian (Tamil)', dateIST: '15 Nov 2026, 07:00 PM IST', language: 'Tamil', status: 'Completed' },
  ],
  assignmentCompletion: [
    { id: 'pa1', subject: 'Mathematics', title: 'Linear Equations Graph Sheet', status: 'Graded', score: '19/20' },
    { id: 'pa2', subject: 'Science', title: 'Force & Pressure Worksheet', status: 'Pending', score: 'Due 18 Dec' },
    { id: 'pa3', subject: 'Tamil', title: 'Thirukkural 5-Couplet Essay', status: 'Pending', score: 'Due 20 Dec' },
    { id: 'pa4', subject: 'Computer Science', title: 'Python Loop Exercises', status: 'Graded', score: '20/20' },
  ],
};

export const TEACHER_DATA = {
  allocations: [
    { id: 'al1', grade: 'Class 8', subject: 'Tamil', students: 24, scheduleIST: 'Mon–Fri, 09:00 AM IST' },
    { id: 'al2', grade: 'Class 10 (SSLC)', subject: 'Tamil Paper I & II', students: 28, scheduleIST: 'Mon–Sat, 10:45 AM IST' },
    { id: 'al3', grade: 'Class 7', subject: 'Social Science', students: 22, scheduleIST: 'Tue/Thu, 01:30 PM IST' },
  ],
  rosterAttendance: [
    { rollId: 'KN-STU-1042', name: 'Kavin Aravind', district: 'Chennai', status: 'Present' },
    { rollId: 'KN-STU-1043', name: 'Divya Murugan', district: 'Madurai', status: 'Present' },
    { rollId: 'KN-STU-1044', name: 'Pranav Senthil', district: 'Coimbatore', status: 'Present' },
    { rollId: 'KN-STU-1045', name: 'Nithya Ramesh', district: 'Tiruchirappalli', status: 'Absent' },
    { rollId: 'KN-STU-1046', name: 'Harish Kumar', district: 'Salem', status: 'Present' },
    { rollId: 'KN-STU-1047', name: 'Ananya Venkatesh', district: 'Chennai', status: 'Late' },
  ],
  submissionsToGrade: [
    { id: 'sub1', student: 'Kavin Aravind', grade: 'Class 8', assignment: 'Thirukkural Essay', submittedAt: '15 Dec, 05:10 PM IST', status: 'Pending Review', score: '' },
    { id: 'sub2', student: 'Divya Murugan', grade: 'Class 8', assignment: 'Thirukkural Essay', submittedAt: '15 Dec, 06:20 PM IST', status: 'Graded', score: '24/25' },
    { id: 'sub3', student: 'Pranav Senthil', grade: 'Class 10', assignment: 'SSLC Annotation Drill', submittedAt: '14 Dec, 04:00 PM IST', status: 'Pending Review', score: '' },
    { id: 'sub4', student: 'Nithya Ramesh', grade: 'Class 8', assignment: 'Thirukkural Essay', submittedAt: '14 Dec, 07:15 PM IST', status: 'Graded', score: '22/25' },
  ],
  studentProgress: [
    { id: 'sp1', rollId: 'KN-STU-1042', name: 'Kavin Aravind', grade: 'Class 8', attendancePct: 94, avgScorePct: 92, status: 'On Track' },
    { id: 'sp2', rollId: 'KN-STU-1043', name: 'Divya Murugan', grade: 'Class 8', attendancePct: 97, avgScorePct: 95, status: 'Excelling' },
    { id: 'sp3', rollId: 'KN-STU-1044', name: 'Pranav Senthil', grade: 'Class 10', attendancePct: 88, avgScorePct: 81, status: 'Needs Practice' },
    { id: 'sp4', rollId: 'KN-STU-1045', name: 'Nithya Ramesh', grade: 'Class 8', attendancePct: 82, avgScorePct: 76, status: 'Follow-Up' },
    { id: 'sp5', rollId: 'KN-STU-1046', name: 'Harish Kumar', grade: 'Class 7', attendancePct: 93, avgScorePct: 89, status: 'On Track' },
  ],
};

export const ADMIN_DATA = {
  metricsChart: [
    { label: 'LKG–UKG', value: 145 },
    { label: 'Cls 1–5', value: 320 },
    { label: 'Cls 6–8', value: 265 },
    { label: 'Cls 9–10', value: 190 },
    { label: 'Cls 11–12', value: 160 },
  ],
  feeCollectionChart: [
    { label: 'Jun', value: 42 },
    { label: 'Aug', value: 28 },
    { label: 'Oct', value: 38 },
    { label: 'Dec', value: 24 },
  ],
  admissionsQueue: [
    { id: 'KN-2026-84210', student: 'Demo Scholar A', grade: 'Class 6', district: 'Chennai', curriculum: 'Samacheer Kalvi', status: 'Interaction Scheduled' },
    { id: 'KN-2026-51904', student: 'Demo Scholar B', grade: 'Class 11 HSC', district: 'Coimbatore', curriculum: 'Samacheer Kalvi', status: 'Pending Fee' },
    { id: 'KN-2026-77312', student: 'Demo Scholar C', grade: 'LKG', district: 'Madurai', curriculum: 'Samacheer Kalvi', status: 'New Application' },
    { id: 'KN-2026-66401', student: 'Demo Scholar D', grade: 'Class 9', district: 'Tiruchirappalli', curriculum: 'Samacheer Kalvi', status: 'TC Verification' },
  ],
  students: [
    { id: 'KN-STU-1042', name: 'Kavin Aravind', grade: 'Class 8', district: 'Chennai', language: 'Tamil', status: 'Active' },
    { id: 'KN-STU-1043', name: 'Divya Murugan', grade: 'Class 8', district: 'Madurai', language: 'Tamil', status: 'Active' },
    { id: 'KN-STU-1044', name: 'Pranav Senthil', grade: 'Class 10', district: 'Coimbatore', language: 'Tamil', status: 'Active' },
    { id: 'KN-STU-1045', name: 'Nithya Ramesh', grade: 'Class 8', district: 'Tiruchirappalli', language: 'Tamil', status: 'Active' },
    { id: 'KN-STU-1046', name: 'Harish Kumar', grade: 'Class 7', district: 'Salem', language: 'Tamil', status: 'Active' },
    { id: 'KN-STU-1047', name: 'Ananya Venkatesh', grade: 'Class 12 HSC', district: 'Chennai', language: 'Tamil', status: 'Active' },
  ],
  parents: [
    { id: 'KN-PAR-2081', name: 'Meenakshi Aravindhan', student: 'Kavin Aravind', district: 'Chennai', phone: '+91 98400 12345', status: 'Verified' },
    { id: 'KN-PAR-2082', name: 'Murugan K.', student: 'Divya Murugan', district: 'Madurai', phone: '+91 98421 55678', status: 'Verified' },
    { id: 'KN-PAR-2083', name: 'Senthil Nathan', student: 'Pranav Senthil', district: 'Coimbatore', phone: '+91 98430 99812', status: 'Verified' },
  ],
  teachers: [
    { id: 'KN-FAC-0114', name: 'Kavitha Balasubramanian', subject: 'Tamil', qualification: 'M.A., B.Ed., TN TET', district: 'Madurai', status: 'Active' },
    { id: 'KN-FAC-0115', name: 'Aravindhan Sundaram', subject: 'Mathematics', qualification: 'M.Sc., B.Ed.', district: 'Coimbatore', status: 'Active' },
    { id: 'KN-FAC-0116', name: 'Priyadharshini Natarajan', subject: 'Primary & English', qualification: 'B.Sc., D.El.Ed.', district: 'Chennai', status: 'Active' },
    { id: 'KN-FAC-0117', name: 'Karthik Veerappan', subject: 'Science & CS', qualification: 'M.Sc., B.Ed.', district: 'Tiruchirappalli', status: 'Active' },
  ],
  fees: [
    { id: 'INV-901', family: 'Meenakshi Aravindhan', grade: 'Class 8', amountINR: 38000, plan: 'Term-Wise', status: 'Partial Paid' },
    { id: 'INV-902', family: 'Murugan K.', grade: 'Class 8', amountINR: 38000, plan: 'Annual', status: 'Paid' },
    { id: 'INV-903', family: 'Senthil Nathan', grade: 'Class 10', amountINR: 44000, plan: 'Annual', status: 'Paid' },
    { id: 'INV-904', family: 'Ramesh Babu', grade: 'Class 8', amountINR: 38000, plan: 'Term-Wise', status: 'Pending' },
  ],
  events: [
    { id: 'EV-1', title: 'Pongal Muthamizh Vizha', dateIST: '14 Jan 2027, 10:00 AM IST', audience: 'All Grades (LKG–12)', status: 'Published' },
    { id: 'EV-2', title: 'National Science Day Virtual Expo', dateIST: '28 Feb 2027, 11:00 AM IST', audience: 'Classes 4–12', status: 'Scheduled' },
  ],
  supportRequests: [
    { id: 'SUP-401', requester: 'Ramesh Babu (Parent)', topic: 'EMIS Transfer Status', priority: 'High', status: 'Open' },
    { id: 'SUP-402', requester: 'Ananya V. (Student)', topic: 'HSC Physics Lab PDF Access', priority: 'Normal', status: 'Resolved' },
  ],
};
