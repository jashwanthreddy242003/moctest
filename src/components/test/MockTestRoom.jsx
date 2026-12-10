import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Clock, ChevronLeft, ChevronRight, RotateCcw, CheckCircle2, Flag, X, Menu } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { ExamLogo, ExamWatermark, getExamTheme } from '../common/ExamLogos';
import { getExamDurationMinutes } from '../../utils/examDuration';
export const MockTestRoom = () => {
  const { selectedExamForTest, setActiveTab } = useTestPlatform();
  if (!selectedExamForTest) {
    return _jsxs("div", {
      className: "p-8 text-center bg-white rounded-2xl border border-slate-200",
      children: [_jsx("h2", {
        className: "text-lg font-bold text-slate-800",
        children: "No active mock test selected"
      }), _jsx("button", {
        onClick: () => setActiveTab('browse-exams'),
        className: "mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg",
        children: "Select an Exam"
      })]
    });
  }
  return _jsx(MockTestRoomContent, {});
};

const MockTestRoomContent = () => {
  const {
    currentUser,
    selectedExamForTest,
    selectedSubjectFilterForTest,
    selectedPaperNameForTest,
    questions: allQuestions,
    subjects,
    recordAttempt,
    loadAttemptDraft,
    createAttemptDraft,
    saveAttemptDraft,
    setActiveTab
  } = useTestPlatform();
  // Filter questions for this exam (and optionally filtered subject)
  const testQuestions = useMemo(() => {
    let list = allQuestions.filter(q => q.examId === selectedExamForTest.id);
    if (selectedSubjectFilterForTest) {
      list = list.filter(q => q.subjectId === selectedSubjectFilterForTest);
    }
    if (selectedPaperNameForTest) {
      list = list.filter(q => q.paperName === selectedPaperNameForTest);
    }
    return list;
  }, [allQuestions, selectedExamForTest, selectedSubjectFilterForTest, selectedPaperNameForTest]);
  // Current active question index
  const [currentIndex, setCurrentIndex] = useState(0);
  // Filter section/subject in the test
  const [activeSubjectTab, setActiveSubjectTab] = useState('all');
  // Question States map: questionId -> ActiveQuestionState
  const [questionStates, setQuestionStates] = useState(() => {
    const map = {};
    testQuestions.forEach((q, idx) => {
      map[q.id] = {
        selectedOption: null,
        isMarkedForReview: false,
        isVisited: idx === 0,
        // First question is visited on load
        timeSpentSeconds: 0
      };
    });
    return map;
  });
  const totalDurationSeconds = getExamDurationMinutes(testQuestions.length) * 60;
  const [timeRemaining, setTimeRemaining] = useState(totalDurationSeconds);
  const timerDeadlineRef = useRef(performance.now() + totalDurationSeconds * 1000);
  const resetTimerDeadline = seconds => {
    const remaining = Math.min(totalDurationSeconds, Math.max(0, Number(seconds) || 0));
    timerDeadlineRef.current = performance.now() + remaining * 1000;
    setTimeRemaining(remaining);
  };
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const submissionInProgress = useRef(false);
  const submitTestRef = useRef(null);
  const [isPaletteOpenMobile, setIsPaletteOpenMobile] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const draftIdRef = useRef(null);
  const [isDraftLoading, setIsDraftLoading] = useState(true);
  const [draftSyncError, setDraftSyncError] = useState('');
  const draftStorageKey = `mocktest_draft_${currentUser?.id}_${selectedExamForTest.id}_${selectedSubjectFilterForTest || 'all'}_${selectedPaperNameForTest || 'full'}_${totalDurationSeconds}`;
  const draftDataRef = useRef(null);
  const draftSaveInProgress = useRef(false);
  const lastDraftSaveAt = useRef(0);
  useEffect(() => {
    if (!currentUser || testQuestions.length === 0) {
      setIsDraftLoading(false);
      return undefined;
    }
    let cancelled = false;
    const questionIds = testQuestions.map(question => String(question.id));
    const applyDraft = (draft, localDraft) => {
      if (JSON.stringify(draft.questionIds) !== JSON.stringify(questionIds)) {
        throw new Error('The saved question set has changed. Return to exam selection and start again.');
      }
      draftIdRef.current = draft.id;
      setDraftId(draft.id);
      const localIsNewer = localDraft &&
        JSON.stringify(localDraft.questionIds) === JSON.stringify(questionIds) &&
        Number(localDraft.savedAt || 0) > Number(draft.updatedAtMs || 0);
      if (localIsNewer) {
        const elapsed = Math.floor((Date.now() - Number(localDraft.savedAt)) / 1000);
        const localRemaining = Math.max(0, Number(localDraft.timeRemaining) - elapsed);
        setQuestionStates(localDraft.questionStates || {});
        setCurrentIndex(Math.min(Math.max(0, Number(localDraft.currentIndex) || 0), questionIds.length - 1));
        resetTimerDeadline(Math.min(Number(draft.timeRemaining) || 0, localRemaining));
      } else {
        setQuestionStates(draft.questionStates || {});
        setCurrentIndex(Math.min(Math.max(0, Number(draft.currentIndex) || 0), questionIds.length - 1));
        resetTimerDeadline(draft.timeRemaining);
      }
    };
    const restoreDraft = async () => {
      let localDraft = null;
      try {
        const saved = localStorage.getItem(draftStorageKey);
        localDraft = saved ? JSON.parse(saved) : null;
        if (localDraft && JSON.stringify(localDraft.questionIds) === JSON.stringify(questionIds)) {
          setQuestionStates(localDraft.questionStates || {});
          setCurrentIndex(Math.min(Math.max(0, Number(localDraft.currentIndex) || 0), questionIds.length - 1));
          const elapsed = Math.floor((Date.now() - Number(localDraft.savedAt || Date.now())) / 1000);
          resetTimerDeadline(Number(localDraft.timeRemaining) - elapsed);
          if (localDraft.draftId) {
            draftIdRef.current = localDraft.draftId;
            setDraftId(localDraft.draftId);
          }
        }
      } catch {
        localDraft = null;
      }
      try {
        let draft = await loadAttemptDraft({
          examId: selectedExamForTest.id,
          subjectId: selectedSubjectFilterForTest,
          paperName: selectedPaperNameForTest
        });
        if (!draft) {
          draft = await createAttemptDraft({
            examId: selectedExamForTest.id,
            subjectId: selectedSubjectFilterForTest,
            paperName: selectedPaperNameForTest
          });
        }
        if (cancelled) return;
        applyDraft(draft, localDraft);
        setDraftSyncError('');
      } catch (error) {
        if (cancelled) return;
        setDraftSyncError(error.message || 'Test progress is currently saved on this device only.');
      } finally {
        if (!cancelled) setIsDraftLoading(false);
      }
    };
    restoreDraft();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, testQuestions, selectedExamForTest.id, selectedSubjectFilterForTest, selectedPaperNameForTest, draftStorageKey, loadAttemptDraft, createAttemptDraft]);

  const persistDraft = useCallback(async () => {
    if (isDraftLoading || !draftDataRef.current || draftSaveInProgress.current || isSubmitting) return;
    if (Date.now() - lastDraftSaveAt.current < 2000) return;
    draftSaveInProgress.current = true;
    try {
      let activeDraftId = draftIdRef.current;
      if (!activeDraftId) {
        const created = await createAttemptDraft({
          examId: selectedExamForTest.id,
          subjectId: selectedSubjectFilterForTest,
          paperName: selectedPaperNameForTest
        });
        activeDraftId = created.id;
        draftIdRef.current = activeDraftId;
        setDraftId(activeDraftId);
      }
      await saveAttemptDraft(activeDraftId, draftDataRef.current);
      lastDraftSaveAt.current = Date.now();
      setDraftSyncError('');
    } catch (error) {
      if (error.message.includes('(HTTP 404)') || error.message.includes('(HTTP 410)')) {
        draftIdRef.current = null;
        setDraftId(null);
      }
      setDraftSyncError(error.message || 'Progress could not be synced. It remains saved on this device.');
    } finally {
      draftSaveInProgress.current = false;
    }
  }, [isDraftLoading, isSubmitting, createAttemptDraft, saveAttemptDraft, selectedExamForTest.id, selectedSubjectFilterForTest, selectedPaperNameForTest]);

  useEffect(() => {
    draftDataRef.current = { questionStates, currentIndex, timeRemaining };
    if (!testQuestions.length || isDraftLoading) return;
    const localDraft = {
      attemptId: draftIdRef.current,
      questionIds: testQuestions.map(question => String(question.id)),
      questionStates,
      currentIndex,
      timeRemaining,
      savedAt: Date.now()
    };
    try {
      localStorage.setItem(draftStorageKey, JSON.stringify(localDraft));
    } catch {
      setDraftSyncError('This browser could not store a recovery copy of your progress.');
    }
  }, [questionStates, currentIndex, timeRemaining, testQuestions, draftStorageKey, isDraftLoading]);

  useEffect(() => {
    if (isDraftLoading || !testQuestions.length) return undefined;
    const saveTimer = setTimeout(() => persistDraft(), 700);
    const saveInterval = setInterval(() => persistDraft(), 5000);
    return () => {
      clearTimeout(saveTimer);
      clearInterval(saveInterval);
    };
  }, [isDraftLoading, questionStates, currentIndex, persistDraft, testQuestions.length]);
  // Time tracker for current question
  const currentQuestionId = testQuestions[currentIndex]?.id;
  const currentQuestion = testQuestions[currentIndex];
  useEffect(() => {
    if (currentQuestion?.subjectId) setActiveSubjectTab(currentQuestion.subjectId);
  }, [currentQuestion?.subjectId]);
  useEffect(() => {
    if (!currentQuestionId) return;
    setQuestionStates(prev => ({
      ...prev,
      [currentQuestionId]: {
        ...prev[currentQuestionId],
        isVisited: true
      }
    }));
  }, [currentQuestionId]);
  // Timer interval
  useEffect(() => {
    if (isDraftLoading || testQuestions.length === 0) return undefined;
    let lastQuestionTickAt = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const remaining = Math.max(0, Math.ceil((timerDeadlineRef.current - now) / 1000));
      if (remaining === 0) {
        clearInterval(timer);
        setTimeRemaining(0);
        setIsSubmitModalOpen(true);
        submitTestRef.current?.();
        return;
      }
      setTimeRemaining(remaining);
      // Increment time for current question
      const secondsSpent = Math.floor((now - lastQuestionTickAt) / 1000);
      if (currentQuestionId && secondsSpent > 0) {
        lastQuestionTickAt += secondsSpent * 1000;
        setQuestionStates(prev => {
          const current = prev[currentQuestionId];
          if (!current) return prev;
          return {
            ...prev,
            [currentQuestionId]: {
              ...current,
              timeSpentSeconds: current.timeSpentSeconds + secondsSpent
            }
          };
        });
      }
    }, 250);
    return () => clearInterval(timer);
  }, [currentQuestionId, isDraftLoading, testQuestions.length]);
  // Helper to get status of a question
  const getQuestionStatus = qId => {
    const state = questionStates[qId];
    if (!state || !state.isVisited) return 'NOT_VISITED';
    if (state.selectedOption != null && state.isMarkedForReview) return 'ANSWERED_AND_MARKED';
    if (state.isMarkedForReview) return 'MARKED_FOR_REVIEW';
    if (state.selectedOption != null) return 'ANSWERED';
    return 'NOT_ANSWERED';
  };
  // Status counts for palette legend
  const statusCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let markedForReview = 0;
    let answeredAndMarked = 0;
    testQuestions.forEach(q => {
      const status = getQuestionStatus(q.id);
      if (status === 'ANSWERED') answered++;else if (status === 'NOT_ANSWERED') notAnswered++;else if (status === 'NOT_VISITED') notVisited++;else if (status === 'MARKED_FOR_REVIEW') markedForReview++;else if (status === 'ANSWERED_AND_MARKED') answeredAndMarked++;
    });
    return {
      answered,
      notAnswered,
      notVisited,
      markedForReview,
      answeredAndMarked
    };
  }, [questionStates, testQuestions]);
  // Handlers for question options
  const handleSelectOption = optionIndex => {
    if (!currentQuestionId) return;
    setQuestionStates(prev => ({
      ...prev,
      [currentQuestionId]: {
        ...prev[currentQuestionId],
        selectedOption: optionIndex
      }
    }));
  };
  const handleClearResponse = () => {
    if (!currentQuestionId) return;
    setQuestionStates(prev => ({
      ...prev,
      [currentQuestionId]: {
        ...prev[currentQuestionId],
        selectedOption: null
      }
    }));
  };
  const handleToggleMarkReview = () => {
    if (!currentQuestionId) return;
    setQuestionStates(prev => ({
      ...prev,
      [currentQuestionId]: {
        ...prev[currentQuestionId],
        isMarkedForReview: !prev[currentQuestionId].isMarkedForReview
      }
    }));
  };
  const handleSaveAndNext = () => {
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };
  const handleMarkReviewAndNext = () => {
    if (!currentQuestionId) return;
    setQuestionStates(prev => ({
      ...prev,
      [currentQuestionId]: {
        ...prev[currentQuestionId],
        isMarkedForReview: true
      }
    }));
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };
  const handleJumpToQuestion = index => {
    setCurrentIndex(index);
    setIsPaletteOpenMobile(false);
  };
  // Submission calculation
  const handleSubmitTest = async () => {
    if (submissionInProgress.current || testQuestions.length === 0) return;
    submissionInProgress.current = true;
    setIsSubmitting(true);
    setSubmissionError('');
    const responses = testQuestions.map(question => {
      const state = questionStates[question.id] || {};
      return {
        questionId: String(question.id),
        selectedOption: state.selectedOption ?? null,
        timeSpentSeconds: state.timeSpentSeconds || 0,
        isMarkedForReview: Boolean(state.isMarkedForReview)
      };
    });
    try {
      await recordAttempt({
        examId: selectedExamForTest.id,
        subjectId: selectedSubjectFilterForTest || null,
        paperName: selectedPaperNameForTest || null,
        draftId: draftIdRef.current,
        timeTakenSeconds: totalDurationSeconds - timeRemaining,
        responses
      });
      localStorage.removeItem(draftStorageKey);
    } catch (error) {
      setSubmissionError(error.message || 'The test could not be submitted. Please try again.');
      setIsSubmitting(false);
      submissionInProgress.current = false;
    }
  };
  submitTestRef.current = handleSubmitTest;
  // Timer formatting: HH:MM:SS
  const formatTime = secs => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor(secs % 3600 / 60);
    const seconds = secs % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };
  const isTimeLow = timeRemaining < 300; // < 5 mins
  // Filter subject tabs available in this test
  const testSubjectIds = Array.from(new Set(testQuestions.map(q => q.subjectId)));
  const testSubjects = subjects.filter(s => testSubjectIds.includes(s.id));
  // Current question's state
  const currentState = currentQuestionId ? questionStates[currentQuestionId] : null;
  const currentSubject = subjects.find(s => s.id === currentQuestion?.subjectId);
  const examTheme = getExamTheme(selectedExamForTest.id, selectedExamForTest.subcategoryName);
  if (isDraftLoading) {
    return _jsx("div", {
      className: "min-h-[60vh] flex items-center justify-center text-sm text-slate-500",
      children: "Restoring your saved test progress..."
    });
  }
  if (!testQuestions.length) {
    return _jsxs("div", {
      className: "m-6 p-8 text-center bg-white rounded-2xl border border-slate-200",
      children: [
        _jsx("h2", { className: "text-lg font-bold text-slate-800", children: "No questions are available for this test" }),
        _jsx("p", { className: "mt-2 text-sm text-slate-500", children: "Choose an examination or paper that has available questions." }),
        _jsx("button", {
          onClick: () => setActiveTab('browse-exams'),
          className: "mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg",
          children: "Browse Available Exams"
        })
      ]
    });
  }
  return _jsxs("div", {
    id: "mock-test-room-container",
    className: "w-full h-dvh min-h-0 overflow-hidden bg-slate-100 flex flex-col",
    children: [_jsxs("div", {
      className: "sticky top-0 z-30 shrink-0 min-h-[72px] bg-slate-900 text-white px-3 sm:px-6 py-3 border-b border-slate-800 flex items-center justify-between gap-3 shadow-md relative overflow-hidden",
      children: [_jsx("div", {
        className: "absolute -top-10 -left-10 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none",
        style: {
          backgroundColor: examTheme.primaryColor
        }
      }), _jsxs("div", {
        className: "flex items-center gap-2 sm:gap-3 relative z-10 min-w-0 flex-1",
        children: [_jsx("div", {
          className: "p-1 rounded-xl bg-white/10 border border-white/20 shadow-xs flex items-center justify-center shrink-0",
          children: _jsx(ExamLogo, {
            examId: selectedExamForTest.id,
            subcategoryName: selectedExamForTest.subcategoryName,
            size: "md",
            className: "w-10 h-10 sm:w-11 sm:h-11"
          })
        }), _jsxs("div", {
          className: "min-w-0",
          children: [_jsxs("div", {
            className: "flex items-center gap-2 flex-wrap",
            children: [_jsx("span", {
              className: "text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-300",
              children: examTheme.authorityName
            }), _jsx("span", {
              className: "hidden sm:inline text-slate-500",
              children: "\u2022"
            }), _jsx("span", {
              className: "text-[10px] sm:text-[11px] text-slate-300 font-medium hidden sm:inline",
              children: examTheme.regionalSubtitle
            })]
          }), _jsxs("h1", {
            className: "min-w-0 text-sm sm:text-base font-bold text-white flex items-center gap-2",
            children: [_jsx("span", {
              className: "truncate",
              children: selectedExamForTest.title
            }), _jsx("span", {
              className: "hidden sm:inline-block shrink-0 text-[10px] font-semibold text-blue-200 bg-white/10 px-2 py-0.5 rounded-full border border-white/15",
              children: "LIVE EXAM"
            })]
          })]
        })]
      }), _jsxs("div", {
      className: "flex shrink-0 items-center gap-1.5 sm:gap-4 relative z-10",
        children: [_jsxs("div", {
          role: "timer",
          "aria-label": `Time remaining ${formatTime(timeRemaining)} of ${formatTime(totalDurationSeconds)} total`,
          className: `flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl font-mono font-bold text-xs sm:text-base shadow-inner transition-colors ${isTimeLow ? 'bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse' : 'bg-slate-800 text-amber-300 border border-slate-700'}`,
          children: [_jsx(Clock, {
            className: `w-4 h-4 ${isTimeLow ? 'text-red-400' : 'text-amber-400'}`
          }), _jsxs("span", {
            className: "flex flex-col items-center leading-tight",
            children: [_jsx("span", {
              children: formatTime(timeRemaining)
            }), _jsxs("span", {
              className: "font-sans text-[8px] sm:text-[9px] font-semibold opacity-80",
              children: ["remaining \u00b7 ", getExamDurationMinutes(testQuestions.length), " min total"]
            })]
          })]
        }), _jsxs("button", {
          id: "test-submit-button",
          "aria-label": "Submit test",
          onClick: () => setIsSubmitModalOpen(true),
          className: "px-2.5 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-1.5",
          children: [_jsx(CheckCircle2, {
            className: "w-4 h-4"
          }), _jsx("span", {
            className: "hidden sm:inline",
            children: "Submit Test"
          })]
        }), _jsx("button", {
          onClick: () => setIsPaletteOpenMobile(!isPaletteOpenMobile),
          className: "lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white",
          "aria-label": "Open question palette",
          "aria-expanded": isPaletteOpenMobile,
          "aria-controls": "test-question-palette",
          children: _jsx(Menu, {
            className: "w-5 h-5"
          })
        })]
      })]
    }), draftSyncError && _jsx("div", {
      role: "status",
      className: "shrink-0 px-4 sm:px-6 py-2 text-xs text-amber-900 bg-amber-50 border-b border-amber-200",
      children: `${draftSyncError} Keep this tab open until the connection is restored.`
    }), _jsxs("div", {
      className: "shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 py-2 flex items-center justify-between overflow-x-auto scrollbar-none",
      children: [_jsxs("div", {
        className: "flex items-center gap-2",
        children: [_jsx("span", {
          className: "text-xs font-semibold text-slate-400 uppercase mr-1",
          children: "Sections:"
        }), _jsxs("button", {
          onClick: () => setActiveSubjectTab('all'),
          className: `px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${activeSubjectTab === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`,
          children: ["All Questions (", testQuestions.length, ")"]
        }), testSubjects.map(sub => {
          const count = testQuestions.filter(q => q.subjectId === sub.id).length;
          const isSelected = activeSubjectTab === sub.id;
          return _jsxs("button", {
            onClick: () => {
              setActiveSubjectTab(sub.id);
              // jump to first question of that subject
              const firstIdx = testQuestions.findIndex(q => q.subjectId === sub.id);
              if (firstIdx !== -1) setCurrentIndex(firstIdx);
            },
            className: `px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`,
            children: [sub.name, " (", count, ")"]
          }, sub.id);
        })]
      }), _jsxs("div", {
        className: "hidden sm:flex items-center gap-3 text-xs text-slate-500",
        children: [_jsxs("span", {
          children: ["Marks: ", _jsxs("strong", {
            className: "text-emerald-600",
            children: ["+", currentQuestion?.marks || 2]
          })]
        }), _jsxs("span", {
          children: ["Negative: ", _jsxs("strong", {
            className: "text-rose-600",
            children: ["-", currentQuestion?.negativeMarks || 0.66]
          })]
        })]
      })]
    }), _jsxs("div", {
      className: "flex-1 min-h-0 max-w-7xl w-full min-w-0 mx-auto p-3 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-6 items-stretch",
      children: [_jsxs("div", {
        className: "lg:col-span-8 min-w-0 min-h-0 h-full bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col relative overflow-hidden",
        children: [_jsx(ExamWatermark, {
          examId: selectedExamForTest.id,
          subcategoryName: selectedExamForTest.subcategoryName
        }), _jsxs("div", {
          className: "px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 relative z-10",
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsx(ExamLogo, {
              examId: selectedExamForTest.id,
              subcategoryName: selectedExamForTest.subcategoryName,
              size: "xs"
            }), _jsx("span", {
              className: "font-bold text-slate-800",
              children: examTheme.authorityName
            }), _jsxs("span", {
              className: "text-slate-400 hidden sm:inline",
              children: ["\u2022 Question Paper · CBT-", selectedExamForTest.id.toUpperCase().slice(0, 10)]
            })]
          }), _jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsxs("span", {
              className: "text-emerald-700 bg-emerald-50 font-bold px-2 py-0.5 rounded text-[11px] border border-emerald-200",
              children: ["+", currentQuestion?.marks || 2, " Marks"]
            }), _jsx("span", {
              className: `font-bold px-2 py-0.5 rounded text-[11px] border ${(currentQuestion?.negativeMarks || 0) === 0 ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-rose-700 bg-rose-50 border-rose-200'}`,
              children: (currentQuestion?.negativeMarks || 0) === 0 ? 'No Negative' : `-${currentQuestion?.negativeMarks || 0.66} Penalty`
            })]
          })]
        }), _jsxs("div", {
          className: "p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 relative z-10",
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsxs("span", {
              className: "text-xs font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg",
              children: ["Question ", currentIndex + 1, " of ", testQuestions.length]
            }), _jsx("span", {
              className: "text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg",
              children: currentSubject?.name || 'General Studies'
            }), _jsx("span", {
              className: "text-[11px] font-semibold text-slate-500 px-2 py-0.5 rounded-full border border-slate-200",
              children: currentQuestion?.difficulty || 'Medium'
            })]
          }), _jsx("div", {
            className: "flex items-center gap-2",
            children: _jsxs("button", {
              id: "toggle-mark-review-btn",
              onClick: handleToggleMarkReview,
              className: `px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${currentState?.isMarkedForReview ? 'bg-purple-100 text-purple-800 border border-purple-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`,
              children: [_jsx(Flag, {
                className: "w-3.5 h-3.5 fill-current"
              }), _jsx("span", {
                children: currentState?.isMarkedForReview ? 'Marked for Review' : 'Mark for Review'
              })]
            })
          })]
        }), _jsxs("div", {
          className: "min-w-0 min-h-0 p-3 sm:p-4 lg:p-5 flex-1 overflow-y-auto overscroll-contain space-y-3",
          children: [_jsx("div", {
            className: "max-w-3xl text-sm sm:text-base font-normal text-slate-900 leading-6 whitespace-pre-line",
            children: currentQuestion?.questionText
          }), _jsx("div", {
            className: "grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2",
            role: "group",
            "aria-label": "Answer choices",
            children: currentQuestion?.options.map((optionText, optIndex) => {
              const isSelected = currentState?.selectedOption === optIndex;
              const optionLetter = String.fromCharCode(65 + optIndex); // A, B, C, D
              return _jsxs("button", {
                type: "button",
                "aria-pressed": isSelected,
                id: `question-option-${optIndex}`,
                onClick: () => handleSelectOption(optIndex),
                className: `w-full min-w-0 p-2.5 sm:p-3 rounded-lg border text-left transition-colors flex items-start gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${isSelected ? 'border-blue-700 bg-blue-50 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`,
                children: [_jsx("div", {
                  className: `w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`,
                  children: optionLetter
                }), _jsx("div", {
                  className: "min-w-0 text-sm text-slate-800 leading-5 break-words",
                  children: optionText
                })]
              }, optIndex);
            })
          })]
        }), _jsxs("div", {
          className: "shrink-0 p-3 sm:p-4 bg-slate-50 border-t border-slate-100 rounded-b-xl flex flex-wrap items-center justify-between gap-3",
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsxs("button", {
              id: "clear-response-btn",
              onClick: handleClearResponse,
              disabled: currentState?.selectedOption === null,
              className: "px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5",
              children: [_jsx(RotateCcw, {
                className: "w-3.5 h-3.5"
              }), _jsx("span", {
                children: "Clear Response"
              })]
            }), _jsxs("button", {
              id: "mark-review-next-btn",
              onClick: handleMarkReviewAndNext,
              className: "px-3.5 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-all flex items-center gap-1.5",
              children: [_jsx(Flag, {
                className: "w-3.5 h-3.5"
              }), _jsx("span", {
                children: "Mark Review & Next"
              })]
            })]
          }), _jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsxs("button", {
              id: "prev-question-btn",
              onClick: handlePrevious,
              disabled: currentIndex === 0,
              className: "px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1",
              children: [_jsx(ChevronLeft, {
                className: "w-4 h-4"
              }), _jsx("span", {
                children: "Previous"
              })]
            }), _jsxs("button", {
              id: "save-next-question-btn",
              onClick: handleSaveAndNext,
              className: "px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-xs flex items-center gap-1.5",
              children: [_jsx("span", {
                children: "Save & Next"
              }), _jsx(ChevronRight, {
                className: "w-4 h-4"
              })]
            })]
          })]
        })]
      }), _jsxs("div", {
        id: "test-question-palette",
        className: `lg:col-span-4 min-w-0 min-h-0 h-full bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-5 ${isPaletteOpenMobile ? 'fixed inset-0 z-50 overflow-y-auto m-3 max-h-[90vh]' : 'hidden lg:block lg:overflow-y-auto'}`,
        children: [_jsxs("div", {
          className: "flex items-center justify-between pb-3 border-b border-slate-100",
          children: [_jsxs("div", {
            className: "flex items-center gap-3",
            children: [_jsx("div", {
              className: "w-10 h-10 rounded-full bg-slate-800 text-amber-300 font-bold flex items-center justify-center text-sm border-2 border-slate-700 shadow-xs",
              children: currentUser.name.charAt(0)
            }), _jsxs("div", {
              className: "min-w-0",
              children: [_jsx("div", {
                className: "text-[10px] text-slate-400 font-semibold uppercase tracking-wider",
                children: "Candidate Profile"
              }), _jsx("div", {
                className: "text-sm font-bold text-slate-900 leading-tight truncate",
                children: currentUser.name
              }), _jsxs("div", {
                className: "text-[10px] text-slate-500 font-mono",
                children: ["Roll: CBT-2026-", currentUser.id.slice(0, 5).toUpperCase()]
              })]
            })]
          }), _jsxs("div", {
            className: "flex items-center gap-1.5",
            children: [_jsx(ExamLogo, {
              examId: selectedExamForTest.id,
              subcategoryName: selectedExamForTest.subcategoryName,
              size: "sm"
            }), isPaletteOpenMobile && _jsx("button", {
              onClick: () => setIsPaletteOpenMobile(false),
              className: "lg:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg ml-1",
              children: _jsx(X, {
                className: "w-5 h-5"
              })
            })]
          })]
        }), _jsxs("div", {
          className: "space-y-2",
          children: [_jsx("div", {
            className: "text-xs font-bold uppercase tracking-wider text-slate-400",
            children: "Question Palette Legend"
          }), _jsxs("div", {
            className: "grid grid-cols-2 gap-2 text-xs",
            children: [_jsxs("div", {
              className: "flex items-center gap-2",
              children: [_jsx("span", {
                className: "w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold",
                children: statusCounts.answered
              }), _jsx("span", {
                className: "text-slate-600",
                children: "Answered"
              })]
            }), _jsxs("div", {
              className: "flex items-center gap-2",
              children: [_jsx("span", {
                className: "w-6 h-6 rounded-md bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold",
                children: statusCounts.notAnswered
              }), _jsx("span", {
                className: "text-slate-600",
                children: "Not Answered"
              })]
            }), _jsxs("div", {
              className: "flex items-center gap-2",
              children: [_jsx("span", {
                className: "w-6 h-6 rounded-md bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold",
                  children: statusCounts.markedForReview + statusCounts.answeredAndMarked
              }), _jsx("span", {
                className: "text-slate-600",
                children: "Review"
              })]
            }), _jsxs("div", {
              className: "flex items-center gap-2",
              children: [_jsx("span", {
                className: "w-6 h-6 rounded-md bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold",
                children: statusCounts.notVisited
              }), _jsx("span", {
                className: "text-slate-600",
                children: "Not Visited"
              })]
            })]
          })]
        }), _jsxs("div", {
          className: "space-y-2 pt-2 border-t border-slate-100",
          children: [_jsxs("div", {
            className: "text-xs font-bold uppercase tracking-wider text-slate-400",
            children: ["Questions (", testQuestions.length, ")"]
          }), _jsx("div", {
            className: "grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1",
            children: testQuestions.map((q, idx) => {
              const status = getQuestionStatus(q.id);
              const isCurrent = idx === currentIndex;
              let colorClasses = 'bg-slate-100 text-slate-600 hover:bg-slate-200';
              if (status === 'ANSWERED') {
                colorClasses = 'bg-emerald-600 text-white hover:bg-emerald-700';
              } else if (status === 'NOT_ANSWERED') {
                colorClasses = 'bg-rose-500 text-white hover:bg-rose-600';
              } else if (status === 'MARKED_FOR_REVIEW') {
                colorClasses = 'bg-purple-600 text-white hover:bg-purple-700';
              } else if (status === 'ANSWERED_AND_MARKED') {
                colorClasses = 'bg-purple-700 text-white ring-2 ring-emerald-400 hover:bg-purple-800';
              }
              return _jsxs("button", {
                id: `palette-btn-${idx}`,
                onClick: () => handleJumpToQuestion(idx),
                className: `h-9 rounded-lg font-bold text-xs transition-all relative flex items-center justify-center ${colorClasses} ${isCurrent ? 'ring-2 ring-blue-500 ring-offset-2 scale-105 shadow-sm' : ''}`,
                children: [idx + 1, status === 'ANSWERED_AND_MARKED' && _jsx("span", {
                  className: "w-2 h-2 rounded-full bg-emerald-400 absolute top-1 right-1"
                })]
              }, q.id);
            })
          })]
        }), _jsxs("div", {
          className: "pt-4 border-t border-slate-100 space-y-3",
          children: [_jsxs("div", {
            className: "p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-600",
            children: [_jsxs("div", {
              className: "flex justify-between",
              children: [_jsx("span", {
                children: "Attempted Questions:"
              }), _jsx("span", {
                className: "font-bold text-emerald-600",
                children: statusCounts.answered + statusCounts.answeredAndMarked
              })]
            }), _jsxs("div", {
              className: "flex justify-between",
              children: [_jsx("span", {
                children: "Pending / Unanswered:"
              }), _jsx("span", {
                className: "font-bold text-rose-600",
                children: statusCounts.notAnswered + statusCounts.notVisited
              })]
            }), _jsxs("div", {
              className: "flex justify-between",
              children: [_jsx("span", {
                children: "Marked for Review:"
              }), _jsx("span", {
                className: "font-bold text-purple-600",
                children: statusCounts.markedForReview + statusCounts.answeredAndMarked
              })]
            })]
          }), _jsxs("button", {
            id: "side-submit-test-btn",
            onClick: () => setIsSubmitModalOpen(true),
            className: "w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2",
            children: [_jsx(CheckCircle2, {
              className: "w-4 h-4"
            }), _jsx("span", {
              children: "Submit Examination"
            })]
          })]
        })]
      })]
    }), isSubmitModalOpen && _jsx("div", {
      className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4",
      children: _jsxs("div", {
        className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200 relative overflow-hidden",
        children: [_jsx(ExamWatermark, {
          examId: selectedExamForTest.id,
          subcategoryName: selectedExamForTest.subcategoryName
        }), _jsxs("div", {
          className: "text-center space-y-2 relative z-10",
          children: [_jsx("div", {
            className: "flex justify-center mb-1",
            children: _jsx("div", {
              className: "p-2 bg-slate-50 border border-slate-200/80 rounded-2xl shadow-xs",
              children: _jsx(ExamLogo, {
                examId: selectedExamForTest.id,
                subcategoryName: selectedExamForTest.subcategoryName,
                size: "lg"
              })
            })
          }), _jsx("div", {
            className: "inline-block px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200",
            children: examTheme.authorityName
          }), _jsx("h3", {
            className: "text-lg font-bold text-slate-900",
            children: "Confirm Exam Submission"
          }), _jsx("p", {
            className: "text-xs text-slate-500",
            children: "Are you sure you want to finish the test? Your responses will be evaluated instantly with official CBT scoring."
          }), submissionError && _jsx("p", {
            role: "alert",
            className: "text-xs text-rose-700 bg-rose-50 rounded-lg p-2",
            children: submissionError
          })]
        }), _jsxs("div", {
          className: "bg-slate-50 rounded-xl p-4 space-y-2 text-xs text-slate-700",
          children: [_jsxs("div", {
            className: "flex justify-between py-1 border-b border-slate-200",
            children: [_jsx("span", {
              children: "Total Questions:"
            }), _jsx("span", {
              className: "font-bold text-slate-900",
              children: testQuestions.length
            })]
          }), _jsxs("div", {
            className: "flex justify-between py-1 border-b border-slate-200 text-emerald-700",
            children: [_jsx("span", {
              children: "Answered:"
            }), _jsx("span", {
              className: "font-bold",
              children: statusCounts.answered + statusCounts.answeredAndMarked
            })]
          }), _jsxs("div", {
            className: "flex justify-between py-1 border-b border-slate-200 text-rose-700",
            children: [_jsx("span", {
              children: "Unanswered:"
            }), _jsx("span", {
              className: "font-bold",
              children: statusCounts.notAnswered
            })]
          }), _jsxs("div", {
            className: "flex justify-between py-1 border-b border-slate-200 text-purple-700",
            children: [_jsx("span", {
              children: "Marked for Review:"
            }), _jsx("span", {
              className: "font-bold",
              children: statusCounts.markedForReview + statusCounts.answeredAndMarked
            })]
          }), _jsxs("div", {
            className: "flex justify-between py-1 text-slate-500",
            children: [_jsx("span", {
              children: "Time Remaining:"
            }), _jsx("span", {
              className: "font-mono font-bold text-slate-900",
              children: formatTime(timeRemaining)
            })]
          })]
        }), _jsxs("div", {
          className: "flex gap-3",
          children: [_jsx("button", {
            id: "cancel-submit-btn",
            onClick: () => setIsSubmitModalOpen(false),
            className: "flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors",
            children: "Return to Test"
          }), _jsx("button", {
            id: "confirm-submit-btn",
            onClick: () => {
              handleSubmitTest();
            },
            disabled: isSubmitting,
            className: "flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs shadow-md transition-colors",
            children: isSubmitting ? "Submitting..." : "Yes, Submit Now"
          })]
        })]
      })
    })]
  });
};
