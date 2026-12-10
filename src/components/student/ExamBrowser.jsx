import React, { useMemo, useState } from 'react';
import {
  Search, BookOpen, Layers, CheckCircle, Play, ArrowRight, Sparkles,
  Info, Landmark, GraduationCap, FileText
} from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { ExamLogo, ExamWatermark, getExamTheme } from '../common/ExamLogos';
import { getExamDurationMinutes } from '../../utils/examDuration';

export const ExamBrowser = () => {
  const { exams, subjects, questions, previousPapers, startExam, categories } = useTestPlatform();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExamForModal, setSelectedExamForModal] = useState(null);

  const availableExams = useMemo(() => exams.filter(exam =>
    Boolean(exam.id && exam.title?.trim() && exam.categoryId?.trim() && exam.categoryName?.trim() && Number(exam.durationMinutes) > 0)
  ), [exams]);
  const questionsByExam = useMemo(() => {
    const index = new Map();
    questions.forEach(question => {
      const examQuestions = index.get(question.examId) || [];
      examQuestions.push(question);
      index.set(question.examId, examQuestions);
    });
    return index;
  }, [questions]);
  const subjectQuestionCounts = useMemo(() => {
    const counts = new Map();
    questions.forEach(question => {
      const key = JSON.stringify([question.examId, question.subjectId]);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }, [questions]);
  const availablePapersByExam = useMemo(() => {
    const index = new Map();
    previousPapers.forEach(paper => {
      if (!paper.examId || !paper.paperName) return;
      const examQuestions = questionsByExam.get(paper.examId) || [];
      const subject = paper.subject
        ? subjects.find(item => item.examId === paper.examId && item.name === paper.subject)
        : null;
      if (!examQuestions.some(question =>
        question.paperName === paper.paperName &&
        (!paper.subject || (subject && question.subjectId === subject.id))
      )) return;
      const papers = index.get(paper.examId) || [];
      papers.push(paper);
      index.set(paper.examId, papers);
    });
    return index;
  }, [previousPapers, questionsByExam, subjects]);
  const additionalCategories = useMemo(() => Array.from(new Map(
    availableExams
      .filter(exam => !categories.some(category => category.id === exam.categoryId))
      .map(exam => [exam.categoryId, { id: exam.categoryId, name: exam.categoryName }])
  ).values()), [availableExams, categories]);

  const relevantExams = selectedCategory === 'all'
    ? availableExams
    : availableExams.filter(exam => exam.categoryId === selectedCategory);
  const availableSubcategories = Array.from(new Set(relevantExams
    .map(exam => exam.subcategoryName)
    .filter(subcategory => typeof subcategory === 'string' && subcategory.length > 0)));
  const filteredExams = availableExams.filter(exam => {
    const matchesCategory = selectedCategory === 'all' || exam.categoryId === selectedCategory;
    const matchesSubcategory = selectedSubcategory === 'all' || exam.subcategoryName === selectedSubcategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query ||
      exam.title.toLowerCase().includes(query) ||
      (exam.description || '').toLowerCase().includes(query) ||
      (exam.subcategoryName || '').toLowerCase().includes(query);
    return matchesCategory && matchesSubcategory && matchesSearch;
  });
  const govtCount = availableExams.filter(exam => exam.categoryId === 'cat-govt').length;
  const competitiveCount = availableExams.filter(exam => exam.categoryId === 'cat-competitive').length;

  const getExamQuestions = examId => questionsByExam.get(examId) || [];
  const getAvailablePapers = examId => availablePapersByExam.get(examId) || [];
  const getPaperQuestions = (examId, paper) => {
    const subject = paper.subject
      ? subjects.find(item => item.examId === examId && item.name === paper.subject)
      : null;
    return getExamQuestions(examId).filter(question =>
      question.paperName === paper.paperName &&
      (!subject || question.subjectId === subject.id)
    );
  };

  return (
    <div className="space-y-6 pb-12">
      <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
        <div className="max-w-3xl">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md mb-3 inline-block">
            Online Examination Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Government &amp; Competitive Mock Tests
          </h1>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            Browse available examinations, review subjects and test details, then start a full mock test or an available previous-year paper.
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-2.5">
          <button
            id="cat-tab-all"
            onClick={() => { setSelectedCategory('all'); setSelectedSubcategory('all'); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${selectedCategory === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <span>All Exams</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'all' ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-600'}`}>
              {availableExams.length}
            </span>
          </button>
          <button
            id="cat-tab-govt"
            onClick={() => { setSelectedCategory('cat-govt'); setSelectedSubcategory('all'); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${selectedCategory === 'cat-govt' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 text-blue-800 hover:bg-blue-100'}`}
          >
            <Landmark className="w-4 h-4" />
            <span>Government Exams</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'cat-govt' ? 'bg-blue-700 text-white' : 'bg-blue-100 text-blue-700'}`}>
              {govtCount}
            </span>
          </button>
          <button
            id="cat-tab-competitive"
            onClick={() => { setSelectedCategory('cat-competitive'); setSelectedSubcategory('all'); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${selectedCategory === 'cat-competitive' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Competitive Exams</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'cat-competitive' ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
              {competitiveCount}
            </span>
          </button>
            {additionalCategories.map(category => {
              const count = availableExams.filter(exam => exam.categoryId === category.id).length;
              return (
                <button
                  key={category.id}
                  id={`cat-tab-${category.id}`}
                  onClick={() => { setSelectedCategory(category.id); setSelectedSubcategory('all'); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${selectedCategory === category.id ? 'bg-slate-700 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  <span>{category.name}</span>
                  <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${selectedCategory === category.id ? 'bg-slate-600 text-slate-100' : 'bg-slate-200 text-slate-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
        </div>

        <div className="mt-5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="exam-search-input"
              type="search"
              placeholder="Search exams by name (e.g. UPSC, SBI PO, NEET, SSC CGL)..."
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
            />
          </div>
          {availableSubcategories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1">
              <span className="text-xs font-semibold text-slate-400 uppercase mr-1 whitespace-nowrap">Filter by Group:</span>
              <button
                id="subcat-filter-all"
                onClick={() => setSelectedSubcategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${selectedSubcategory === 'all' ? 'bg-slate-800 text-white font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                All Groups
              </button>
              {availableSubcategories.map(subcategory => {
                const count = relevantExams.filter(exam => exam.subcategoryName === subcategory).length;
                return (
                  <button
                    key={subcategory}
                    id={`subcat-filter-${subcategory.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => setSelectedSubcategory(subcategory)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${selectedSubcategory === subcategory ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    <span>{subcategory}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${selectedSubcategory === subcategory ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredExams.map(exam => {
          const examQuestions = getExamQuestions(exam.id);
          const examSubjects = subjects.filter(subject => subject.examId === exam.id);
          const availablePapers = getAvailablePapers(exam.id);
          const theme = getExamTheme(exam.id, exam.subcategoryName);
          const noNegativeMarking = Number(exam.negativeMarkingRatio) === 0;
          return (
            <article
              id={`exam-card-${exam.id}`}
              key={exam.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group relative"
            >
              <ExamWatermark
                examId={exam.id}
                subcategoryName={exam.subcategoryName}
                opacity="opacity-[0.09] group-hover:opacity-[0.15] transition-opacity duration-300"
                size="md"
              />
              <div className="p-6 relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${exam.categoryId === 'cat-govt' ? 'text-blue-700 bg-blue-50 border border-blue-100' : 'text-emerald-700 bg-emerald-50 border border-emerald-100'}`}>
                      {exam.categoryName}
                    </span>
                    {exam.subcategoryName && (
                      <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {exam.subcategoryName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${exam.difficulty === 'Challenging' ? 'bg-rose-50 text-rose-700 border border-rose-200' : exam.difficulty === 'Moderate' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                      {exam.difficulty}
                    </span>
                    {exam.badge && (
                      <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />{exam.badge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5 mb-2">
                  <div className="p-1 rounded-xl bg-slate-50 border border-slate-200/80 shrink-0 group-hover:scale-105 transition-transform">
                    <ExamLogo examId={exam.id} subcategoryName={exam.subcategoryName} size="sm" className="w-10 h-10" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none mb-1">{theme.authorityName}</div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">{exam.title}</h2>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mb-5 leading-relaxed">{exam.description}</p>

                <div className="grid grid-cols-4 gap-2 py-3 px-3.5 bg-slate-50 rounded-xl text-center text-xs mb-5">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">Questions</div>
                    <div className="font-bold text-slate-900 mt-0.5">{examQuestions.length} Qs</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">Duration</div>
                    <div className="font-bold text-slate-900 mt-0.5">{exam.durationMinutes} mins</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">Max Marks</div>
                    <div className="font-bold text-slate-900 mt-0.5">{exam.totalMarks} pts</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">Negative</div>
                    <div className={`font-bold mt-0.5 ${noNegativeMarking ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {noNegativeMarking ? 'No penalty' : `-${(exam.negativeMarkingRatio * exam.marksPerQuestion).toFixed(2)}`}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Available Subjects ({examSubjects.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {examSubjects.map(subject => {
                      const count = subjectQuestionCounts.get(JSON.stringify([exam.id, subject.id])) || 0;
                      return (
                        <span key={subject.id} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                          <span>{subject.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium">({count})</span>
                        </span>
                      );
                    })}
                  </div>
                  {availablePapers.length > 0 && (
                    <div className="text-[11px] text-blue-700 flex items-center gap-1 pt-1">
                      <FileText className="w-3.5 h-3.5" />
                      {availablePapers.length} previous-year {availablePapers.length === 1 ? 'paper' : 'papers'} available
                    </div>
                  )}
                  {examQuestions.length === 0 && (
                    <p className="text-[11px] text-amber-700 pt-1">
                      Questions are being added. This exam will be available to start after upload.
                    </p>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/90 backdrop-blur-xs border-t border-slate-100 flex items-center justify-between gap-3 relative z-10">
                <button
                  id={`view-syllabus-btn-${exam.id}`}
                  onClick={() => setSelectedExamForModal(exam)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
                >
                  <Info className="w-4 h-4 text-slate-400" />
                  <span>Exam Details</span>
                </button>
                <button
                  id={`start-full-test-btn-${exam.id}`}
                  onClick={() => startExam(exam)}
                  disabled={examQuestions.length === 0}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 hover:translate-x-0.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{examQuestions.length === 0 ? 'Coming Soon' : 'Start Examination'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredExams.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No available examinations match your search</h3>
          <p className="text-xs text-slate-500 mt-1">Try clearing the filters or searching for a different exam.</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedSubcategory('all'); }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      )}

      {selectedExamForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200 relative overflow-hidden max-h-[90vh] overflow-y-auto">
            <ExamWatermark examId={selectedExamForModal.id} subcategoryName={selectedExamForModal.subcategoryName} />
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-xl shadow-xs">
                  <ExamLogo examId={selectedExamForModal.id} subcategoryName={selectedExamForModal.subcategoryName} size="md" className="w-12 h-12" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">{selectedExamForModal.categoryName}</span>
                    <span className="text-[10px] font-semibold text-slate-500">{selectedExamForModal.subcategoryName}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-1 leading-snug">{selectedExamForModal.title}</h2>
                  <div className="text-[11px] text-amber-800 font-bold uppercase tracking-wider">
                    {getExamTheme(selectedExamForModal.id, selectedExamForModal.subcategoryName).authorityName}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedExamForModal(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg" aria-label="Close exam details">✕</button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedExamForModal.description}</p>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Choose Practice Mode</div>
              <button
                onClick={() => { startExam(selectedExamForModal); setSelectedExamForModal(null); }}
                className="w-full p-3.5 rounded-xl border-2 border-blue-600 bg-blue-50/50 hover:bg-blue-50 text-left flex items-center justify-between transition-colors"
              >
                <span>
                  <span className="block text-sm font-bold text-slate-900"><CheckCircle className="w-4 h-4 text-blue-600 inline mr-2" />Complete Examination</span>
                  <span className="block text-xs text-slate-500 mt-0.5">
                    {getExamQuestions(selectedExamForModal.id).length} questions · {getExamDurationMinutes(getExamQuestions(selectedExamForModal.id).length)} minute timer
                  </span>
                </span>
                <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold">Launch</span>
              </button>

              <div className="pt-2 text-xs font-semibold text-slate-500 uppercase">Practice a Subject</div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {subjects.filter(subject =>
                  subject.examId === selectedExamForModal.id &&
                  questions.some(question => question.examId === selectedExamForModal.id && question.subjectId === subject.id)
                ).map(subject => {
                  const count = questions.filter(question => question.examId === selectedExamForModal.id && question.subjectId === subject.id).length;
                  return (
                    <button
                      key={subject.id}
                      onClick={() => { startExam(selectedExamForModal, subject.id); setSelectedExamForModal(null); }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-left flex items-center justify-between transition-colors"
                    >
                      <span>
                        <span className="block text-xs font-bold text-slate-800">{subject.name}</span>
                        <span className="block text-[11px] text-slate-500">{count} available questions</span>
                      </span>
                      <span className="text-xs font-medium text-blue-600 flex items-center gap-1">Practice <ArrowRight className="w-3 h-3" /></span>
                    </button>
                  );
                })}
              </div>

              {getAvailablePapers(selectedExamForModal.id).length > 0 && (
                <>
                  <div className="pt-2 text-xs font-semibold text-slate-500 uppercase">Previous-Year Papers</div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {getAvailablePapers(selectedExamForModal.id).map(paper => {
                      const paperQuestions = getPaperQuestions(selectedExamForModal.id, paper);
                      const paperSubject = paper.subject
                        ? subjects.find(subject => subject.examId === selectedExamForModal.id && subject.name === paper.subject)
                        : null;
                      return (
                        <button
                          key={paper.id}
                          onClick={() => {
                            startExam(selectedExamForModal, paperSubject?.id, paper.paperName);
                            setSelectedExamForModal(null);
                          }}
                          className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-left flex items-center justify-between transition-colors"
                        >
                          <span>
                            <span className="block text-xs font-bold text-slate-800">{paper.paperName}</span>
                            <span className="block text-[11px] text-slate-500">{paper.year}{paper.subject ? ` · ${paper.subject}` : ''} · {paperQuestions.length} questions</span>
                          </span>
                          <span className="text-xs font-medium text-blue-600 flex items-center gap-1">Start <ArrowRight className="w-3 h-3" /></span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button onClick={() => setSelectedExamForModal(null)} className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
