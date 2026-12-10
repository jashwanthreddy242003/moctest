import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Save, WandSparkles } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { apiFetch } from '../../api';
import { getExamDurationMinutes } from '../../utils/examDuration';
export const SmartTestCreator = () => {
  const {
    exams,
    subjects,
    questions
  } = useTestPlatform();
  const [name, setName] = useState('');
  const [examId, setExamId] = useState(exams[0]?.id || '');
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [easy, setEasy] = useState(0);
  const [medium, setMedium] = useState(0);
  const [hard, setHard] = useState(0);
  const [source, setSource] = useState('Practice');
  const [randomize, setRandomize] = useState(true);
  const [message, setMessage] = useState('');
  const examSubjects = subjects.filter(subject => subject.examId === examId);
  const examQuestions = questions.filter(question => question.examId === examId);
  const topics = Array.from(new Set(examQuestions.map(question => question.topicName).filter(Boolean)));
  const total = easy + medium + hard;
  const availability = useMemo(() => ({
    Easy: examQuestions.filter(q => q.difficulty === 'Easy').length,
    Medium: examQuestions.filter(q => q.difficulty === 'Medium').length,
    Hard: examQuestions.filter(q => q.difficulty === 'Hard').length
  }), [examQuestions]);
  const warnings = [easy > availability.Easy ? `Easy needs ${easy}, but only ${availability.Easy} are available.` : '', medium > availability.Medium ? `Medium needs ${medium}, but only ${availability.Medium} are available.` : '', hard > availability.Hard ? `Hard needs ${hard}, but only ${availability.Hard} are available.` : ''].filter(Boolean);
  const toggle = (items, value, setter) => setter(items.includes(value) ? items.filter(item => item !== value) : [...items, value]);
  const save = async event => {
    event.preventDefault();
    setMessage('');
    if (!name.trim() || total < 1 || warnings.length) return;
    try {
      const response = await apiFetch('/api/tests/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          examId,
          subjects: selectedSubjects,
          topics: selectedTopics,
          questionCount: total,
          difficultyDistribution: {
            Easy: easy,
            Medium: medium,
            Hard: hard
          },
          source,
          randomizeQuestions: randomize
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `Save failed (HTTP ${response.status}).`);
      setMessage(`Saved. Duration is locked to ${data.durationMinutes} minutes.`);
    } catch (error) {
      setMessage(error.message || 'Could not save test.');
    }
  };
  return _jsxs("div", {
    className: "space-y-6 pb-12",
    children: [_jsxs("div", {
      className: "bg-slate-900 text-white rounded-2xl p-6",
      children: [_jsxs("div", {
        className: "flex items-center gap-3",
        children: [_jsx("div", {
          className: "p-2 rounded-xl bg-amber-400 text-slate-950",
          children: _jsx(WandSparkles, {
            className: "w-5 h-5"
          })
        }), _jsxs("div", {
          children: [_jsx("p", {
            className: "text-xs uppercase tracking-wider text-amber-300 font-bold",
            children: "Admin builder"
          }), _jsx("h1", {
            className: "text-2xl font-bold",
            children: "Smart Test Creator"
          })]
        })]
      }), _jsx("p", {
        className: "text-sm text-slate-300 mt-3",
        children: "Select the pool and difficulty mix. The backend calculates duration from the final question count."
      })]
    }), _jsxs("form", {
      onSubmit: save,
      className: "bg-white border border-slate-200 rounded-2xl p-6 space-y-6",
      children: [_jsxs("div", {
        className: "grid grid-cols-1 md:grid-cols-2 gap-4",
        children: [_jsxs("label", {
          className: "text-sm font-semibold text-slate-700",
          children: ["Test name", _jsx("input", {
            required: true,
            value: name,
            onChange: e => setName(e.target.value),
            className: "mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal",
            placeholder: "SBI Clerk Full Mock Test 1"
          })]
        }), _jsxs("label", {
          className: "text-sm font-semibold text-slate-700",
          children: ["Exam", _jsx("select", {
            value: examId,
            onChange: e => {
              setExamId(e.target.value);
              setSelectedSubjects([]);
              setSelectedTopics([]);
            },
            className: "mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal",
            children: exams.map(exam => _jsx("option", {
              value: exam.id,
              children: exam.title
            }, exam.id))
          })]
        })]
      }), _jsxs("fieldset", {
        children: [_jsx("legend", {
          className: "text-sm font-semibold text-slate-700",
          children: "Subjects and available questions"
        }), _jsx("div", {
          className: "mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2",
          children: examSubjects.map(subject => {
            const count = examQuestions.filter(q => q.subjectId === subject.id).length;
            return _jsxs("label", {
              className: "flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-sm",
              children: [_jsxs("span", {
                children: [_jsx("input", {
                  type: "checkbox",
                  checked: selectedSubjects.includes(subject.id),
                  onChange: () => toggle(selectedSubjects, subject.id, setSelectedSubjects),
                  className: "mr-2"
                }), subject.name]
              }), _jsx("span", {
                className: "text-xs text-slate-500",
                children: count
              })]
            }, subject.id);
          })
        })]
      }), _jsxs("fieldset", {
        children: [_jsx("legend", {
          className: "text-sm font-semibold text-slate-700",
          children: "Topics"
        }), _jsx("div", {
          className: "mt-2 flex flex-wrap gap-2",
          children: topics.length ? topics.map(topic => _jsxs("label", {
            className: "rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs",
            children: [_jsx("input", {
              type: "checkbox",
              checked: selectedTopics.includes(topic),
              onChange: () => toggle(selectedTopics, topic, setSelectedTopics),
              className: "mr-1.5"
            }), topic]
          }, topic)) : _jsx("span", {
            className: "text-xs text-slate-500",
            children: "No topic metadata is available for this exam yet."
          })
        })]
      }), _jsxs("fieldset", {
        children: [_jsx("legend", {
          className: "text-sm font-semibold text-slate-700",
          children: "Difficulty distribution"
        }), _jsx("div", {
          className: "mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3",
          children: [['Easy', easy, setEasy, availability.Easy], ['Medium', medium, setMedium, availability.Medium], ['Hard', hard, setHard, availability.Hard]].map(([label, value, setter, available]) => _jsxs("label", {
            className: "text-xs font-semibold text-slate-600",
            children: [label, " ", _jsxs("span", {
              className: "font-normal text-slate-400",
              children: ["(", available, " available)"]
            }), _jsx("input", {
              type: "number",
              min: "0",
              value: value,
              onChange: e => setter(Math.max(0, Number(e.target.value) || 0)),
              className: "mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
            })]
          }, label))
        })]
      }), _jsxs("div", {
        className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
        children: [_jsxs("label", {
          className: "text-sm font-semibold text-slate-700",
          children: ["Source", _jsxs("select", {
            value: source,
            onChange: e => setSource(e.target.value),
            className: "mt-1 w-full rounded-xl border border-slate-200 p-2.5 font-normal",
            children: [_jsx("option", {
              children: "Practice"
            }), _jsx("option", {
              children: "Previous Paper"
            }), _jsx("option", {
              children: "Custom"
            })]
          })]
        }), _jsxs("label", {
          className: "flex items-center gap-2 text-sm font-semibold text-slate-700 sm:pt-7",
          children: [_jsx("input", {
            type: "checkbox",
            checked: randomize,
            onChange: e => setRandomize(e.target.checked)
          }), "Randomize questions"]
        }), _jsxs("div", {
          className: "rounded-xl bg-blue-50 p-3 text-sm text-blue-800 flex items-center gap-2",
          children: [_jsx(Clock, {
            className: "w-4 h-4"
          }), _jsxs("span", {
            children: [total, " questions = ", _jsxs("strong", {
            children: [getExamDurationMinutes(total), " minutes"]
            })]
          })]
        })]
      }), warnings.length > 0 && _jsxs("div", {
        className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 flex gap-2",
        children: [_jsx(AlertTriangle, {
          className: "w-4 h-4 shrink-0"
        }), _jsx("div", {
          children: warnings.map(warning => _jsx("div", {
            children: warning
          }, warning))
        })]
      }), message && _jsxs("div", {
        className: "rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 flex gap-2",
        children: [_jsx(CheckCircle2, {
          className: "w-4 h-4"
        }), message]
      }), _jsxs("button", {
        disabled: !name.trim() || total < 1 || warnings.length > 0,
        className: "px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:bg-slate-200 disabled:text-slate-400 flex items-center gap-2",
        children: [_jsx(Save, {
          className: "w-4 h-4"
        }), "Save Smart Test"]
      })]
    })]
  });
};
