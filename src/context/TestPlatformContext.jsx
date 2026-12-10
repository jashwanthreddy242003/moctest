import { jsx as _jsx } from "react/jsx-runtime";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_CATEGORIES, INITIAL_EXAMS, INITIAL_SUBJECTS } from '../data/initialData';
import { apiFetch, clearCsrfToken } from '../api';
import { getExamDurationMinutes } from '../utils/examDuration';
const TestPlatformContext = createContext(undefined);
const STORAGE_KEYS = {
  EXAMS: 'mocktest_exams_v2',
  SUBJECTS: 'mocktest_subjects_v2',
  ACTIVE_TEST: 'mocktest_active_test_v1'
};
const EAPCET_EXAM_IDS = new Set([
  'exam-ts-eamcet',
  'exam-ap-eamcet',
  'exam-tg-eapcet-bipc',
  'exam-ap-eapcet-bipc'
]);
const EAPCET_SUBJECT_EXAM_IDS = new Set([
  'exam-tg-eapcet-bipc',
  'exam-ap-eapcet-bipc'
]);
const getEapcetCatalogId = exam => {
  const identity = `${exam.title || ''} ${exam.subcategoryName || exam.subcategory_name || ''}`.toLowerCase();
  if (!identity.includes('eapcet') && !identity.includes('eamcet')) return null;
  const state = /\b(ap|andhra)\b/.test(identity)
    ? 'ap'
    : /\b(tg|ts|telangana)\b/.test(identity)
      ? 'tg'
      : null;
  if (!state) return null;
  const stream = /\bbipc\b|\bbi.?pc\b|\bbotany\b|\bzoology\b/.test(identity) ? 'bipc' : 'mpc';
  return stream === 'bipc'
    ? state === 'ap' ? 'exam-ap-eapcet-bipc' : 'exam-tg-eapcet-bipc'
    : state === 'ap' ? 'exam-ap-eamcet' : 'exam-ts-eamcet';
};

const readStoredTestSelection = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_TEST);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};
export const TestPlatformProvider = ({
  children
}) => {
  // --------------------------------------------------
  // CURRENT USER
  // --------------------------------------------------
  const [currentUser, setCurrentUser] = useState(null);
  // --------------------------------------------------
  // AUTHENTICATION
  // --------------------------------------------------
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isPlatformDataLoading, setIsPlatformDataLoading] = useState(false);
  const [platformDataError, setPlatformDataError] = useState('');
  const [platformDataReloadToken, setPlatformDataReloadToken] = useState(0);
  // --------------------------------------------------
  // EXAMS
  // --------------------------------------------------
  const [exams, setExams] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXAMS);
      return saved ? JSON.parse(saved) : INITIAL_EXAMS;
    } catch {
      return INITIAL_EXAMS;
    }
  });
  // --------------------------------------------------
  // SUBJECTS
  // --------------------------------------------------
  const [subjects, setSubjects] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
    } catch {
      return INITIAL_SUBJECTS;
    }
  });
  // --------------------------------------------------
  // QUESTIONS
  // --------------------------------------------------
  const [questions, setQuestions] = useState([]);
  useEffect(() => {
    if (!questions.length) return;
    const countsByExam = new Map();
    questions.forEach(question => {
      const examId = String(question.examId ?? question.exam_id ?? '');
      countsByExam.set(examId, (countsByExam.get(examId) || 0) + 1);
    });
    setExams(previous => {
      let changed = false;
      const updated = previous.map(exam => {
        const questionCount = countsByExam.get(String(exam.id)) || 0;
        if (!questionCount) return exam;
        const durationMinutes = getExamDurationMinutes(questionCount);
        if (Number(exam.durationMinutes) === durationMinutes) return exam;
        changed = true;
        return { ...exam, durationMinutes };
      });
      return changed ? updated : previous;
    });
  }, [questions]);
  // --------------------------------------------------
  // TEST ATTEMPTS
  // --------------------------------------------------
  const [testAttempts, setTestAttempts] = useState([]);
  const [subjectAnalytics, setSubjectAnalytics] = useState([]);
  const [previousPapers, setPreviousPapers] = useState([]);
  const [tricks, setTricks] = useState([]);
  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------
  const [activeTab, setActiveTab] = useState('student-dashboard');
  const [storedTestSelection] = useState(readStoredTestSelection);
  const [selectedExamForTest, setSelectedExamForTest] = useState(storedTestSelection?.exam || null);
  const [selectedSubjectFilterForTest, setSelectedSubjectFilterForTest] = useState(storedTestSelection?.subjectId || null);
  const [selectedPaperNameForTest, setSelectedPaperNameForTest] = useState(storedTestSelection?.paperName || null);
  const [activeAttemptResult, setActiveAttemptResult] = useState(null);
  // --------------------------------------------------
  // Restore authentication from the server-managed session on every page load.
  useEffect(() => {
    let cancelled = false;
    const restoreSession = async () => {
      try {
        await apiFetch('/api/auth/csrf');
        const response = await apiFetch('/api/auth/me');
        if (!response.ok) {
          if (response.status !== 401) {
            throw new Error(`Session check failed (HTTP ${response.status}).`);
          }
          return;
        }
        const data = await response.json();
        if (cancelled || !data.user) return;
        setCurrentUser(data.user);
        setIsPlatformDataLoading(true);
        setIsAuthenticated(true);
        const resumeTest = data.user.role === 'student' && storedTestSelection?.userId === data.user.id;
        setActiveTab(data.user.role === 'admin' ? 'admin-dashboard' : resumeTest ? 'test-room' : 'student-dashboard');
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to restore the login session:', error);
        }
      } finally {
        if (!cancelled) setIsAuthLoading(false);
      }
    };
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);
  // --------------------------------------------------
  // LOCAL STORAGE - EXAMS
  // --------------------------------------------------
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  }, [exams]);
  // --------------------------------------------------
  // LOCAL STORAGE - SUBJECTS
  // --------------------------------------------------
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);
  // --------------------------------------------------
  // LOAD USER-SCOPED DATA FROM THE BACKEND
  // --------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    if (!isAuthenticated || !currentUser) {
      setIsPlatformDataLoading(false);
      setPlatformDataError('');
      setQuestions([]);
      setTestAttempts([]);
      setSubjectAnalytics([]);
      setPreviousPapers([]);
      setTricks([]);
      return undefined;
    }

    setIsPlatformDataLoading(true);
    setPlatformDataError('');
    const loadUserData = async () => {
      try {
        const [examsResponse, subjectsResponse, questionsResponse, attemptsResponse, papersResponse, tricksResponse, analyticsResponse] = await Promise.all([
          apiFetch('/api/exams'),
          apiFetch('/api/subjects'),
          apiFetch('/api/questions'),
          apiFetch('/api/attempts'),
          apiFetch('/api/previous-papers'),
          apiFetch('/api/tricks'),
          apiFetch('/api/analytics/subjects')
        ]);
        for (const response of [examsResponse, subjectsResponse, questionsResponse, attemptsResponse, papersResponse, tricksResponse, analyticsResponse]) {
          if (response.status === 401) {
            if (!cancelled) {
              setCurrentUser(null);
              setIsAuthenticated(false);
            }
            return;
          }
          if (!response.ok) throw new Error(`Loading student data failed (HTTP ${response.status}).`);
        }
        const [dbExams, dbSubjects, dbQuestions, loadedAttempts, papers, loadedTricks, loadedAnalytics] = await Promise.all([
          examsResponse.json(),
          subjectsResponse.json(),
          questionsResponse.json(),
          attemptsResponse.json(),
          papersResponse.json(),
          tricksResponse.json(),
          analyticsResponse.json()
        ]);
        if (cancelled) return;
        const catalogEapcetExams = INITIAL_EXAMS.filter(exam => EAPCET_EXAM_IDS.has(exam.id));
        const normalizedExams = (Array.isArray(dbExams) ? dbExams : []).map(exam => {
          const id = String(exam.id);
          const canonical = catalogEapcetExams.find(item =>
            item.id === id || item.id === getEapcetCatalogId(exam)
          );
          const imported = exam.category_id === 'csv-import' ||
            (exam.category_name ?? exam.categoryName) === 'Imported Exams';
          return {
            ...exam,
            ...(canonical || {}),
            id,
            categoryId: imported ? 'cat-competitive' : exam.category_id ?? exam.categoryId ?? '',
            categoryName: imported ? 'Competitive Exams' : exam.category_name ?? exam.categoryName ?? '',
            subcategoryName: canonical?.subcategoryName ?? exam.subcategory_name ?? exam.subcategoryName ?? '',
            durationMinutes: Number(exam.duration_minutes ?? exam.durationMinutes ?? canonical?.durationMinutes ?? 0),
            totalMarks: Number(exam.total_marks ?? exam.totalMarks ?? canonical?.totalMarks ?? 0),
            passingMarks: Number(exam.passing_marks ?? exam.passingMarks ?? canonical?.passingMarks ?? 0),
            negativeMarkingRatio: Number(exam.negative_marking_ratio ?? exam.negativeMarkingRatio ?? canonical?.negativeMarkingRatio ?? 0),
            marksPerQuestion: Number(exam.marks_per_question ?? exam.marksPerQuestion ?? canonical?.marksPerQuestion ?? 0),
            isPopular: Boolean(exam.is_popular ?? exam.isPopular ?? canonical?.isPopular)
          };
        });
        const examQuestionCount = examId => (Array.isArray(dbQuestions) ? dbQuestions : [])
          .filter(question => String(question.exam_id ?? question.examId ?? '') === examId).length;
        const deduplicatedExams = [...normalizedExams.reduce((selected, exam) => {
          const catalogId = getEapcetCatalogId(exam);
          const key = catalogId || `id:${exam.id}`;
          const current = selected.get(key);
          if (
            !current ||
            examQuestionCount(exam.id) > examQuestionCount(current.id) ||
            (examQuestionCount(exam.id) === examQuestionCount(current.id) && exam.id === catalogId)
          ) {
            selected.set(key, exam);
          }
          return selected;
        }, new Map()).values()];
        const fallbackEapcetExams = catalogEapcetExams.filter(exam =>
          !deduplicatedExams.some(item =>
            item.id === exam.id ||
            getEapcetCatalogId(item) === exam.id ||
            item.title?.trim().toLowerCase() === exam.title.toLowerCase()
          )
        );
        setExams([...deduplicatedExams, ...fallbackEapcetExams]);
        const normalizedSubjects = (Array.isArray(dbSubjects) ? dbSubjects : []).map(subject => ({
          ...subject,
          id: String(subject.id),
          examId: String(subject.exam_id ?? subject.examId ?? '')
        }));
        const fallbackEapcetSubjects = INITIAL_SUBJECTS
          .filter(subject => EAPCET_SUBJECT_EXAM_IDS.has(subject.examId))
          .map(subject => {
            const defaultExam = catalogEapcetExams.find(exam => exam.id === subject.examId);
            const matchingExam = deduplicatedExams.find(exam =>
              exam.id === subject.examId ||
              exam.title?.trim().toLowerCase() === defaultExam?.title.toLowerCase()
            );
            return { ...subject, examId: matchingExam?.id ?? subject.examId };
          })
          .filter(subject => !normalizedSubjects.some(item =>
            item.id === subject.id ||
            (item.examId === subject.examId && item.name?.trim().toLowerCase() === subject.name.toLowerCase())
          ));
        setSubjects([...normalizedSubjects, ...fallbackEapcetSubjects]);
        const normalizedQuestions = dbQuestions.map(q => ({
          id: String(q.id),
          examId: String(q.examId ?? q.exam_id ?? ''),
          subjectId: String(q.subjectId ?? q.subject_id ?? ''),
          questionText: String(q.questionText ?? q.question_text ?? ''),
          options: [String(q.options?.[0] ?? q.optionA ?? q.option_a ?? ''), String(q.options?.[1] ?? q.optionB ?? q.option_b ?? ''), String(q.options?.[2] ?? q.optionC ?? q.option_c ?? ''), String(q.options?.[3] ?? q.optionD ?? q.option_d ?? '')],
          correctAnswerIndex: q.correctAnswerIndex ?? q.correctOption ?? q.correct_answer_index,
          correctOption: q.correctOption ?? q.correct_answer_index,
          explanation: q.explanation ?? '',
          difficulty: q.difficulty ?? 'Medium',
          marks: Number(q.marks ?? 1),
          negativeMarks: Number(q.negativeMarks ?? q.negative_marks ?? 0),
          topicName: q.topicName ?? q.topic_name ?? '',
          year: q.year ?? q.question_year ?? undefined,
          paperName: q.paperName ?? q.paper_name ?? '',
          source: q.source ?? 'Practice'
        }));
        if (cancelled) {
          return;
        }
        setQuestions(normalizedQuestions);
        setTestAttempts(Array.isArray(loadedAttempts) ? loadedAttempts : []);
        setSubjectAnalytics(Array.isArray(loadedAnalytics) ? loadedAnalytics : []);
        setPreviousPapers((Array.isArray(papers) ? papers : []).map(paper => ({
          id: String(paper.id),
          examId: String(paper.exam_id ?? paper.examId ?? ''),
          examName: paper.exam_name,
          paperName: String(paper.paper_name ?? paper.paperName ?? ''),
          year: Number(paper.year),
          subject: paper.subject || '',
          difficulty: paper.difficulty || 'Medium',
          totalQuestions: Number(paper.total_questions || 0)
        })));
        setTricks((Array.isArray(loadedTricks) ? loadedTricks : []).map(tip => ({
          id: String(tip.id),
          examId: String(tip.exam_id ?? tip.examId ?? ''),
          subject: tip.subject || '',
          topic: tip.topic || '',
          title: tip.title || '',
          codeWord: tip.code_word ?? tip.codeWord ?? '',
          explanation: tip.explanation || '',
          example: tip.example || '',
          notes: tip.notes || ''
        })));
      } catch (error) {
        console.error('Failed to load authenticated platform data:', error);
        if (!cancelled) {
          setPlatformDataError('We could not load your data from the server. Check your connection and try again.');
          setExams([]);
          setSubjects([]);
          setQuestions([]);
          setTestAttempts([]);
          setSubjectAnalytics([]);
          setPreviousPapers([]);
          setTricks([]);
        }
      } finally {
        if (!cancelled) setIsPlatformDataLoading(false);
      }
    };
    loadUserData();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentUser?.id, currentUser?.role, platformDataReloadToken]);
  // --------------------------------------------------
  // NORMAL LOGIN
  // --------------------------------------------------
  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return 'Email and password are required.';
    }
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.user) {
        return data.error || 'Invalid login details. Check your email and password and try again.';
      }
      setCurrentUser(data.user);
      setIsPlatformDataLoading(true);
      setIsAuthenticated(true);
      setActiveTab(data.user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
      return null;
    } catch (error) {
      return error.message || 'Login failed. Please check the server and try again.';
    }
  };
  // --------------------------------------------------
  // SIGNUP
  // --------------------------------------------------
  const signup = async (name, email, password) => {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedName || !normalizedEmail || !password) {
      return 'Name, email, and password are required.';
    }
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return 'Enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: normalizedName,
          email: normalizedEmail,
          password
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.user) {
        return data.error || 'Registration failed. Please try again.';
      }
      setCurrentUser(data.user);
      setIsPlatformDataLoading(true);
      setIsAuthenticated(true);
      setActiveTab('student-dashboard');
      return null;
    } catch (error) {
      return error.message || 'Registration failed. Please check the server and try again.';
    }
  };
  // --------------------------------------------------
  // GOOGLE LOGIN
  // --------------------------------------------------
  const loginWithGoogle = async credential => {
    try {
      const response = await apiFetch('/api/auth/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          credential
        })
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        return data.error || 'Google sign-in could not be completed. Please try again.';
      }
      setCurrentUser(data.user);
      setIsPlatformDataLoading(true);
      setIsAuthenticated(true);
      setActiveTab('student-dashboard');
      return null;
    } catch {
      return 'Google sign-in is unavailable. Check the server and try again.';
    }
  };
  // --------------------------------------------------
  // FACEBOOK LOGIN
  // --------------------------------------------------
  const loginWithFacebook = async accessToken => {
    try {
      const response = await apiFetch('/api/auth/facebook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accessToken
        })
      });
      const data = await response.json();
      if (!response.ok || !data.user) {
        return data.error || 'Facebook sign-in could not be completed. Please try again.';
      }
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      setActiveTab('student-dashboard');
      return null;
    } catch {
      return 'Facebook sign-in is unavailable. Check the server and try again.';
    }
  };
  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------
  const logout = async () => {
    try {
      const response = await apiFetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok && response.status !== 401) {
        throw new Error(`Logout failed (HTTP ${response.status}).`);
      }
    } catch (error) {
      console.error('Unable to end the server session:', error);
      window.alert(error.message || 'Unable to sign out. Please try again.');
      return;
    }
    clearCsrfToken();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setTestAttempts([]);
    setSubjectAnalytics([]);
    setQuestions([]);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_TEST);
    setSelectedExamForTest(null);
    setSelectedSubjectFilterForTest(null);
    setSelectedPaperNameForTest(null);
    setActiveTab('student-dashboard');
  };
  // --------------------------------------------------
  // START EXAM
  // --------------------------------------------------
  const startExam = (exam, subjectId, paperName) => {
    setSelectedExamForTest(exam);
    setSelectedSubjectFilterForTest(subjectId || null);
    setSelectedPaperNameForTest(paperName || null);
    if (currentUser?.id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TEST, JSON.stringify({
        exam,
        subjectId: subjectId || null,
        paperName: paperName || null,
        userId: currentUser.id
      }));
    }
    setActiveTab('test-room');
  };
  // --------------------------------------------------
  // VIEW ATTEMPT RESULT
  // --------------------------------------------------
  const viewAttemptResult = attempt => {
    setActiveAttemptResult(attempt);
    setActiveTab('results-analytics');
  };
  // --------------------------------------------------
  // ADD QUESTION
  // --------------------------------------------------
  const addQuestion = async q => {
    const response = await apiFetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(q)
    });
    const data = await response.json();
    if (!response.ok || !data.id) throw new Error(data.error || `Question save failed (HTTP ${response.status}).`);
    const newQ = { ...q, ...data, id: String(data.id) };
    setQuestions(prev => [newQ, ...prev]);
    return newQ;
  };
  // --------------------------------------------------
  // EDIT QUESTION
  // --------------------------------------------------
  const editQuestion = async (id, q) => {
    const response = await apiFetch(`/api/questions/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(q)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Question update failed (HTTP ${response.status}).`);
    setQuestions(prev => prev.map(item => item.id === id ? { ...item, ...q } : item));
  };
  // --------------------------------------------------
  // DELETE QUESTION
  // --------------------------------------------------
  const deleteQuestion = async id => {
    const response = await apiFetch(`/api/questions/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || `Question deletion failed (HTTP ${response.status}).`);
    }
    setQuestions(prev => prev.filter(item => item.id !== id));
  };
  const bulkDeleteQuestionsBySubject = async subjectId => {
    const response = await apiFetch('/api/questions/bulk-delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `Bulk question deletion failed (HTTP ${response.status}).`);
    }
    setQuestions(prev => prev.filter(item => item.subjectId !== subjectId));
    return Number(data.deletedCount ?? 0);
  };
  // --------------------------------------------------
  // BULK ADD QUESTIONS
  // --------------------------------------------------
  const bulkAddQuestions = async qs => {
    const newItems = qs.map((q, idx) => ({
      ...q,
      id: `q-bulk-${Date.now()}-${idx}`
    }));
    const response = await apiFetch('/api/questions/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        questions: newItems
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Bulk upload failed (HTTP ${response.status}).`);
    setQuestions(prev => [...newItems, ...prev]);
    return newItems.length;
  };
  // --------------------------------------------------
  // ADD EXAM
  // --------------------------------------------------
  const addExam = async e => {
    const response = await apiFetch('/api/exams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(e)
    });
    const data = await response.json();
    if (!response.ok || !data.id) throw new Error(data.error || `Exam save failed (HTTP ${response.status}).`);
    const newExam = {
      ...e, id: String(data.id),
      categoryId: data.category_id, categoryName: data.category_name,
      subcategoryName: data.subcategory_name, durationMinutes: Number(data.duration_minutes),
      totalMarks: Number(data.total_marks), passingMarks: Number(data.passing_marks),
      negativeMarkingRatio: Number(data.negative_marking_ratio),
      marksPerQuestion: Number(data.marks_per_question)
    };
    setExams(prev => [...prev, newExam]);
    return newExam;
  };
  // --------------------------------------------------
  // EDIT EXAM
  // --------------------------------------------------
  const editExam = async (id, e) => {
    const response = await apiFetch(`/api/exams/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(e)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Exam update failed (HTTP ${response.status}).`);
    setExams(prev => prev.map(item => item.id === id ? {
      ...item,
      ...e
    } : item));
  };
  // --------------------------------------------------
  // DELETE EXAM
  // --------------------------------------------------
  const deleteExam = async id => {
    const response = await apiFetch(`/api/exams/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || `Exam deletion failed (HTTP ${response.status}).`);
    }
    setExams(prev => prev.filter(item => item.id !== id));
    setSubjects(prev => prev.filter(item => item.examId !== id));
    setQuestions(prev => prev.filter(item => item.examId !== id));
  };
  // --------------------------------------------------
  // ADD SUBJECT
  // --------------------------------------------------
  const addSubject = async s => {
    const response = await apiFetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s)
    });
    const data = await response.json();
    if (!response.ok || !data.id) throw new Error(data.error || `Subject save failed (HTTP ${response.status}).`);
    const newSubject = { ...s, id: String(data.id) };
    setSubjects(prev => [...prev, newSubject]);
  };
  // --------------------------------------------------
  // RECORD ATTEMPT
  // --------------------------------------------------
  const recordAttempt = async attemptData => {
    const response = await apiFetch('/api/attempts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(attemptData)
    });
    const data = await response.json();
    if (!response.ok || !data.attempt) {
      throw new Error(data.error || `Attempt submission failed (HTTP ${response.status}).`);
    }
    const newAttempt = data.attempt;
    setTestAttempts(prev => [newAttempt, ...prev]);
    setActiveAttemptResult(newAttempt);
    apiFetch('/api/analytics/subjects')
      .then(async analyticsResponse => {
        const analytics = await analyticsResponse.json();
        if (!analyticsResponse.ok) throw new Error(analytics.error || `Analytics refresh failed (HTTP ${analyticsResponse.status}).`);
        setSubjectAnalytics(Array.isArray(analytics) ? analytics : []);
      })
      .catch(error => console.error('Unable to refresh subject analytics:', error));
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_TEST);
    setSelectedExamForTest(null);
    setSelectedSubjectFilterForTest(null);
    setSelectedPaperNameForTest(null);
    setActiveTab('results-analytics');
    return newAttempt;
  };
  const loadAttemptDraft = async ({ examId, subjectId, paperName }) => {
    const params = new URLSearchParams({ examId });
    if (subjectId) params.set('subjectId', subjectId);
    if (paperName) params.set('paperName', paperName);
    const response = await apiFetch(`/api/attempt-drafts?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Unable to restore the test (HTTP ${response.status}).`);
    return data.draft;
  };
  const createAttemptDraft = async draftData => {
    const response = await apiFetch('/api/attempt-drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draftData)
    });
    const data = await response.json();
    if (!response.ok || !data.draft) {
      throw new Error(data.error || `Unable to save the test (HTTP ${response.status}).`);
    }
    return data.draft;
  };
  const saveAttemptDraft = async (draftId, draftData) => {
    const response = await apiFetch(`/api/attempt-drafts/${encodeURIComponent(draftId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draftData)
    });
    const data = await response.json();
    if (!response.ok || !data.draft) {
      throw new Error(data.error || `Unable to save the test (HTTP ${response.status}).`);
    }
    return data.draft;
  };
  // --------------------------------------------------
  // RESET DATA
  // --------------------------------------------------
  const resetToDefaultData = () => {
    setExams(INITIAL_EXAMS);
    setSubjects(INITIAL_SUBJECTS);
    setQuestions([]);
    setTestAttempts([]);
    localStorage.removeItem(STORAGE_KEYS.EXAMS);
    localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
  };
  // --------------------------------------------------
  // PROVIDER
  // --------------------------------------------------
  return _jsx(TestPlatformContext.Provider, {
    value: {
      currentUser,
      isAuthenticated,
      isAuthLoading,
      isPlatformDataLoading,
      platformDataError,
      retryPlatformData: () => setPlatformDataReloadToken(token => token + 1),
      setCurrentUser,
      login,
      signup,
      loginWithGoogle,
      loginWithFacebook,
      logout,
      activeTab,
      setActiveTab,
      categories: INITIAL_CATEGORIES,
      exams,
      subjects,
      questions,
      testAttempts,
      subjectAnalytics,
      previousPapers,
      tricks,
      selectedExamForTest,
      selectedSubjectFilterForTest,
      selectedPaperNameForTest,
      startExam,
      activeAttemptResult,
      viewAttemptResult,
      addQuestion,
      editQuestion,
      deleteQuestion,
      bulkDeleteQuestionsBySubject,
      bulkAddQuestions,
      addExam,
      editExam,
      deleteExam,
      addSubject,
      recordAttempt,
      loadAttemptDraft,
      createAttemptDraft,
      saveAttemptDraft,
      resetToDefaultData
    },
    children: children
  });
};
// --------------------------------------------------
// CUSTOM HOOK
// --------------------------------------------------
export const useTestPlatform = () => {
  const context = useContext(TestPlatformContext);
  if (!context) {
    throw new Error('useTestPlatform must be used within a TestPlatformProvider');
  }
  return context;
};
