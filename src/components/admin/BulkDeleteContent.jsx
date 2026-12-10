import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';

export const BulkDeleteContent = () => {
  const { exams, subjects, questions, bulkDeleteQuestionsBySubject, deleteExam } = useTestPlatform();
  const [deleteMode, setDeleteMode] = useState('subject');
  const [subjectId, setSubjectId] = useState('');
  const [examId, setExamId] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const selectedSubject = subjects.find(subject => subject.id === subjectId);
  const selectedExam = exams.find(exam => exam.id === selectedSubject?.examId);
  const examToDelete = exams.find(exam => exam.id === examId);
  const questionCount = questions.filter(question => question.subjectId === subjectId).length;
  const examQuestionCount = questions.filter(question => question.examId === examId).length;
  const examSubjectCount = subjects.filter(subject => subject.examId === examId).length;

  const handleBulkDelete = async () => {
    if (!selectedSubject || questionCount === 0) return;
    const subjectLabel = `${selectedExam?.title || 'Exam'} — ${selectedSubject.name}`;
    if (!window.confirm(`Delete all ${questionCount} questions for "${subjectLabel}"? This cannot be undone.`)) return;

    setIsDeleting(true);
    setError('');
    setSuccess('');
    try {
      const deletedCount = await bulkDeleteQuestionsBySubject(subjectId);
      setSuccess(`${deletedCount} question${deletedCount === 1 ? '' : 's'} deleted from ${selectedSubject.name}.`);
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete questions for this subject.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!examToDelete) return;
    const examTitle = examToDelete.title;
    if (!window.confirm(
      `Delete "${examTitle}" and all ${examSubjectCount} subjects and ${examQuestionCount} questions? This cannot be undone. Existing student attempt history will remain.`
    )) return;

    setIsDeleting(true);
    setError('');
    setSuccess('');
    try {
      await deleteExam(examId);
      setExamId('');
      setSuccess(`"${examTitle}" and its subjects and questions were deleted.`);
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this exam.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="mb-6 rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Bulk Delete</h2>
          <p className="mt-1 text-xs text-slate-500">Delete a subject’s questions or remove an entire exam and its content.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[34rem] sm:flex-row">
          <select
            value={deleteMode}
            onChange={event => {
              setDeleteMode(event.target.value);
              setError('');
              setSuccess('');
            }}
            className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
          >
            <option value="subject">Questions in a subject</option>
            <option value="exam">Entire exam</option>
          </select>
          {deleteMode === 'subject' ? (
            <>
              <select
                value={subjectId}
                onChange={event => {
                  setSubjectId(event.target.value);
                  setError('');
                  setSuccess('');
                }}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
              >
                <option value="">Select a subject</option>
                {subjects.map(subject => {
                  const exam = exams.find(item => item.id === subject.examId);
                  return (
                    <option key={subject.id} value={subject.id}>
                      {exam?.title || 'Exam'} — {subject.name}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                onClick={handleBulkDelete}
                disabled={!subjectId || questionCount === 0 || isDeleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Trash2 className="h-4 w-4" />
                {isDeleting ? 'Deleting…' : `Delete ${questionCount} Questions`}
              </button>
            </>
          ) : (
            <>
              <select
                value={examId}
                onChange={event => {
                  setExamId(event.target.value);
                  setError('');
                  setSuccess('');
                }}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
              >
                <option value="">Select an exam</option>
                {exams.map(exam => (
                  <option key={exam.id} value={exam.id}>{exam.title}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDeleteExam}
                disabled={!examId || isDeleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Trash2 className="h-4 w-4" />
                {isDeleting ? 'Deleting…' : 'Delete Exam & Content'}
              </button>
            </>
          )}
        </div>
      </div>
      {deleteMode === 'subject' && selectedSubject && (
        <p className="mt-3 text-xs text-slate-500">
          {questionCount} question{questionCount === 1 ? '' : 's'} currently assigned to {selectedSubject.name}.
        </p>
      )}
      {deleteMode === 'exam' && examToDelete && (
        <p className="mt-3 text-xs text-slate-500">
          This exam contains {examSubjectCount} subject{examSubjectCount === 1 ? '' : 's'} and {examQuestionCount} question{examQuestionCount === 1 ? '' : 's'}.
        </p>
      )}
      {error && <p className="mt-3 text-xs font-semibold text-rose-700" role="alert">{error}</p>}
      {success && <p className="mt-3 text-xs font-semibold text-emerald-700" role="status">{success}</p>}
    </section>
  );
};
