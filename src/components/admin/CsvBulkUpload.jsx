import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import confetti from 'canvas-confetti';
import { Upload, Download, FileText, CheckCircle2, XCircle, Database, ArrowRight, Sparkles, Eye, Copy, Check, BookOpen, ChevronDown, Info, Building2 } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
import { SAMPLE_CSV_CONTENT } from '../../data/initialData';
import { ExamLogo, getExamTheme } from '../common/ExamLogos';
import { MySQLStatusCard } from './MySQLStatusCard';
export const CsvBulkUpload = () => {
  const {
    exams,
    subjects,
    questions,
    bulkAddQuestions,
    setActiveTab
  } = useTestPlatform();
  // Selected Target Exam state (default to first exam or auto)
  const [selectedTargetExamId, setSelectedTargetExamId] = useState(exams[0]?.id || 'auto');
  const [forceTargetExam, setForceTargetExam] = useState(true);
  // File and preview states
  const [csvFile, setCsvFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importSuccessCount, setImportSuccessCount] = useState(null);
  const [parseError, setParseError] = useState('');
  const [copiedText, setCopiedText] = useState(null);
  const [isDirectoryModalOpen, setIsDirectoryModalOpen] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [showFormatGuide, setShowFormatGuide] = useState(false);
  const fileInputRef = useRef(null);
  // Selected Target Exam object & respective subjects
  const currentTargetExam = exams.find(e => e.id === selectedTargetExamId) || null;
  const currentExamSubjects = currentTargetExam ? subjects.filter(s => s.examId === currentTargetExam.id) : [];
  // Copy helper with temporary state
  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label || text);
    setTimeout(() => setCopiedText(null), 2500);
  };
  // Generate customized CSV template for a specific exam with all its real subjects pre-populated
  const generateExamCsvContent = exam => {
    const examSubjects = subjects.filter(s => s.examId === exam.id);
    const headers = 'questionText,optionA,optionB,optionC,optionD,correctOption,explanation,subjectName,examName,difficulty,marks,negativeMarks';
    const negativeMarkVal = (exam.marksPerQuestion * exam.negativeMarkingRatio).toFixed(2);
    const marksVal = exam.marksPerQuestion.toFixed(1);
    const sampleRows = examSubjects.map((sub, idx) => {
      return `"${idx + 1}. Sample conceptual question for ${sub.name.replace(/"/g, '""')}?","Option Alpha statement","Option Beta statement","Option Gamma statement","Option Delta statement","A","Comprehensive step-by-step verified explanation for ${sub.name.replace(/"/g, '""')}.","${sub.name.replace(/"/g, '""')}","${exam.title.replace(/"/g, '""')}","Medium",${marksVal},${negativeMarkVal}`;
    });
    if (sampleRows.length === 0) {
      sampleRows.push(`"Sample conceptual question for ${exam.title.replace(/"/g, '""')}?","Option Alpha","Option Beta","Option Gamma","Option Delta","A","Detailed verified solution.","General Section","${exam.title.replace(/"/g, '""')}","Medium",${marksVal},${negativeMarkVal}`);
    }
    return [headers, ...sampleRows].join('\n');
  };
  // Download custom CSV template for chosen exam
  const handleDownloadCustomExamCsv = exam => {
    const csvContent = generateExamCsvContent(exam);
    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanSlug = exam.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 30);
    link.setAttribute('download', `template_${cleanSlug}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  // Download default/universal sample CSV template
  const handleDownloadSampleCsv = () => {
    if (currentTargetExam) {
      handleDownloadCustomExamCsv(currentTargetExam);
    } else {
      const blob = new Blob([SAMPLE_CSV_CONTENT], {
        type: 'text/csv;charset=utf-8;'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'mocktest_questions_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  // Helper to process raw CSV string
  const processCsvContent = csvString => {
    setIsProcessing(true);
    setParseError('');
    setImportSuccessCount(null);
    Papa.parse(csvString, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: results => {
        const rows = [];
        results.data.forEach((row, index) => {
          const rowNum = index + 2; // header is row 1
          const errors = [];
          const warnings = [];
          const questionText = (row.questionText || row.question_text || row.question || row.Question || '').trim();
          const optionA = (row.optionA || row.OptionA || row.option_a || row.A || '').trim();
          const optionB = (row.optionB || row.OptionB || row.option_b || row.B || '').trim();
          const optionC = (row.optionC || row.OptionC || row.option_c || row.C || '').trim();
          const optionD = (row.optionD || row.OptionD || row.option_d || row.D || '').trim();
          let correctOption = (row.correctOption || row.CorrectOption || row.correct_option || row.correct_answer || row.correct_answer_index || row.Answer || '').toString().trim().toUpperCase();
          if (['0', '1', '2', '3'].includes(correctOption)) {
            correctOption = ['A', 'B', 'C', 'D'][Number(correctOption)];
          }
          const explanation = (row.explanation || row.Explanation || '').trim();
          // Determine Exam Name (either forced by selected target exam or read from CSV)
          let examName = (row.examName || row.Exam || row.exam || '').trim();
          if (forceTargetExam && currentTargetExam) {
            examName = currentTargetExam.title;
          } else if (!examName && currentTargetExam) {
            examName = currentTargetExam.title;
          } else if (!examName) {
            examName = exams[0]?.title || 'General Competitive Exam';
          }
          // Resolve Exam Object
          const resolvedExam = forceTargetExam && currentTargetExam ? currentTargetExam : exams.find(e => e.title.toLowerCase().includes(examName.toLowerCase()) || examName.toLowerCase().includes(e.title.toLowerCase())) || currentTargetExam || exams[0];
          // Get registered subjects for this resolved exam
          const validSubjectsForExam = subjects.filter(s => s.examId === resolvedExam?.id);
          const subjectName = (row.subjectName || row.Subject || row.subject || validSubjectsForExam[0]?.name || 'General Studies').trim();
          const difficulty = (row.difficulty || 'Medium').trim();
          const marks = row.marks ? parseFloat(row.marks) : resolvedExam?.marksPerQuestion || 2.0;
          const negativeMarks = row.negativeMarks !== undefined && row.negativeMarks !== '' ? parseFloat(row.negativeMarks) : resolvedExam ? parseFloat((resolvedExam.marksPerQuestion * resolvedExam.negativeMarkingRatio).toFixed(2)) : 0.66;
          if (!questionText) {
            errors.push('Question statement is missing.');
          }
          if (!optionA || !optionB || !optionC || !optionD) {
            errors.push('All 4 options (Option A, B, C, D) must be provided.');
          }
          const validKeys = ['A', 'B', 'C', 'D', '1', '2', '3', '4'];
          if (!validKeys.includes(correctOption)) {
            errors.push(`Invalid correct option "${correctOption}". Must be A, B, C, or D.`);
          }
          // Check if subject matches existing subject of this exam
          const matchedSubjectObj = validSubjectsForExam.find(s => s.name.toLowerCase() === subjectName.toLowerCase());
          if (!matchedSubjectObj) {
            warnings.push(`"${subjectName}" is not currently in ${resolvedExam.title} subjects list. It will be registered as a new subject automatically.`);
          }
          if (!explanation) {
            warnings.push('No pedagogical explanation provided.');
          }
          rows.push({
            rowNumber: rowNum,
            questionText,
            optionA,
            optionB,
            optionC,
            optionD,
            correctOption,
            explanation,
            subjectName,
            examName,
            difficulty,
            marks: isNaN(marks) ? 2.0 : marks,
            negativeMarks: isNaN(negativeMarks) ? 0.66 : negativeMarks,
            isValid: errors.length === 0,
            errors,
            warnings,
            resolvedExamId: resolvedExam?.id,
            resolvedSubjectId: matchedSubjectObj?.id
          });
        });
        setParsedRows(rows);
        setIsProcessing(false);
      },
      error: err => {
        setParseError(`CSV Parsing error: ${err.message}`);
        setIsProcessing(false);
      }
    });
  };
  // Handle file select or drop
  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      const reader = new FileReader();
      reader.onload = event => {
        const text = event.target?.result;
        processCsvContent(text);
      };
      reader.readAsText(file);
    }
  };
  // Load sample for selected exam
  const handleLoadDemoSampleForExam = () => {
    if (currentTargetExam) {
      const csv = generateExamCsvContent(currentTargetExam);
      processCsvContent(csv);
    } else {
      processCsvContent(SAMPLE_CSV_CONTENT);
    }
  };
  // Allow admin to re-map subject directly in the preview row
  const handleRemapSubjectInRow = (rowIndex, newSubjectId) => {
    setParsedRows(prev => prev.map((row, idx) => {
      if (idx !== rowIndex) return row;
      const targetSub = subjects.find(s => s.id === newSubjectId);
      if (!targetSub) return row;
      return {
        ...row,
        subjectName: targetSub.name,
        resolvedSubjectId: targetSub.id,
        warnings: row.warnings.filter(w => !w.includes('is not currently in'))
      };
    }));
  };
  // Upload valid rows to Database
  const handleUploadToDatabase = async () => {
    const validRows = parsedRows.filter(r => r.isValid);
    if (validRows.length === 0) return;
    setIsProcessing(true);
    setParseError('');
    setImportSuccessCount(null);
    try {
      const payload = {
        questions: validRows.map(row => ({
          examId: row.resolvedExamId,
          subjectId: row.resolvedSubjectId,
          questionText: row.questionText,
          optionA: row.optionA,
          optionB: row.optionB,
          optionC: row.optionC,
          optionD: row.optionD,
          correctOption: row.correctOption,
          explanation: row.explanation || 'Verified solution added via bulk CSV upload.',
          subjectName: row.subjectName,
          examName: row.examName,
          difficulty: row.difficulty || 'Medium',
          marks: Number(row.marks) || 1,
          negativeMarks: Number(row.negativeMarks) || 0.33
        }))
      };
      const count = await bulkAddQuestions(payload.questions);
      setImportSuccessCount(count);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: {
          y: 0.6
        }
      });
    } catch (error) {
      console.error('CSV database upload error:', error);
      setParseError(error instanceof Error ? error.message : 'Failed to upload questions to database.');
    } finally {
      setIsProcessing(false);
    }
  };
  const validCount = parsedRows.filter(r => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;
  const CSV_HEADER_STRING = 'questionText,optionA,optionB,optionC,optionD,correctOption,explanation,subjectName,examName,difficulty,marks,negativeMarks';
  return _jsxs("div", {
    className: "space-y-6 pb-16",
    children: [_jsxs("div", {
      className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4",
      children: [_jsxs("div", {
        children: [_jsxs("div", {
          className: "flex items-center gap-2 mb-2",
          children: [_jsxs("span", {
            className: "text-xs font-extrabold text-emerald-700 uppercase tracking-wider bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1.5",
            children: [_jsx(Database, {
              className: "w-3.5 h-3.5"
            }), " Database Ingestion Engine"]
          }), _jsx("span", {
            className: "text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md",
            children: "CSV Schema v2.0"
          })]
        }), _jsx("h1", {
          className: "text-2xl font-extrabold text-slate-900",
          children: "CSV Bulk Question Upload"
        }), _jsx("p", {
          className: "text-xs text-slate-500 mt-1",
          children: "Specify the exam, verify respective subjects, and ingest clean questions directly into the database."
        })]
      }), _jsxs("div", {
        className: "flex items-center gap-2 flex-wrap",
        children: [_jsxs("button", {
          id: "view-exams-directory-btn",
          onClick: () => setIsDirectoryModalOpen(true),
          className: "px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs",
          children: [_jsx(BookOpen, {
            className: "w-4 h-4 text-blue-600"
          }), _jsx("span", {
            children: "Exams & Subjects Directory"
          })]
        }), _jsxs("button", {
          id: "download-sample-csv-btn",
          onClick: handleDownloadSampleCsv,
          className: "px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs",
          children: [_jsx(Download, {
            className: "w-4 h-4"
          }), _jsx("span", {
            children: "Download CSV Template"
          })]
        }), _jsxs("button", {
          id: "load-sample-csv-btn",
          onClick: handleLoadDemoSampleForExam,
          className: "px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center gap-1.5 transition-colors",
          children: [_jsx(Sparkles, {
            className: "w-4 h-4 text-indigo-600"
          }), _jsx("span", {
            children: "Load Demo Data"
          })]
        })]
      })]
    }), _jsxs("div", {
      id: "target-exam-subject-verifier",
      className: "bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden",
      children: [_jsx("div", {
        className: "p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-blue-50/40 to-slate-50",
        children: _jsxs("div", {
          className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
          children: [_jsxs("div", {
            className: "space-y-1.5 max-w-xl",
            children: [_jsxs("label", {
              className: "text-xs font-bold text-slate-800 flex items-center gap-1.5",
              children: [_jsx(Building2, {
                className: "w-4 h-4 text-blue-600"
              }), _jsx("span", {
                children: "Select Target Exam for Upload / Template:"
              })]
            }), _jsxs("div", {
              className: "flex items-center gap-3",
              children: [_jsxs("select", {
                id: "target-exam-select",
                value: selectedTargetExamId,
                onChange: e => setSelectedTargetExamId(e.target.value),
                className: "bg-white border border-slate-300 text-slate-900 text-sm font-bold rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-80 shadow-xs",
                children: [_jsx("option", {
                  value: "auto",
                  children: "\u26A1 Auto-detect Exam from CSV 'examName' column"
                }), exams.map(ex => _jsxs("option", {
                  value: ex.id,
                  children: [ex.title, " (", ex.subcategoryName || ex.categoryName, ")"]
                }, ex.id))]
              }), currentTargetExam && _jsx("div", {
                className: "p-1 rounded-xl bg-white border border-slate-200 shadow-xs shrink-0 hidden sm:flex items-center justify-center",
                children: _jsx(ExamLogo, {
                  examId: currentTargetExam.id,
                  subcategoryName: currentTargetExam.subcategoryName,
                  size: "xs",
                  className: "w-9 h-9"
                })
              })]
            })]
          }), currentTargetExam && _jsxs("div", {
            className: "flex flex-col sm:flex-row sm:items-center gap-3",
            children: [_jsxs("label", {
              className: "flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 font-semibold shadow-xs",
              children: [_jsx("input", {
                type: "checkbox",
                checked: forceTargetExam,
                onChange: e => setForceTargetExam(e.target.checked),
                className: "w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              }), _jsx("span", {
                children: "Assign all uploaded questions to this Exam"
              })]
            }), _jsxs("button", {
              onClick: () => handleDownloadCustomExamCsv(currentTargetExam),
              className: "px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all",
              children: [_jsx(Download, {
                className: "w-3.5 h-3.5"
              }), _jsx("span", {
                children: "Download Custom CSV for this Exam"
              })]
            })]
          })]
        })
      }), currentTargetExam ? _jsxs("div", {
        className: "p-5 sm:p-6 space-y-3",
        children: [_jsxs("div", {
          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsxs("span", {
              className: "text-xs font-extrabold uppercase tracking-wider text-slate-500",
              children: ["Respective Registered Subjects (", currentExamSubjects.length, "):"]
            }), _jsx("span", {
              className: "text-[11px] text-slate-400",
              children: "(Click any subject chip to copy its exact name for your CSV)"
            })]
          }), _jsxs("div", {
            className: "text-[11px] text-blue-700 font-semibold bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200/60 inline-flex items-center gap-1",
            children: [_jsx(Info, {
              className: "w-3.5 h-3.5"
            }), _jsxs("span", {
              children: ["Marking: +", currentTargetExam.marksPerQuestion, " | Penalty: -", (currentTargetExam.marksPerQuestion * currentTargetExam.negativeMarkingRatio).toFixed(2)]
            })]
          })]
        }), _jsx("div", {
          className: "flex flex-wrap gap-2 pt-1",
          children: currentExamSubjects.length > 0 ? currentExamSubjects.map(sub => {
            const subQuestionCount = questions.filter(q => q.subjectId === sub.id).length;
            const isCopied = copiedText === sub.name;
            return _jsxs("button", {
              onClick: () => handleCopy(sub.name, sub.name),
              className: `group px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all ${isCopied ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-xs' : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-blue-400 text-slate-800 shadow-2xs'}`,
              title: `Click to copy "${sub.name}" to clipboard`,
              children: [_jsx("span", {
                className: "font-bold text-slate-900",
                children: sub.name
              }), _jsxs("span", {
                className: "text-[10px] px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-500 group-hover:border-blue-200",
                children: [subQuestionCount, " Qs"]
              }), isCopied ? _jsx(Check, {
                className: "w-3.5 h-3.5 text-emerald-600"
              }) : _jsx(Copy, {
                className: "w-3 h-3 text-slate-400 group-hover:text-blue-600 transition-colors"
              })]
            }, sub.id);
          }) : _jsx("div", {
            className: "text-xs text-amber-600 italic",
            children: "No subjects registered yet for this exam. Any subject named in your CSV will be automatically created!"
          })
        }), copiedText && _jsxs("div", {
          className: "text-[11px] text-emerald-700 font-bold flex items-center gap-1 animate-in fade-in",
          children: [_jsx(Check, {
            className: "w-3.5 h-3.5"
          }), _jsxs("span", {
            children: ["Copied \"", copiedText, "\" to clipboard! Paste it into the ", _jsx("code", {
              children: "subjectName"
            }), " column of your CSV."]
          })]
        })]
      }) : _jsxs("div", {
        className: "p-5 text-xs text-slate-600 bg-slate-50",
        children: [_jsx("strong", {
          children: "Auto-detection Mode:"
        }), " The uploader will read the ", _jsx("code", {
          children: "examName"
        }), " and ", _jsx("code", {
          children: "subjectName"
        }), " columns from each row in your CSV."]
      })]
    }), _jsx(MySQLStatusCard, {}), _jsxs("div", {
      className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4",
      children: [_jsxs("div", {
        className: "flex items-center justify-between",
        children: [_jsxs("div", {
          className: "flex items-center gap-2",
          children: [_jsx(FileText, {
            className: "w-4 h-4 text-blue-600"
          }), _jsx("h2", {
            className: "text-sm font-bold text-slate-900",
            children: "Proper CSV Columns & Formatting Rules"
          })]
        }), _jsxs("div", {
          className: "flex items-center gap-2",
          children: [_jsxs("button", {
            onClick: () => handleCopy(CSV_HEADER_STRING, 'header'),
            className: "px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors",
            children: [copiedText === 'header' ? _jsx(Check, {
              className: "w-3.5 h-3.5 text-emerald-600"
            }) : _jsx(Copy, {
              className: "w-3.5 h-3.5"
            }), _jsx("span", {
              children: copiedText === 'header' ? 'Copied Header!' : 'Copy Header Row'
            })]
          }), _jsxs("button", {
            onClick: () => setShowFormatGuide(!showFormatGuide),
            className: "text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1",
            children: [_jsx("span", {
              children: showFormatGuide ? 'Hide Details' : 'View Column Details'
            }), _jsx(ChevronDown, {
              className: `w-3.5 h-3.5 transition-transform ${showFormatGuide ? 'rotate-180' : ''}`
            })]
          })]
        })]
      }), _jsx("div", {
        className: "bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-xs overflow-x-auto select-all border border-slate-800",
        children: CSV_HEADER_STRING
      }), showFormatGuide && _jsx("div", {
        className: "overflow-x-auto pt-2",
        children: _jsxs("table", {
          className: "w-full text-xs text-left text-slate-600",
          children: [_jsx("thead", {
            className: "bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase text-[10px]",
            children: _jsxs("tr", {
              children: [_jsx("th", {
                className: "px-3 py-2",
                children: "Column Name"
              }), _jsx("th", {
                className: "px-3 py-2",
                children: "Required?"
              }), _jsx("th", {
                className: "px-3 py-2",
                children: "Accepted Values / Description"
              }), _jsx("th", {
                className: "px-3 py-2",
                children: "Example"
              })]
            })
          }), _jsxs("tbody", {
            className: "divide-y divide-slate-100",
            children: [_jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "questionText"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: ["Full text of the question. Wrap in double quotes ", _jsx("code", {
                  children: "\"...\""
                }), " if it contains commas."]
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"What is the SI unit of Electric Capacitance?\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "optionA"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "First multiple choice alternative."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"Ohm\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "optionB"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "Second multiple choice alternative."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"Farad\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "optionC"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "Third multiple choice alternative."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"Henry\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "optionD"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "Fourth multiple choice alternative."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"Siemens\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "correctOption"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: ["Correct answer key. Must be ", _jsx("strong", {
                  children: "A, B, C, or D"
                }), " (or 1, 2, 3, 4)."]
              }), _jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-emerald-700",
                children: "B"
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "subjectName"
              }), _jsx("td", {
                className: "px-3 py-2 text-rose-600 font-bold",
                children: "Yes"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: ["Respective subject from the chosen exam (e.g. ", _jsx("code", {
                  children: "Mathematics"
                }), ", ", _jsx("code", {
                  children: "Physics"
                }), ")."]
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "TS EAMCET Physics"
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "examName"
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500 font-medium",
                children: "Recommended"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "Target exam title. If you chose a Target Exam above with \"Assign all rows\", this can be blank."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "RRB NTPC (CBT-1) Full Mock Test"
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "explanation"
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500 font-medium",
                children: "Recommended"
              }), _jsx("td", {
                className: "px-3 py-2",
                children: "Comprehensive step-by-step solution shown to students during test review."
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "\"The SI unit of capacitance is Farad (F).\""
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "difficulty"
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500 font-medium",
                children: "Optional"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: [_jsx("code", {
                  children: "Easy"
                }), ", ", _jsx("code", {
                  children: "Medium"
                }), ", or ", _jsx("code", {
                  children: "Hard"
                }), " (Default: Medium)."]
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "Medium"
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "marks"
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500 font-medium",
                children: "Optional"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: ["Marks for correct answer (e.g. ", _jsx("code", {
                  children: "1.0"
                }), ", ", _jsx("code", {
                  children: "2.0"
                }), ", ", _jsx("code", {
                  children: "4.0"
                }), ")."]
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "1.0"
              })]
            }), _jsxs("tr", {
              children: [_jsx("td", {
                className: "px-3 py-2 font-mono font-bold text-blue-700",
                children: "negativeMarks"
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500 font-medium",
                children: "Optional"
              }), _jsxs("td", {
                className: "px-3 py-2",
                children: ["Negative penalty for incorrect answer (e.g. ", _jsx("code", {
                  children: "0.33"
                }), ", ", _jsx("code", {
                  children: "0.66"
                }), ", ", _jsx("code", {
                  children: "0.0"
                }), ")."]
              }), _jsx("td", {
                className: "px-3 py-2 text-slate-500",
                children: "0.33"
              })]
            })]
          })]
        })
      })]
    }), importSuccessCount !== null && _jsxs("div", {
      id: "csv-import-success-banner",
      className: "p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in",
      children: [_jsxs("div", {
        className: "flex items-center gap-3",
        children: [_jsx("div", {
          className: "w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0",
          children: _jsx(CheckCircle2, {
            className: "w-6 h-6"
          })
        }), _jsxs("div", {
          children: [_jsx("h3", {
            className: "text-sm font-bold text-emerald-950",
            children: "Successfully Ingested to Database!"
          }), _jsxs("p", {
            className: "text-xs text-emerald-700 mt-0.5",
            children: [importSuccessCount, " valid competitive questions were processed and linked to their respective exam and subject schemas."]
          })]
        })]
      }), _jsxs("div", {
        className: "flex items-center gap-2",
        children: [_jsxs("button", {
          onClick: () => setActiveTab('admin-questions'),
          className: "px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5",
          children: [_jsx("span", {
            children: "View in Question Bank"
          }), _jsx(ArrowRight, {
            className: "w-4 h-4"
          })]
        }), _jsx("button", {
          onClick: () => setActiveTab('browse-exams'),
          className: "px-4 py-2 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold rounded-xl shadow-xs",
          children: "Try Test as Student"
        })]
      })]
    }), _jsxs("div", {
      onClick: () => fileInputRef.current?.click(),
      onDragOver: e => e.preventDefault(),
      onDrop: e => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) {
          setCsvFile(file);
          const reader = new FileReader();
          reader.onload = evt => processCsvContent(evt.target?.result);
          reader.readAsText(file);
        }
      },
      className: "bg-white rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/20 p-8 text-center cursor-pointer transition-all space-y-3",
      children: [_jsx("input", {
        type: "file",
        ref: fileInputRef,
        accept: ".csv,text/csv",
        onChange: handleFileChange,
        className: "hidden"
      }), _jsx("div", {
        className: "w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto",
        children: _jsx(Upload, {
          className: "w-6 h-6"
        })
      }), _jsxs("div", {
        children: [_jsx("div", {
          className: "text-sm font-bold text-slate-800",
          children: csvFile ? `Selected File: ${csvFile.name}` : 'Click to browse or drag & drop your prepared CSV file'
        }), _jsxs("p", {
          className: "text-xs text-slate-400 mt-1",
          children: ["Accepts UTF-8 encoded .csv files with header row: ", _jsx("code", {
            children: "questionText, optionA, optionB, optionC, optionD, correctOption, explanation, subjectName, examName"
          })]
        })]
      })]
    }), parseError && _jsxs("div", {
      className: "p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2",
      children: [_jsx(XCircle, {
        className: "w-4 h-4 shrink-0"
      }), _jsx("span", {
        children: parseError
      })]
    }), parsedRows.length > 0 && _jsxs("div", {
      className: "bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4",
      children: [_jsxs("div", {
        className: "p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
        children: [_jsxs("div", {
          children: [_jsxs("h2", {
            className: "text-base font-bold text-slate-900 flex items-center gap-2",
            children: [_jsx(Eye, {
              className: "w-5 h-5 text-blue-600"
            }), _jsx("span", {
              children: "CSV Reading & Subject Verification Preview"
            })]
          }), _jsxs("div", {
            className: "flex items-center gap-3 mt-1 text-xs",
            children: [_jsxs("span", {
              className: "text-slate-500",
              children: ["Total Rows: ", _jsx("strong", {
                children: parsedRows.length
              })]
            }), _jsxs("span", {
              className: "text-emerald-600 font-semibold flex items-center gap-1",
              children: [_jsx(CheckCircle2, {
                className: "w-3.5 h-3.5"
              }), " ", validCount, " Ready to Import"]
            }), invalidCount > 0 && _jsxs("span", {
              className: "text-rose-600 font-semibold flex items-center gap-1",
              children: [_jsx(XCircle, {
                className: "w-3.5 h-3.5"
              }), " ", invalidCount, " Invalid (Fix before import)"]
            })]
          })]
        }), _jsxs("button", {
          id: "upload-to-database-btn",
          onClick: handleUploadToDatabase,
          disabled: validCount === 0,
          className: "px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center gap-2",
          children: [_jsx(Database, {
            className: "w-4 h-4"
          }), _jsxs("span", {
            children: ["Upload to Database (", validCount, " Questions)"]
          })]
        })]
      }), _jsx("div", {
        className: "overflow-x-auto",
        children: _jsxs("table", {
          className: "w-full text-left text-xs text-slate-600",
          children: [_jsx("thead", {
            className: "bg-slate-50 border-y border-slate-200 uppercase font-semibold text-slate-500",
            children: _jsxs("tr", {
              children: [_jsx("th", {
                className: "px-4 py-3",
                children: "Row"
              }), _jsx("th", {
                className: "px-4 py-3",
                children: "Status"
              }), _jsx("th", {
                className: "px-4 py-3 max-w-xs",
                children: "Question & Target Exam"
              }), _jsx("th", {
                className: "px-3 py-3",
                children: "Options"
              }), _jsx("th", {
                className: "px-3 py-3",
                children: "Key"
              }), _jsx("th", {
                className: "px-4 py-3",
                children: "Respective Subject"
              }), _jsx("th", {
                className: "px-4 py-3",
                children: "Verification / Notes"
              })]
            })
          }), _jsx("tbody", {
            className: "divide-y divide-slate-100",
            children: parsedRows.map((row, idx) => {
              const resolvedExam = exams.find(e => e.id === row.resolvedExamId) || exams.find(e => e.title.toLowerCase().includes(row.examName.toLowerCase())) || currentTargetExam || exams[0];
              const examSubs = subjects.filter(s => s.examId === resolvedExam?.id);
              const isSubjectRegistered = examSubs.some(s => s.name.toLowerCase() === row.subjectName.toLowerCase());
              return _jsxs("tr", {
                className: row.isValid ? 'hover:bg-slate-50/70' : 'bg-rose-50/40',
                children: [_jsxs("td", {
                  className: "px-4 py-3 font-mono font-bold text-slate-400",
                  children: ["#", row.rowNumber]
                }), _jsx("td", {
                  className: "px-4 py-3 whitespace-nowrap",
                  children: row.isValid ? _jsxs("span", {
                    className: "px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1",
                    children: [_jsx(CheckCircle2, {
                      className: "w-3 h-3"
                    }), " Valid"]
                  }) : _jsxs("span", {
                    className: "px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1",
                    children: [_jsx(XCircle, {
                      className: "w-3 h-3"
                    }), " Invalid"]
                  })
                }), _jsxs("td", {
                  className: "px-4 py-3 max-w-xs",
                  children: [_jsx("div", {
                    className: "font-semibold text-slate-900 line-clamp-2",
                    children: row.questionText || '<Missing Question>'
                  }), _jsxs("div", {
                    className: "text-[11px] text-blue-600 font-semibold mt-0.5 flex items-center gap-1",
                    children: [_jsx("span", {
                      children: "Exam:"
                    }), _jsx("span", {
                      className: "truncate",
                      children: row.examName
                    })]
                  })]
                }), _jsxs("td", {
                  className: "px-3 py-3 text-[11px] whitespace-nowrap",
                  children: [_jsxs("div", {
                    className: "text-slate-600 truncate max-w-[140px]",
                    children: ["A: ", row.optionA]
                  }), _jsxs("div", {
                    className: "text-slate-600 truncate max-w-[140px]",
                    children: ["B: ", row.optionB]
                  })]
                }), _jsx("td", {
                  className: "px-3 py-3 whitespace-nowrap font-bold text-slate-900",
                  children: _jsx("span", {
                    className: "bg-slate-100 px-2.5 py-1 rounded-lg text-blue-700 font-mono border border-slate-200",
                    children: row.correctOption
                  })
                }), _jsx("td", {
                  className: "px-4 py-3 whitespace-nowrap",
                  children: _jsxs("div", {
                    className: "space-y-1",
                    children: [_jsxs("div", {
                      className: "font-bold text-slate-900 flex items-center gap-1.5",
                      children: [_jsx("span", {
                        children: row.subjectName
                      }), isSubjectRegistered ? _jsx("span", {
                        className: "text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-bold",
                        title: "Matches an official subject of this exam",
                        children: "\u2713 Verified"
                      }) : _jsx("span", {
                        className: "text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 font-bold",
                        title: "Will create a new subject under this exam",
                        children: "+ New Subject"
                      })]
                    }), examSubs.length > 0 && _jsxs("div", {
                      className: "flex items-center gap-1 text-[11px]",
                      children: [_jsx("span", {
                        className: "text-slate-400",
                        children: "Remap:"
                      }), _jsxs("select", {
                        value: row.resolvedSubjectId || '',
                        onChange: e => handleRemapSubjectInRow(idx, e.target.value),
                        className: "text-[11px] bg-white border border-slate-200 rounded px-1.5 py-0.5 text-slate-700 font-medium",
                        children: [_jsxs("option", {
                          value: "",
                          children: ["Keep \"", row.subjectName, "\""]
                        }), examSubs.map(s => _jsx("option", {
                          value: s.id,
                          children: s.name
                        }, s.id))]
                      })]
                    })]
                  })
                }), _jsx("td", {
                  className: "px-4 py-3 text-[11px]",
                  children: row.errors.length > 0 ? _jsx("div", {
                    className: "text-rose-600 font-medium",
                    children: row.errors.join('; ')
                  }) : row.warnings.length > 0 ? _jsx("div", {
                    className: "text-amber-600 font-medium",
                    children: row.warnings.join('; ')
                  }) : _jsx("span", {
                    className: "text-emerald-600 font-medium",
                    children: "All columns & subject verified"
                  })
                })]
              }, row.rowNumber);
            })
          })]
        })
      })]
    }), isDirectoryModalOpen && _jsx("div", {
      className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4",
      children: _jsxs("div", {
        className: "bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200 max-h-[85vh] flex flex-col",
        children: [_jsxs("div", {
          className: "flex items-start justify-between border-b border-slate-100 pb-3",
          children: [_jsxs("div", {
            children: [_jsxs("h2", {
              className: "text-lg font-bold text-slate-900 flex items-center gap-2",
              children: [_jsx(BookOpen, {
                className: "w-5 h-5 text-blue-600"
              }), _jsx("span", {
                children: "Platform Exams & Respective Subjects Reference"
              })]
            }), _jsx("p", {
              className: "text-xs text-slate-500 mt-0.5",
              children: "Reference the exact official titles and subjects for your CSV preparation."
            })]
          }), _jsx("button", {
            onClick: () => setIsDirectoryModalOpen(false),
            className: "p-1 text-slate-400 hover:text-slate-700 rounded-lg",
            children: "\u2715"
          })]
        }), _jsx("input", {
          type: "text",
          placeholder: "Search exam or subject name (e.g. RRB, EAMCET, Polity, Mathematics)...",
          value: directorySearch,
          onChange: e => setDirectorySearch(e.target.value),
          className: "w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        }), _jsx("div", {
          className: "overflow-y-auto flex-1 space-y-4 pr-1",
          children: exams.filter(ex => {
            const matchExam = ex.title.toLowerCase().includes(directorySearch.toLowerCase()) || ex.categoryName.toLowerCase().includes(directorySearch.toLowerCase()) || ex.subcategoryName.toLowerCase().includes(directorySearch.toLowerCase());
            const matchSubject = subjects.some(s => s.examId === ex.id && s.name.toLowerCase().includes(directorySearch.toLowerCase()));
            return matchExam || matchSubject;
          }).map(exam => {
            const examSubs = subjects.filter(s => s.examId === exam.id);
            const theme = getExamTheme(exam.id, exam.subcategoryName);
            return _jsxs("div", {
              className: "p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 space-y-3",
              children: [_jsxs("div", {
                className: "flex items-center justify-between gap-3",
                children: [_jsxs("div", {
                  className: "flex items-center gap-3",
                  children: [_jsx(ExamLogo, {
                    examId: exam.id,
                    subcategoryName: exam.subcategoryName,
                    size: "sm"
                  }), _jsxs("div", {
                    children: [_jsx("div", {
                      className: "text-[10px] font-bold text-amber-800 uppercase tracking-wider",
                      children: theme.authorityName
                    }), _jsx("h3", {
                      className: "text-sm font-bold text-slate-900",
                      children: exam.title
                    }), _jsxs("div", {
                      className: "text-[11px] text-slate-500",
                      children: [exam.categoryName, " \u2022 ", exam.subcategoryName, " \u2022 ", exam.durationMinutes, " mins \u2022 ", exam.totalMarks, " marks"]
                    })]
                  })]
                }), _jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [_jsx("button", {
                    onClick: () => {
                      setSelectedTargetExamId(exam.id);
                      setForceTargetExam(true);
                      setIsDirectoryModalOpen(false);
                    },
                    className: "px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg transition-colors",
                    children: "Select as Target"
                  }), _jsx("button", {
                    onClick: () => handleDownloadCustomExamCsv(exam),
                    className: "p-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg",
                    title: "Download CSV Template for this Exam",
                    children: _jsx(Download, {
                      className: "w-4 h-4"
                    })
                  })]
                })]
              }), _jsxs("div", {
                children: [_jsxs("div", {
                  className: "text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5",
                  children: ["Respective Subjects (", examSubs.length, "):"]
                }), _jsx("div", {
                  className: "flex flex-wrap gap-1.5",
                  children: examSubs.map(s => {
                    const isCopied = copiedText === s.name;
                    return _jsxs("button", {
                      onClick: () => handleCopy(s.name, s.name),
                      className: "px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 font-medium flex items-center gap-1.5 hover:border-blue-400",
                      title: "Click to copy subject name",
                      children: [_jsx("span", {
                        children: s.name
                      }), isCopied ? _jsx(Check, {
                        className: "w-3 h-3 text-emerald-600"
                      }) : _jsx(Copy, {
                        className: "w-3 h-3 text-slate-400"
                      })]
                    }, s.id);
                  })
                })]
              })]
            }, exam.id);
          })
        }), _jsx("div", {
          className: "border-t border-slate-100 pt-3 flex justify-end",
          children: _jsx("button", {
            onClick: () => setIsDirectoryModalOpen(false),
            className: "px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl",
            children: "Close Directory"
          })
        })]
      })
    })]
  });
};
