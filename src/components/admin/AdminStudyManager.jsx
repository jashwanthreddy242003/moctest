import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { BookOpen, Lightbulb, Plus, Trash2 } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { apiFetch } from '../../api';
export const AdminStudyManager = ({
  initialMode
}) => {
  const {
    exams,
    previousPapers,
    tricks
  } = useTestPlatform();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    examId: exams[0]?.id || '',
    paperName: '',
    year: String(new Date().getFullYear()),
    subject: '',
    difficulty: 'Medium',
    topic: '',
    title: '',
    codeWord: '',
    explanation: '',
    example: '',
    notes: ''
  });
  const [message, setMessage] = useState('');
  useEffect(() => setMode(initialMode), [initialMode]);
  const update = (key, value) => setForm(previous => ({
    ...previous,
    [key]: value
  }));
  const save = async event => {
    event.preventDefault();
    setMessage('');
    const endpoint = mode === 'papers' ? '/api/previous-papers' : '/api/tricks';
    const body = mode === 'papers' ? {
      examId: form.examId,
      paperName: form.paperName,
      year: Number(form.year),
      subject: form.subject,
      difficulty: form.difficulty
    } : {
      examId: form.examId,
      subject: form.subject,
      topic: form.topic,
      title: form.title,
      codeWord: form.codeWord,
      explanation: form.explanation,
      example: form.example,
      notes: form.notes
    };
    try {
      const response = await apiFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `Save failed (HTTP ${response.status}).`);
      setMessage('Saved successfully. Refresh the page to reload the new record.');
    } catch (error) {
      setMessage(error.message || 'Could not save record.');
    }
  };
  const remove = async (endpoint, id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      const response = await apiFetch(`${endpoint}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(`Delete failed (HTTP ${response.status}).`);
      window.location.reload();
    } catch (error) {
      setMessage(error.message || 'Could not delete record.');
    }
  };
  return _jsxs("div", {
    className: "space-y-6 pb-12",
    children: [_jsxs("div", {
      className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
      children: [_jsxs("div", {
        children: [_jsx("p", {
          className: "text-xs font-bold uppercase tracking-wider text-blue-600",
          children: "Content management"
        }), _jsx("h1", {
          className: "text-2xl font-bold text-slate-900",
          children: mode === 'papers' ? 'Previous Papers' : 'Tricks & Tips'
        })]
      }), _jsxs("div", {
        className: "flex gap-2",
        children: [_jsxs("button", {
          onClick: () => setMode('papers'),
          className: `px-3 py-2 rounded-lg text-xs font-semibold ${mode === 'papers' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`,
          children: [_jsx(BookOpen, {
            className: "w-3.5 h-3.5 inline mr-1"
          }), "Papers"]
        }), _jsxs("button", {
          onClick: () => setMode('tricks'),
          className: `px-3 py-2 rounded-lg text-xs font-semibold ${mode === 'tricks' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`,
          children: [_jsx(Lightbulb, {
            className: "w-3.5 h-3.5 inline mr-1"
          }), "Tricks"]
        })]
      })]
    }), _jsxs("form", {
      onSubmit: save,
      className: "bg-white border border-slate-200 rounded-2xl p-6 space-y-4",
      children: [_jsxs("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
        children: [_jsxs("label", {
          className: "text-xs font-semibold text-slate-700",
          children: ["Exam", _jsx("select", {
            required: true,
            value: form.examId,
            onChange: e => update('examId', e.target.value),
            className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
            children: exams.map(exam => _jsx("option", {
              value: exam.id,
              children: exam.title
            }, exam.id))
          })]
        }), mode === 'papers' ? _jsxs(_Fragment, {
          children: [_jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Paper name", _jsx("input", {
              required: true,
              value: form.paperName,
              onChange: e => update('paperName', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
              placeholder: "SSC CHSL 2024"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Year", _jsx("input", {
              required: true,
              type: "number",
              value: form.year,
              onChange: e => update('year', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Subject", _jsx("input", {
              value: form.subject,
              onChange: e => update('subject', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Difficulty", _jsxs("select", {
              value: form.difficulty,
              onChange: e => update('difficulty', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
              children: [_jsx("option", {
                children: "Easy"
              }), _jsx("option", {
                children: "Medium"
              }), _jsx("option", {
                children: "Hard"
              })]
            })]
          })]
        }) : _jsxs(_Fragment, {
          children: [_jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Subject", _jsx("input", {
              required: true,
              value: form.subject,
              onChange: e => update('subject', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Topic", _jsx("input", {
              required: true,
              value: form.topic,
              onChange: e => update('topic', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Title", _jsx("input", {
              required: true,
              value: form.title,
              onChange: e => update('title', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Code word / trick", _jsx("input", {
              value: form.codeWord,
              onChange: e => update('codeWord', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal"
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700 sm:col-span-2",
            children: ["Explanation", _jsx("textarea", {
              required: true,
              value: form.explanation,
              onChange: e => update('explanation', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
              rows: 3
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Example", _jsx("textarea", {
              value: form.example,
              onChange: e => update('example', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
              rows: 2
            })]
          }), _jsxs("label", {
            className: "text-xs font-semibold text-slate-700",
            children: ["Notes", _jsx("textarea", {
              value: form.notes,
              onChange: e => update('notes', e.target.value),
              className: "mt-1 w-full border border-slate-200 rounded-xl p-2.5 font-normal",
              rows: 2
            })]
          })]
        })]
      }), _jsxs("button", {
        className: "px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold flex items-center gap-2",
        children: [_jsx(Plus, {
          className: "w-4 h-4"
        }), "Save ", mode === 'papers' ? 'paper' : 'trick']
      }), message && _jsx("p", {
        className: "text-sm text-emerald-700",
        children: message
      })]
    }), _jsx("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-3",
      children: mode === 'papers' ? previousPapers.map(paper => _jsxs("div", {
        className: "bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between",
        children: [_jsxs("div", {
          children: [_jsx("div", {
            className: "font-semibold text-slate-900",
            children: paper.paperName
          }), _jsxs("div", {
            className: "text-xs text-slate-500",
            children: [paper.year, " \u00B7 ", paper.subject || 'All subjects']
          })]
        }), _jsx("button", {
          onClick: () => remove('/api/previous-papers', paper.id),
          className: "p-2 text-slate-400 hover:text-rose-600",
          title: "Delete paper",
          children: _jsx(Trash2, {
            className: "w-4 h-4"
          })
        })]
      }, paper.id)) : tricks.map(trick => _jsxs("div", {
        className: "bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between",
        children: [_jsxs("div", {
          children: [_jsx("div", {
            className: "font-semibold text-slate-900",
            children: trick.title
          }), _jsxs("div", {
            className: "text-xs text-slate-500",
            children: [trick.subject, " \u00B7 ", trick.topic]
          })]
        }), _jsx("button", {
          onClick: () => remove('/api/tricks', trick.id),
          className: "p-2 text-slate-400 hover:text-rose-600",
          title: "Delete trick",
          children: _jsx(Trash2, {
            className: "w-4 h-4"
          })
        })]
      }, trick.id))
    })]
  });
};
