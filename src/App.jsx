import { useEffect } from 'react';
import { TestPlatformProvider, useTestPlatform } from './context/TestPlatformContext';
import { Navbar } from './components/common/Navbar';
import { PublicInfoPage } from './components/common/PublicInfoPage';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ExamBrowser } from './components/student/ExamBrowser';
import { PreviousPapers } from './components/student/PreviousPapers';
import { TricksTips } from './components/student/TricksTips';
import { MockTestRoom } from './components/test/MockTestRoom';
import { ResultAnalyticsView } from './components/results/ResultAnalyticsView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { QuestionManager } from './components/admin/QuestionManager';
import { BulkDeleteContent } from './components/admin/BulkDeleteContent';
import { CsvBulkUpload } from './components/admin/CsvBulkUpload';
import { ExamManager } from './components/admin/ExamManager';
import { StudentAttemptsView } from './components/admin/StudentAttemptsView';
import { SmartTestCreator } from './components/admin/SmartTestCreator';
import { AdminStudyManager } from './components/admin/AdminStudyManager';
import { LoginPage } from './components/auth/LoginPage';

const AppContent = () => {
  const {
    activeTab,
    currentUser,
    isAuthenticated,
    isAuthLoading,
    isPlatformDataLoading,
    platformDataError,
    retryPlatformData,
    setActiveTab,
  } = useTestPlatform();
  const publicPage = new URLSearchParams(window.location.search).get('page');
  const isAdminTab = activeTab.startsWith('admin-');
  const isStudentTab = [
    'student-dashboard',
    'student-my-tests',
    'browse-exams',
    'previous-papers',
    'tricks-tips',
    'test-room',
    'results-analytics',
  ].includes(activeTab);

  useEffect(() => {
    if (!isAuthenticated || !currentUser) return;
    if (currentUser.role === 'admin' && !isAdminTab) {
      setActiveTab('admin-dashboard');
    } else if (currentUser.role === 'student' && !isStudentTab) {
      setActiveTab('student-dashboard');
    }
  }, [currentUser?.role, isAdminTab, isStudentTab, isAuthenticated, setActiveTab]);

  if (publicPage === 'about' || publicPage === 'privacy') {
    return <PublicInfoPage page={publicPage} />;
  }
  if (isAuthLoading || isPlatformDataLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading your account...
      </main>
    );
  }
  if (!isAuthenticated) return <LoginPage />;
  if (platformDataError) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-slate-600" role="alert">{platformDataError}</p>
        <button
          type="button"
          onClick={retryPlatformData}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Retry
        </button>
      </main>
    );
  }

  const renderActiveView = () => {
    const safeTab = currentUser.role === 'admin'
      ? (isAdminTab ? activeTab : 'admin-dashboard')
      : (isStudentTab ? activeTab : 'student-dashboard');

    switch (safeTab) {
      case 'student-dashboard':
      case 'student-my-tests':
        return <StudentDashboard />;
      case 'browse-exams':
        return <ExamBrowser />;
      case 'previous-papers':
        return <PreviousPapers />;
      case 'tricks-tips':
        return <TricksTips />;
      case 'test-room':
        return <MockTestRoom />;
      case 'results-analytics':
        return <ResultAnalyticsView />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'admin-questions':
        return (
          <>
            <BulkDeleteContent />
            <QuestionManager />
          </>
        );
      case 'admin-csv-upload':
        return <CsvBulkUpload />;
      case 'admin-smart-tests':
        return <SmartTestCreator />;
      case 'admin-papers':
      case 'admin-tricks':
        return <AdminStudyManager initialMode={safeTab === 'admin-papers' ? 'papers' : 'tricks'} />;
      case 'admin-exams':
        return <ExamManager />;
      case 'admin-attempts':
        return <StudentAttemptsView />;
      default:
        return <StudentDashboard />;
    }
  };

  const isTestRoom = currentUser.role === 'student' && activeTab === 'test-room';
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      {!isTestRoom && <Navbar />}
      <main className={`flex-1 ${isTestRoom ? 'p-0' : 'max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6'}`}>
        {renderActiveView()}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <TestPlatformProvider>
      <AppContent />
    </TestPlatformProvider>
  );
}
