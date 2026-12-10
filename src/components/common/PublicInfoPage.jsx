import { GraduationCap, ShieldCheck } from 'lucide-react';

const AboutPage = () => (
  <>
    <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
      <GraduationCap className="h-4 w-4" />
      Learn · Practice · Improve
    </div>
    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">About MockTestPro</h1>
    <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
      MockTestPro helps students prepare for competitive and government examinations with timed mock tests,
      previous papers, and clear performance reviews.
    </p>
    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      {[
        ['Practice with purpose', 'Choose an exam, subject, or available previous paper and work at your own pace.'],
        ['A focused exam room', 'Use a timed test experience with question navigation and saved progress.'],
        ['Learn from results', 'Review scores and subject performance to plan what to practice next.'],
      ].map(([title, description]) => (
        <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </section>
      ))}
    </div>
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Contact</h2>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a className="font-medium text-blue-700 hover:underline" href="mailto:jashwanthreddy2k3@gmail.com">
          jashwanthreddy2k3@gmail.com
        </a>
        <a
          className="font-medium text-blue-700 hover:underline"
          href="https://www.linkedin.com/in/jashwanth-reddy-666313338/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn profile
        </a>
      </div>
    </section>
  </>
);

const PrivacyPage = () => (
  <>
    <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
      <ShieldCheck className="h-4 w-4" />
      Your information
    </div>
    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Privacy Policy</h1>
    <p className="mt-4 text-sm leading-6 text-slate-500">How MockTestPro uses information when you use the platform.</p>

    <div className="mt-8 space-y-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <section>
        <h2 className="font-semibold text-slate-900">Information we use</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          We use account details such as your name and email address, along with your exam responses, saved test
          progress, scores, and attempt history. This information is needed to provide sign-in, practice tests,
          scoring, and progress reports.
        </p>
      </section>
      <section>
        <h2 className="font-semibold text-slate-900">Cookies and sign-in</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          MockTestPro uses session and security cookies to keep you signed in and protect account actions. If you
          choose Google or Facebook sign-in, that provider processes sign-in information under its own privacy policy.
        </p>
      </section>
      <section>
        <h2 className="font-semibold text-slate-900">Access and choices</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your test history is associated with your account. Platform administrators may access account or attempt
          information to operate and support the service. For questions or requests about your information, use the
          contact details on the{' '}
          <a className="font-medium text-blue-700 hover:underline" href="/?page=about">About Us page</a>.
        </p>
      </section>
      <section>
        <h2 className="font-semibold text-slate-900">Contact</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          For privacy questions, visit the{' '}
          <a className="font-medium text-blue-700 hover:underline" href="/?page=about">About Us page</a>.
        </p>
      </section>
    </div>
  </>
);

export const PublicInfoPage = ({ page }) => (
  <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="/" className="inline-flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-10 w-40 items-center overflow-hidden">
            <img src="/assets/mocktestpro-logo.png" alt="MockTestPro" className="w-full max-w-none translate-y-1" />
          </span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:gap-6 sm:text-sm">
          <a href="/" className="hover:text-blue-700">Home</a>
          <a href="/?page=about" aria-current={page === 'about' ? 'page' : undefined} className={page === 'about' ? 'font-semibold text-blue-700' : 'hover:text-blue-700'}>About Us</a>
          <a href="/?page=privacy" aria-current={page === 'privacy' ? 'page' : undefined} className={page === 'privacy' ? 'font-semibold text-blue-700' : 'hover:text-blue-700'}>Privacy Policy</a>
        </nav>
      </div>
    </header>
    <main className="mx-auto min-h-[calc(100vh-13rem)] max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {page === 'about' ? <AboutPage /> : <PrivacyPage />}
    </main>
  </div>
);
