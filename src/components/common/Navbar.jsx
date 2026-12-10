import {
  BarChart3,
  BookOpen,
  Database,
  FileText,
  Layers,
  Lightbulb,
  LogOut,
  RotateCcw,
  Upload,
  Users,
  WandSparkles,
} from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';

export const Navbar = () => {
  const { currentUser, logout, activeTab, setActiveTab, resetToDefaultData } = useTestPlatform();
  if (activeTab === 'test-room') return null;

  const isStudent = currentUser.role === 'student';
  const navItems = isStudent
    ? [
        { id: 'browse-exams', label: 'Browse Exams', icon: BookOpen },
        { id: 'previous-papers', label: 'Previous Papers', icon: BookOpen },
        { id: 'tricks-tips', label: 'Tricks & Tips', icon: Lightbulb },
        { id: 'student-my-tests', label: 'My Tests', icon: BookOpen },
        { id: 'results-analytics', label: 'My Results & Analytics', icon: BarChart3 },
      ]
    : [
        { id: 'admin-questions', label: 'Question Bank', icon: Database },
        { id: 'admin-csv-upload', label: 'CSV Bulk Upload', icon: Upload },
        { id: 'admin-smart-tests', label: 'Smart Test Creator', icon: WandSparkles },
        { id: 'admin-papers', label: 'Previous Papers', icon: FileText },
        { id: 'admin-tricks', label: 'Tricks & Tips', icon: Lightbulb },
        { id: 'admin-exams', label: 'Exams & Subjects', icon: Layers },
        { id: 'admin-attempts', label: 'Student Attempts', icon: Users },
      ];
  const homeTab = isStudent ? 'student-dashboard' : 'admin-dashboard';
  const isHomeActive = activeTab === homeTab || activeTab === 'student-dashboard' || activeTab === 'admin-dashboard';

  return (
    <header id="app-navbar" className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab(homeTab)}
            className="flex min-w-0 items-center gap-3 text-left"
            aria-label="Go to Home"
          >
            <span className="flex h-10 w-40 shrink-0 items-center overflow-hidden">
              <img src="/assets/mocktestpro-logo.png" alt="MockTestPro" className="w-full max-w-none translate-y-1" />
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              isStudent ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
            }`}>
              {currentUser.role}
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              id="logout-btn"
              type="button"
              onClick={logout}
              title="Sign out"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            {!isStudent && (
              <button
                id="reset-data-btn"
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all exams, questions, and attempt history to default state?')) {
                    resetToDefaultData();
                  }
                }}
                title="Reset to default demo dataset"
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2">
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-blue-100" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                  {currentUser.name.charAt(0)}
                </span>
              )}
              <span className="hidden text-left lg:block">
                <span className="block text-xs font-semibold leading-tight text-slate-900">{currentUser.name}</span>
                <span className="block text-[11px] capitalize text-slate-500">{currentUser.role} Account</span>
              </span>
            </div>
          </div>
        </div>

        <nav aria-label="Main" className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 py-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab(homeTab)}
            aria-current={isHomeActive ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isHomeActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Home
          </button>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`nav-item-${id}`}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === id ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
          <a
            href="/?page=about"
            className="flex shrink-0 items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            About Us
          </a>
          <a
            href="/?page=privacy"
            className="flex shrink-0 items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            Privacy Policy
          </a>
        </nav>
      </div>
    </header>
  );
};
