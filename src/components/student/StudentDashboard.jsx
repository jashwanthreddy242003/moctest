import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Sparkles, Trophy, Target, Clock, CheckCircle2, ArrowRight, TrendingUp, FileCheck, Flame, Award, Landmark, GraduationCap } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { ExamLogo, ExamWatermark, getExamTheme } from '../common/ExamLogos';
export const StudentDashboard = () => {
  const {
    currentUser,
    exams,
    subjects,
    questions,
    testAttempts,
    subjectAnalytics,
    startExam,
    viewAttemptResult,
    setActiveTab
  } = useTestPlatform();
  const [recCategoryFilter, setRecCategoryFilter] = useState('all');
  const [recSubjectFilter, setRecSubjectFilter] = useState('all');
  const [recSearchQuery, setRecSearchQuery] = useState('');
  // Student specific attempts
  const userAttempts = testAttempts.filter(a => a.userId === currentUser.id);
  // Computed metrics
  const totalAttempts = userAttempts.length;
  const avgScorePct = totalAttempts > 0 ? Math.round(userAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts) : 0;
  const bestScorePct = userAttempts.reduce((best, attempt) => Math.max(best, Number(attempt.percentage) || 0), 0);
  const totalAnswered = userAttempts.reduce((total, attempt) => total + attempt.attemptedCount, 0);
  const totalCorrect = userAttempts.reduce((total, attempt) => total + attempt.correctCount, 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round(totalCorrect * 100 / totalAnswered) : 0;
  const totalMinutesSpent = Math.round(userAttempts.reduce((acc, a) => acc + a.timeTakenSeconds, 0) / 60);
  const subjectPerformance = subjectAnalytics;
  const normalizedSearch = recSearchQuery.trim().toLowerCase();
  const availableExams = exams.filter(exam =>
    Boolean(exam.id && exam.title?.trim() && exam.categoryId?.trim() && exam.categoryName?.trim() && Number(exam.durationMinutes) > 0) &&
    questions.some(question => question.examId === exam.id)
  );
  const filteredExams = availableExams.filter(exam => {
    const matchesCategory = recCategoryFilter === 'all' || exam.categoryId === recCategoryFilter;
    const matchesSubject = recSubjectFilter === 'all' || subjects.some(subject =>
      subject.id === recSubjectFilter && subject.examId === exam.id
    );
    const matchesSearch = !normalizedSearch || [exam.title, exam.description, exam.subcategoryName]
      .some(value => String(value || '').toLowerCase().includes(normalizedSearch));
    return matchesCategory && matchesSubject && matchesSearch;
  });
  const extraCategories = Array.from(new Map(
    availableExams
      .filter(exam => exam.categoryId && !['cat-govt', 'cat-competitive'].includes(exam.categoryId))
      .map(exam => [exam.categoryId, exam.categoryName])
  ));
  return _jsxs("div", {
    className: "space-y-8 pb-12",
    children: [_jsxs("div", {
      id: "student-hero-banner",
      className: "relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl",
      children: [_jsxs("div", {
        className: "relative z-10 max-w-3xl",
        children: [_jsxs("div", {
          className: "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-blue-100 text-xs font-semibold backdrop-blur-md mb-4",
          children: [_jsx(Sparkles, {
            className: "w-3.5 h-3.5 text-amber-300"
          }), _jsx("span", {
            children: "Practice Today, A Better Tomorrow"
          }), _jsx("span", {
            className: "text-white/40",
            children: "\u2022"
          }), _jsx("span", {
            className: "text-amber-200",
            children: "Small Steps, Big Dreams"
          })]
        }), _jsxs("h1", {
          className: "text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2",
          children: ["Welcome back, ", currentUser.name, "! \uD83D\uDC4B"]
        }), _jsxs("p", {
          className: "text-blue-100 text-sm sm:text-base leading-relaxed mb-6",
          children: ["Ready to test your readiness? Target exam: ", _jsx("span", {
            className: "font-semibold text-white underline decoration-amber-400 decoration-2",
            children: currentUser.targetExam || 'Competitive Civil Services & SSC'
          }), ". Consistency beats talent every single time."]
        }), _jsxs("div", {
          className: "flex flex-wrap items-center gap-3",
          children: [_jsxs("button", {
            id: "hero-start-flagship-btn",
            onClick: () => {
              const flagship = availableExams[0];
              if (flagship) startExam(flagship);
            },
            className: "px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-md transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]",
            children: [_jsx(Trophy, {
              className: "w-4 h-4 text-slate-900"
            }), _jsx("span", {
              children: "Take UPSC Prelims Mock"
            }), _jsx(ArrowRight, {
              className: "w-4 h-4"
            })]
          }), _jsxs("button", {
            id: "hero-browse-all-btn",
            onClick: () => setActiveTab('browse-exams'),
            className: "px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium text-sm backdrop-blur-sm transition-all",
            children: ["Browse All ", availableExams.length, " Exams"]
          })]
        }), _jsxs("div", {
          className: "mt-5 pt-4 border-t border-white/10 flex items-center gap-2 flex-wrap text-xs",
          children: [_jsx("span", {
            className: "text-blue-200/80 font-medium",
            children: "Quick Launch:"
          }), availableExams.slice(0, 7).map(e => _jsx("button", {
            onClick: () => startExam(e),
            className: "bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors",
            children: e.subcategoryName || e.title.split(' ')[0]
          }, e.id))]
        })]
      }), _jsx("div", {
        className: "absolute -right-6 -bottom-6 w-56 h-56 rounded-full bg-white/5 blur-2xl pointer-events-none"
      })]
    }), _jsxs("div", {
      className: "grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6",
      children: [_jsxs("div", {
        id: "stat-tests-completed",
        className: "bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs",
        children: [_jsxs("div", {
          className: "flex items-center justify-between mb-3",
          children: [_jsx("span", {
            className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
            children: "Tests Attempted"
          }), _jsx("div", {
            className: "p-2 rounded-lg bg-blue-50 text-blue-600",
            children: _jsx(FileCheck, {
              className: "w-5 h-5"
            })
          })]
        }), _jsx("div", {
          className: "text-2xl sm:text-3xl font-bold text-slate-900",
          children: totalAttempts
        }), _jsxs("p", {
          className: "text-xs text-slate-500 mt-1 flex items-center gap-1",
          children: [_jsx(TrendingUp, {
            className: "w-3.5 h-3.5 text-emerald-600"
          }), _jsx("span", {
            children: "Active regular participant"
          })]
        })]
      }), _jsxs("div", {
        id: "stat-average-score",
        className: "bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs",
        children: [_jsxs("div", {
          className: "flex items-center justify-between mb-3",
          children: [_jsx("span", {
            className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
            children: "Average Score"
          }), _jsx("div", {
            className: "p-2 rounded-lg bg-emerald-50 text-emerald-600",
            children: _jsx(Award, {
              className: "w-5 h-5"
            })
          })]
        }), _jsxs("div", {
          className: "text-2xl sm:text-3xl font-bold text-slate-900",
          children: [avgScorePct, "%"]
        }), _jsx("p", {
          className: "text-xs text-slate-500 mt-1",
          children: "Across all mock series"
        })]
      }), _jsxs("div", {
        id: "stat-accuracy-rate",
        className: "bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs",
        children: [_jsxs("div", {
          className: "flex items-center justify-between mb-3",
          children: [_jsx("span", {
            className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
            children: "Overall Accuracy"
          }), _jsx("div", {
            className: "p-2 rounded-lg bg-purple-50 text-purple-600",
            children: _jsx(Target, {
              className: "w-5 h-5"
            })
          })]
        }), _jsxs("div", {
          className: "text-2xl sm:text-3xl font-bold text-slate-900",
          children: [overallAccuracy, "%"]
        }), _jsx("p", {
          className: "text-xs text-emerald-600 font-medium mt-1",
          children: "Across all attempted questions"
        })]
      }), _jsxs("div", {
        id: "stat-study-time",
        className: "bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs",
        children: [_jsxs("div", {
          className: "flex items-center justify-between mb-3",
          children: [_jsx("span", {
            className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
            children: "Practice Time"
          }), _jsx("div", {
            className: "p-2 rounded-lg bg-amber-50 text-amber-600",
            children: _jsx(Clock, {
              className: "w-5 h-5"
            })
          })]
        }), _jsxs("div", {
          className: "text-2xl sm:text-3xl font-bold text-slate-900",
          children: [totalMinutesSpent, " ", _jsx("span", {
            className: "text-sm font-normal text-slate-500",
            children: "mins"
          })]
        }), _jsx("p", {
          className: "text-xs text-slate-500 mt-1",
          children: "Timed test room minutes"
        })]
      }), _jsxs("div", {
        id: "stat-best-score",
        className: "bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs",
        children: [_jsxs("div", {
          className: "flex items-center justify-between mb-3",
          children: [_jsx("span", {
            className: "text-xs font-semibold uppercase tracking-wider text-slate-500",
            children: "Best Score"
          }), _jsx("div", {
            className: "p-2 rounded-lg bg-amber-50 text-amber-600",
            children: _jsx(Trophy, {
              className: "w-5 h-5"
            })
          })]
        }), _jsxs("div", {
          className: "text-2xl sm:text-3xl font-bold text-slate-900",
          children: [bestScorePct, "%"]
        }), _jsx("p", {
          className: "text-xs text-slate-500 mt-1",
          children: "Your highest test score"
        })]
      })]
    }), subjectPerformance.length > 0 && _jsxs("section", {
      className: "bg-white rounded-xl border border-slate-200 p-5 space-y-4",
      children: [_jsxs("div", {
        children: [_jsx("h2", {
          className: "text-base font-bold text-slate-900",
          children: "Subject-wise Performance"
        }), _jsx("p", {
          className: "text-xs text-slate-500 mt-1",
          children: "Accuracy across your submitted tests"
        })]
      }), _jsx("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
        children: subjectPerformance.map(subject => _jsxs("div", {
          className: "rounded-lg bg-slate-50 p-3",
          children: [_jsxs("div", {
            className: "flex justify-between gap-2 text-xs",
            children: [_jsx("span", {
              className: "font-semibold text-slate-700 truncate",
              children: subject.subjectName
            }), _jsxs("span", {
              className: "font-bold text-slate-900",
              children: [subject.accuracy, "%"]
            })]
          }), _jsx("div", {
            className: "mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden",
            children: _jsx("div", {
              className: "h-full rounded-full bg-blue-600",
              style: {
                width: `${subject.accuracy}%`
              }
            })
          })]
        }, subject.subjectId))
      })]
    }), _jsxs("section", {
      className: "space-y-4",
      children: [_jsxs("div", {
        className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        children: [_jsxs("div", {
          children: [_jsx("h2", {
            className: "text-lg sm:text-xl font-bold text-slate-900",
            children: "Recommended Mock Tests"
          }), _jsx("p", {
            className: "text-xs sm:text-sm text-slate-500",
            children: "Targeted real examination simulations with negative marking & instant analytics"
          })]
        }), _jsx("div", {
          className: "flex items-center gap-2",
          children: _jsxs("button", {
            onClick: () => setActiveTab('browse-exams'),
            className: "text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1",
            children: [_jsxs("span", {
              children: ["View All (", availableExams.length, ")"]
            }), _jsx(ArrowRight, {
              className: "w-4 h-4"
            })]
          })
        })]
      }), _jsxs("div", {
        className: "flex items-center gap-2 pb-1 overflow-x-auto scrollbar-none",
        children: [_jsxs("button", {
          onClick: () => setRecCategoryFilter('all'),
          className: `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${recCategoryFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`,
          children: ["All Tests (", availableExams.length, ")"]
        }), _jsxs("button", {
          onClick: () => setRecCategoryFilter('cat-govt'),
          className: `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${recCategoryFilter === 'cat-govt' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`,
          children: [_jsx(Landmark, {
            className: "w-3.5 h-3.5"
          }), _jsxs("span", {
            children: ["\uD83C\uDFDB\uFE0F Government Exams (", availableExams.filter(e => e.categoryId === 'cat-govt').length, ")"]
          })]
        }), _jsxs("button", {
          onClick: () => setRecCategoryFilter('cat-competitive'),
          className: `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${recCategoryFilter === 'cat-competitive' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`,
          children: [_jsx(GraduationCap, {
            className: "w-3.5 h-3.5"
          }), _jsxs("span", {
            children: ["\uD83C\uDF93 Competitive Exams (", availableExams.filter(e => e.categoryId === 'cat-competitive').length, ")"]
          })]
        }), extraCategories.map(([categoryId, categoryName]) => _jsxs("button", {
          onClick: () => setRecCategoryFilter(categoryId),
          className: `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${recCategoryFilter === categoryId ? 'bg-slate-700 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`,
          children: [categoryName, " (", availableExams.filter(exam => exam.categoryId === categoryId).length, ")"]
        }, categoryId))]
      }), _jsxs("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
        children: [_jsx("input", {
          type: "search",
          value: recSearchQuery,
          onChange: event => setRecSearchQuery(event.target.value),
          placeholder: "Search exams...",
          "aria-label": "Search exams",
          className: "w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        }), _jsxs("select", {
          value: recSubjectFilter,
          onChange: event => setRecSubjectFilter(event.target.value),
          "aria-label": "Filter exams by subject",
          className: "w-full rounded-lg border border-slate-200 px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30",
          children: [_jsx("option", {
            value: "all",
            children: "All subjects"
          }), subjects.map(subject => _jsx("option", {
            value: subject.id,
            children: `${subject.name} - ${exams.find(exam => exam.id === subject.examId)?.title || ''}`
          }, subject.id))]
        })]
      }), _jsx("div", {
        className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
        children: filteredExams.map(exam => {
          const examQuestions = questions.filter(q => q.examId === exam.id);
          const examSubs = subjects.filter(s => s.examId === exam.id);
          const isNoNegative = exam.negativeMarkingRatio === 0;
          return _jsxs("div", {
            id: `exam-card-${exam.id}`,
            className: "bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden relative group",
            children: [_jsx(ExamWatermark, {
              examId: exam.id,
              subcategoryName: exam.subcategoryName,
              opacity: "opacity-[0.09] group-hover:opacity-[0.15] transition-opacity duration-300",
              size: "sm"
            }), _jsxs("div", {
              className: "p-5 relative z-10",
              children: [_jsxs("div", {
                className: "flex items-center justify-between gap-2 mb-2",
                children: [_jsxs("div", {
                  className: "flex items-center gap-1.5 flex-wrap",
                  children: [_jsx("span", {
                    className: `text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${exam.categoryId === 'cat-govt' ? 'text-blue-700 bg-blue-50' : 'text-emerald-700 bg-emerald-50'}`,
                    children: exam.categoryName
                  }), exam.subcategoryName && _jsx("span", {
                    className: "text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded",
                    children: exam.subcategoryName
                  })]
                }), exam.badge && _jsxs("span", {
                  className: "text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1",
                  children: [_jsx(Flame, {
                    className: "w-3 h-3 text-amber-500"
                  }), exam.badge]
                })]
              }), _jsxs("div", {
                className: "flex items-start gap-3 mb-2",
                children: [_jsx("div", {
                  className: "p-1 rounded-lg bg-slate-50 border border-slate-200/80 shrink-0",
                  children: _jsx(ExamLogo, {
                    examId: exam.id,
                    subcategoryName: exam.subcategoryName,
                    size: "xs",
                    className: "w-8 h-8"
                  })
                }), _jsxs("div", {
                  children: [_jsx("div", {
                    className: "text-[9px] font-bold text-slate-400 uppercase tracking-wider line-clamp-1",
                    children: getExamTheme(exam.id, exam.subcategoryName).authorityName
                  }), _jsx("h3", {
                    className: "text-sm sm:text-base font-bold text-slate-900 line-clamp-1",
                    children: exam.title
                  })]
                })]
              }), _jsx("p", {
                className: "text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed",
                children: exam.description
              }), _jsxs("div", {
                className: "grid grid-cols-3 gap-2 py-2.5 px-3 bg-slate-50 rounded-lg text-center text-xs text-slate-600 mb-4",
                children: [_jsxs("div", {
                  children: [_jsx("div", {
                    className: "text-[10px] text-slate-400 font-medium uppercase",
                    children: "Questions"
                  }), _jsxs("div", {
                    className: "font-bold text-slate-900",
                    children: [examQuestions.length || '8+', " Qs"]
                  })]
                }), _jsxs("div", {
                  children: [_jsx("div", {
                    className: "text-[10px] text-slate-400 font-medium uppercase",
                    children: "Duration"
                  }), _jsxs("div", {
                    className: "font-bold text-slate-900",
                    children: [exam.durationMinutes, "m"]
                  })]
                }), _jsxs("div", {
                  children: [_jsx("div", {
                    className: "text-[10px] text-slate-400 font-medium uppercase",
                    children: "Marks"
                  }), _jsx("div", {
                    className: "font-bold text-slate-900",
                    children: exam.totalMarks
                  })]
                })]
              }), _jsxs("div", {
                className: "space-y-1",
                children: [_jsx("div", {
                  className: "text-[11px] font-semibold text-slate-500 uppercase tracking-wide",
                  children: "Included Subjects:"
                }), _jsxs("div", {
                  className: "flex flex-wrap gap-1.5",
                  children: [examSubs.slice(0, 3).map(sub => _jsx("span", {
                    className: "text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md",
                    children: sub.name
                  }, sub.id)), examSubs.length > 3 && _jsxs("span", {
                    className: "text-[11px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md",
                    children: ["+", examSubs.length - 3, " more"]
                  })]
                })]
              })]
            }), _jsxs("div", {
              className: "p-4 bg-slate-50/90 backdrop-blur-xs border-t border-slate-100 flex items-center justify-between gap-3 relative z-10",
              children: [_jsx("span", {
                className: "text-xs",
                children: isNoNegative ? _jsx("span", {
                  className: "text-emerald-600 font-medium",
                  children: "No negative penalty"
                }) : _jsxs("span", {
                  className: "text-slate-500",
                  children: ["Penalty: -", (exam.negativeMarkingRatio * exam.marksPerQuestion).toFixed(2), " marks"]
                })
              }), _jsxs("button", {
                id: `start-exam-btn-${exam.id}`,
                onClick: () => startExam(exam),
                className: "px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs",
                children: [_jsx("span", {
                  children: "Start Test"
                }), _jsx(ArrowRight, {
                  className: "w-3.5 h-3.5"
                })]
              })]
            })]
          }, exam.id);
        })
      })]
    }), _jsxs("section", {
      className: "space-y-4",
      children: [_jsx("div", {
        className: "flex items-center justify-between",
        children: _jsxs("div", {
          children: [_jsx("h2", {
            className: "text-lg sm:text-xl font-bold text-slate-900",
            children: "Recent Test Submissions"
          }), _jsx("p", {
            className: "text-xs sm:text-sm text-slate-500",
            children: "Review mistakes, read in-depth solutions and track progress over time"
          })]
        })
      }), userAttempts.length === 0 ? _jsxs("div", {
        className: "bg-white rounded-xl border border-slate-200 p-8 text-center",
        children: [_jsx("div", {
          className: "w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3",
          children: _jsx(Target, {
            className: "w-6 h-6"
          })
        }), _jsx("h3", {
          className: "text-base font-semibold text-slate-900",
          children: "No mock tests taken yet"
        }), _jsx("p", {
          className: "text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4",
          children: "Select one of the competitive exams above to test your knowledge, manage your exam speed, and analyze strengths."
        }), _jsx("button", {
          onClick: () => startExam(exams[0]),
          className: "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg",
          children: "Start First Mock Test"
        })]
      }) : _jsx("div", {
        className: "bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs",
        children: _jsx("div", {
          className: "overflow-x-auto",
          children: _jsxs("table", {
            className: "w-full text-left text-sm text-slate-600",
            children: [_jsx("thead", {
              className: "bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider",
              children: _jsxs("tr", {
                children: [_jsx("th", {
                  className: "px-5 py-3.5",
                  children: "Exam Title"
                }), _jsx("th", {
                  className: "px-4 py-3.5",
                  children: "Date Attempted"
                }), _jsx("th", {
                  className: "px-4 py-3.5",
                  children: "Score"
                }), _jsx("th", {
                  className: "px-4 py-3.5",
                  children: "Accuracy"
                }), _jsx("th", {
                  className: "px-4 py-3.5",
                  children: "Rank Estimate"
                }), _jsx("th", {
                  className: "px-4 py-3.5",
                  children: "Breakdown"
                }), _jsx("th", {
                  className: "px-5 py-3.5 text-right",
                  children: "Actions"
                })]
              })
            }), _jsx("tbody", {
              className: "divide-y divide-slate-100",
              children: userAttempts.map(attempt => _jsxs("tr", {
                id: `attempt-row-${attempt.id}`,
                className: "hover:bg-slate-50/70 transition-colors",
                children: [_jsxs("td", {
                  className: "px-5 py-4 font-semibold text-slate-900",
                  children: [_jsx("div", {
                    children: attempt.examTitle
                  }), attempt.subjectName && _jsxs("span", {
                    className: "text-[11px] text-blue-600 font-normal",
                    children: ["Subject: ", attempt.subjectName]
                  })]
                }), _jsx("td", {
                  className: "px-4 py-4 text-xs text-slate-500 whitespace-nowrap",
                  children: new Date(attempt.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                }), _jsxs("td", {
                  className: "px-4 py-4 whitespace-nowrap",
                  children: [_jsx("span", {
                    className: "font-bold text-slate-900",
                    children: attempt.score.toFixed(2)
                  }), _jsxs("span", {
                    className: "text-xs text-slate-400",
                    children: [" / ", attempt.maxScore]
                  }), _jsxs("span", {
                    className: "ml-2 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full",
                    children: [attempt.percentage.toFixed(1), "%"]
                  })]
                }), _jsx("td", {
                  className: "px-4 py-4 whitespace-nowrap",
                  children: _jsxs("span", {
                    className: `text-xs font-semibold px-2.5 py-1 rounded-full ${attempt.accuracyPercentage >= 75 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : attempt.accuracyPercentage >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-red-50 text-red-700 border border-red-200'}`,
                    children: [attempt.accuracyPercentage.toFixed(1), "%"]
                  })
                }), _jsx("td", {
                  className: "px-4 py-4 text-xs font-medium text-slate-700 whitespace-nowrap",
                  children: attempt.rankEstimate || `Top ${(100 - attempt.percentileRank).toFixed(0)}%`
                }), _jsx("td", {
                  className: "px-4 py-4 text-xs whitespace-nowrap",
                  children: _jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [_jsxs("span", {
                      className: "flex items-center gap-0.5 text-emerald-600 font-medium",
                      children: [_jsx(CheckCircle2, {
                        className: "w-3.5 h-3.5"
                      }), " ", attempt.correctCount]
                    }), _jsx("span", {
                      className: "text-slate-300",
                      children: "/"
                    }), _jsxs("span", {
                      className: "text-red-500 font-medium",
                      children: [attempt.incorrectCount, " \u2717"]
                    }), _jsx("span", {
                      className: "text-slate-300",
                      children: "/"
                    }), _jsxs("span", {
                      className: "text-slate-400",
                      children: [attempt.skippedCount, " -"]
                    })]
                  })
                }), _jsx("td", {
                  className: "px-5 py-4 text-right whitespace-nowrap",
                  children: _jsx("button", {
                    id: `view-result-btn-${attempt.id}`,
                    onClick: () => viewAttemptResult(attempt),
                    className: "px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors",
                    children: "View Analytics & Solutions"
                  })
                })]
              }, attempt.id))
            })]
          })
        })
      })]
    })]
  });
};
