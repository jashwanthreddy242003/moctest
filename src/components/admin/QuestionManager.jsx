import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit2, Database, AlertCircle } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
export const QuestionManager = () => {
    const { questions, exams, subjects, addQuestion, editQuestion, deleteQuestion } = useTestPlatform();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedExamFilter, setSelectedExamFilter] = useState('all');
    const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('all');
    const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState('all');
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    // Form Fields
    const [formExamId, setFormExamId] = useState(exams[0]?.id || '');
    const [formSubjectId, setFormSubjectId] = useState('');
    const [formQuestionText, setFormQuestionText] = useState('');
    const [formOptionA, setFormOptionA] = useState('');
    const [formOptionB, setFormOptionB] = useState('');
    const [formOptionC, setFormOptionC] = useState('');
    const [formOptionD, setFormOptionD] = useState('');
    const [formCorrectIndex, setFormCorrectIndex] = useState(0);
    const [formExplanation, setFormExplanation] = useState('');
    const [formDifficulty, setFormDifficulty] = useState('Medium');
    const [formMarks, setFormMarks] = useState(2.0);
    const [formNegativeMarks, setFormNegativeMarks] = useState(0.66);
    const [formError, setFormError] = useState('');
    // Update available subjects when exam changes in form
    const availableFormSubjects = subjects.filter(s => s.examId === formExamId);
    const resetForm = () => {
        setEditingQuestionId(null);
        setFormExamId(exams[0]?.id || '');
        setFormSubjectId(subjects.find(s => s.examId === (exams[0]?.id || ''))?.id || '');
        setFormQuestionText('');
        setFormOptionA('');
        setFormOptionB('');
        setFormOptionC('');
        setFormOptionD('');
        setFormCorrectIndex(0);
        setFormExplanation('');
        setFormDifficulty('Medium');
        setFormMarks(2.0);
        setFormNegativeMarks(0.66);
        setFormError('');
    };
    const handleOpenAddModal = () => {
        resetForm();
        setIsModalOpen(true);
    };
    const handleOpenEditModal = (q) => {
        setEditingQuestionId(q.id);
        setFormExamId(q.examId);
        setFormSubjectId(q.subjectId);
        setFormQuestionText(q.questionText);
        setFormOptionA(q.options[0] || '');
        setFormOptionB(q.options[1] || '');
        setFormOptionC(q.options[2] || '');
        setFormOptionD(q.options[3] || '');
        setFormCorrectIndex(q.correctAnswerIndex);
        setFormExplanation(q.explanation);
        setFormDifficulty(q.difficulty);
        setFormMarks(q.marks);
        setFormNegativeMarks(q.negativeMarks);
        setFormError('');
        setIsModalOpen(true);
    };
    const handleSaveQuestion = async (e) => {
        e.preventDefault();
        if (!formQuestionText.trim()) {
            setFormError('Please enter the question text.');
            return;
        }
        if (!formOptionA.trim() || !formOptionB.trim() || !formOptionC.trim() || !formOptionD.trim()) {
            setFormError('All 4 options (A, B, C, D) are required.');
            return;
        }
        if (!formSubjectId) {
            setFormError('Please select a subject.');
            return;
        }
        const payload = {
            examId: formExamId,
            subjectId: formSubjectId,
            questionText: formQuestionText.trim(),
            options: [formOptionA.trim(), formOptionB.trim(), formOptionC.trim(), formOptionD.trim()],
            correctAnswerIndex: formCorrectIndex,
            explanation: formExplanation.trim(),
            difficulty: formDifficulty,
            marks: Number(formMarks),
            negativeMarks: Number(formNegativeMarks)
        };
        try {
            if (editingQuestionId) {
                await editQuestion(editingQuestionId, payload);
            }
            else {
                await addQuestion(payload);
            }
            setIsModalOpen(false);
            resetForm();
        } catch (error) {
            setFormError(error.message || 'Unable to save question.');
        }
    };
    // Filter questions list
    const filteredQuestions = questions.filter(q => {
        const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.explanation.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesExam = selectedExamFilter === 'all' || q.examId === selectedExamFilter;
        const matchesSubject = selectedSubjectFilter === 'all' || q.subjectId === selectedSubjectFilter;
        const matchesDifficulty = selectedDifficultyFilter === 'all' || q.difficulty === selectedDifficultyFilter;
        return matchesSearch && matchesExam && matchesSubject && matchesDifficulty;
    });
    return (_jsxs("div", { className: "space-y-6 pb-12", children: [_jsxs("div", { className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md mb-2 inline-block", children: "Question Bank Repository" }), _jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "Manage Examination Questions" }), _jsx("p", { className: "text-xs text-slate-500 mt-1", children: "Maintain high quality multiple-choice problems with step-by-step solutions and exact mark values." })] }), _jsxs("button", { id: "add-question-btn", onClick: handleOpenAddModal, className: "px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 self-start sm:self-auto transition-all", children: [_jsx(Plus, { className: "w-4 h-4" }), _jsx("span", { children: "Add New Question" })] })] }), _jsxs("div", { className: "bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), _jsx("input", { type: "text", placeholder: "Search questions or keywords...", value: searchQuery, onChange: e => setSearchQuery(e.target.value), className: "w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" })] }), _jsxs("select", { value: selectedExamFilter, onChange: e => setSelectedExamFilter(e.target.value), className: "px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none", children: [_jsxs("option", { value: "all", children: ["All Exams (", exams.length, ")"] }), exams.map(exam => (_jsx("option", { value: exam.id, children: exam.title }, exam.id)))] }), _jsxs("select", { value: selectedSubjectFilter, onChange: e => setSelectedSubjectFilter(e.target.value), className: "px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none", children: [_jsxs("option", { value: "all", children: ["All Subjects (", subjects.length, ")"] }), subjects.map(sub => (_jsx("option", { value: sub.id, children: sub.name }, sub.id)))] }), _jsxs("select", { value: selectedDifficultyFilter, onChange: e => setSelectedDifficultyFilter(e.target.value), className: "px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none", children: [_jsx("option", { value: "all", children: "All Difficulties" }), _jsx("option", { value: "Easy", children: "Easy" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "Hard", children: "Hard" })] })] }), _jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden", children: [_jsx("div", { className: "p-4 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium", children: _jsxs("span", { children: ["Showing ", filteredQuestions.length, " of ", questions.length, " questions"] }) }), filteredQuestions.length === 0 ? (_jsxs("div", { className: "p-12 text-center text-slate-400", children: [_jsx(Database, { className: "w-10 h-10 mx-auto mb-2 text-slate-300" }), _jsx("div", { className: "text-sm font-semibold text-slate-600", children: "No questions match your filter" }), _jsx("p", { className: "text-xs text-slate-400 mt-1", children: "Try relaxing your search terms or click \"Add New Question\"." })] })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-xs text-slate-600", children: [_jsx("thead", { className: "bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3.5 w-12", children: "#" }), _jsx("th", { className: "px-4 py-3.5", children: "Question & Key Information" }), _jsx("th", { className: "px-4 py-3.5", children: "Subject / Exam" }), _jsx("th", { className: "px-3 py-3.5", children: "Difficulty" }), _jsx("th", { className: "px-3 py-3.5", children: "Marks" }), _jsx("th", { className: "px-4 py-3.5 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: filteredQuestions.map((q, idx) => {
                                        const exam = exams.find(e => e.id === q.examId);
                                        const sub = subjects.find(s => s.id === q.subjectId);
                                        const correctLetter = String.fromCharCode(65 + q.correctAnswerIndex);
                                        return (_jsxs("tr", { id: `q-row-${q.id}`, className: "hover:bg-slate-50/70 transition-colors", children: [_jsx("td", { className: "px-4 py-4 font-mono font-bold text-slate-400", children: idx + 1 }), _jsxs("td", { className: "px-4 py-4 max-w-md", children: [_jsx("div", { className: "font-semibold text-slate-900 line-clamp-2", children: q.questionText }), _jsx("div", { className: "mt-1 flex items-center gap-2 text-[11px] text-slate-500", children: _jsxs("span", { className: "font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded", children: ["Ans: ", correctLetter, " (", q.options[q.correctAnswerIndex], ")"] }) })] }), _jsxs("td", { className: "px-4 py-4 whitespace-nowrap", children: [_jsx("div", { className: "font-semibold text-slate-800", children: sub?.name || 'General' }), _jsx("div", { className: "text-[11px] text-slate-400", children: exam?.title || 'Competitive' })] }), _jsx("td", { className: "px-3 py-4 whitespace-nowrap", children: _jsx("span", { className: `px-2 py-0.5 rounded-full text-[11px] font-semibold ${q.difficulty === 'Hard'
                                                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                            : q.difficulty === 'Easy'
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-amber-50 text-amber-700 border border-amber-200'}`, children: q.difficulty }) }), _jsxs("td", { className: "px-3 py-4 whitespace-nowrap text-slate-700", children: [_jsxs("span", { className: "font-bold text-emerald-600", children: ["+", q.marks] }), " / ", _jsxs("span", { className: "font-bold text-rose-600", children: ["-", q.negativeMarks] })] }), _jsx("td", { className: "px-4 py-4 text-right whitespace-nowrap", children: _jsxs("div", { className: "flex items-center justify-end gap-1.5", children: [_jsx("button", { id: `edit-q-btn-${q.id}`, onClick: () => handleOpenEditModal(q), className: "p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors", title: "Edit question", children: _jsx(Edit2, { className: "w-4 h-4" }) }), _jsx("button", { id: `delete-q-btn-${q.id}`, onClick: () => {
                                                                    if (window.confirm('Are you sure you want to delete this question?')) {
                                                                        deleteQuestion(q.id).catch(error => window.alert(error.message || 'Unable to delete question.'));
                                                                    }
                                                                }, className: "p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors", title: "Delete question", children: _jsx(Trash2, { className: "w-4 h-4" }) })] }) })] }, q.id));
                                    }) })] }) }))] }), isModalOpen && (_jsx("div", { className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-slate-100 pb-3", children: [_jsx("h2", { className: "text-lg font-bold text-slate-900", children: editingQuestionId ? 'Edit Question' : 'Add New Question to Bank' }), _jsx("button", { onClick: () => setIsModalOpen(false), className: "text-slate-400 hover:text-slate-600 p-1", children: "\u2715" })] }), formError && (_jsxs("div", { className: "p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2", children: [_jsx(AlertCircle, { className: "w-4 h-4 shrink-0" }), _jsx("span", { children: formError })] })), _jsxs("form", { onSubmit: handleSaveQuestion, className: "space-y-4 text-xs", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Target Exam *" }), _jsx("select", { value: formExamId, onChange: e => {
                                                        setFormExamId(e.target.value);
                                                        const matchingSubs = subjects.filter(s => s.examId === e.target.value);
                                                        if (matchingSubs[0])
                                                            setFormSubjectId(matchingSubs[0].id);
                                                    }, className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20", children: exams.map(ex => (_jsx("option", { value: ex.id, children: ex.title }, ex.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Subject / Section *" }), _jsx("select", { value: formSubjectId, onChange: e => setFormSubjectId(e.target.value), className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20", children: availableFormSubjects.map(sub => (_jsx("option", { value: sub.id, children: sub.name }, sub.id))) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Question Text *" }), _jsx("textarea", { rows: 3, placeholder: "Enter the full question or problem statement...", value: formQuestionText, onChange: e => setFormQuestionText(e.target.value), className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900" })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "font-semibold text-slate-700", children: "Answer Options & Correct Key *" }), _jsx("span", { className: "text-[11px] text-slate-400", children: "Select radio button next to correct option" })] }), [
                                            { label: 'A', value: formOptionA, setter: setFormOptionA, idx: 0 },
                                            { label: 'B', value: formOptionB, setter: setFormOptionB, idx: 1 },
                                            { label: 'C', value: formOptionC, setter: setFormOptionC, idx: 2 },
                                            { label: 'D', value: formOptionD, setter: setFormOptionD, idx: 3 }
                                        ].map(opt => (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { type: "radio", name: "correctOptionRadio", checked: formCorrectIndex === opt.idx, onChange: () => setFormCorrectIndex(opt.idx), className: "w-4 h-4 text-blue-600 focus:ring-blue-500", id: `radio-opt-${opt.label}` }), _jsx("span", { className: "w-6 h-6 rounded-md bg-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0", children: opt.label }), _jsx("input", { type: "text", placeholder: `Option ${opt.label} text`, value: opt.value, onChange: e => opt.setter(e.target.value), className: "flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900" })] }, opt.idx)))] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Detailed Explanation & Solution" }), _jsx("textarea", { rows: 3, placeholder: "Provide step-by-step reasoning or mathematical proof for student review...", value: formExplanation, onChange: e => setFormExplanation(e.target.value), className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" })] }), _jsxs("div", { className: "grid grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Difficulty" }), _jsxs("select", { value: formDifficulty, onChange: e => setFormDifficulty(e.target.value), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg", children: [_jsx("option", { value: "Easy", children: "Easy" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "Hard", children: "Hard" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Marks Awarded (+)" }), _jsx("input", { type: "number", step: "0.5", value: formMarks, onChange: e => setFormMarks(Number(e.target.value)), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold" })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Negative Penalty (-)" }), _jsx("input", { type: "number", step: "0.01", value: formNegativeMarks, onChange: e => setFormNegativeMarks(Number(e.target.value)), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-rose-600 font-bold" })] })] }), _jsxs("div", { className: "pt-3 border-t border-slate-100 flex items-center justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => setIsModalOpen(false), className: "px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold", children: "Cancel" }), _jsx("button", { id: "submit-question-form-btn", type: "submit", className: "px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs", children: editingQuestionId ? 'Update Question' : 'Save to Question Bank' })] })] })] }) }))] }));
};
