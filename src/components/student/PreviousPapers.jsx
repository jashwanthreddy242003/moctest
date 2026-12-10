import React, { useMemo, useState } from 'react';
import { Clock, FileText, Play, Search } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { getExamDurationMinutes } from '../../utils/examDuration';

export const PreviousPapers = () => {
  const { previousPapers, exams, questions, subjects, startExam } = useTestPlatform();
  const [search, setSearch] = useState('');
  const [examId, setExamId] = useState('all');

  const papers = useMemo(() => previousPapers.flatMap(paper => {
    const exam = exams.find(item =>
      item.id === paper.examId &&
      item.title?.trim() &&
      Number(item.durationMinutes) > 0
    );
    if (!exam) return [];
    const subject = paper.subject
      ? subjects.find(item => item.examId === exam.id && item.name === paper.subject)
      : null;
    if (paper.subject && !subject) return [];
    const matchingQuestions = questions.filter(question =>
      question.examId === exam.id &&
      question.paperName === paper.paperName &&
      (!subject || question.subjectId === subject.id)
    );
    if (matchingQuestions.length === 0) return [];
    const text = `${paper.paperName} ${exam.title} ${paper.subject || ''}`.toLowerCase();
    if ((examId !== 'all' && paper.examId !== examId) || !text.includes(search.trim().toLowerCase())) return [];
    return [{ ...paper, exam, subject, questionCount: matchingQuestions.length }];
  }), [previousPapers, exams, questions, subjects, search, examId]);

  return (
    <div className="space-y-6 pb-12">
      <section className="bg-white p-6 rounded-2xl border border-slate-200">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Question archive</p>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Previous Papers</h1>
        <p className="text-sm text-slate-500 mt-1">Practice an available paper without mixing it with other questions.</p>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search papers"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
          </div>
          <select
            value={examId}
            onChange={event => setExamId(event.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          >
            <option value="all">All exams</option>
            {exams.filter(exam => questions.some(question => question.examId === exam.id)).map(exam => (
              <option value={exam.id} key={exam.id}>{exam.title}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {papers.map(paper => (
          <article key={paper.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">{paper.exam.title}</p>
                  <h2 className="text-lg font-bold text-slate-900">{paper.paperName}</h2>
                  {paper.subject && <p className="text-xs text-slate-500 mt-0.5">{paper.subject}</p>}
                </div>
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex flex-wrap gap-2 mt-4 text-xs text-slate-600">
                <span className="px-2 py-1 rounded-md bg-slate-100">{paper.year}</span>
                <span className="px-2 py-1 rounded-md bg-slate-100">{paper.questionCount} questions</span>
                <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 flex items-center gap-1">
                  <Clock className="w-3 h-3" />{getExamDurationMinutes(paper.questionCount)} minutes
                </span>
              </div>
            </div>
            <button
              onClick={() => startExam(paper.exam, paper.subject?.id, paper.paperName)}
              className="w-full px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />Start Paper
            </button>
          </article>
        ))}
      </div>
      {papers.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          No available previous papers match the selected filters.
        </div>
      )}
    </div>
  );
};
