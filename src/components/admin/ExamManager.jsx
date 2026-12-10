import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
export const ExamManager = () => {
    const { exams, subjects, questions, addExam, editExam, deleteExam, addSubject } = useTestPlatform();
    const [isExamModalOpen, setIsExamModalOpen] = useState(false);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [activeExamIdForSub, setActiveExamIdForSub] = useState(exams[0]?.id || '');
    // New Exam Form
    const [examTitle, setExamTitle] = useState('');
    const [examCategoryId, setExamCategoryId] = useState('cat-govt');
    const [examSubcategory, setExamSubcategory] = useState('Staff Selection (SSC)');
    const [examDesc, setExamDesc] = useState('');
    const [examDuration, setExamDuration] = useState(30);
    const [examTotalMarks, setExamTotalMarks] = useState(100);
    const [examNegRatio, setExamNegRatio] = useState(0.25);
    // New Subject Form
    const [subName, setSubName] = useState('');
    const [subDesc, setSubDesc] = useState('');
    const handleSaveExam = async (e) => {
        e.preventDefault();
        if (!examTitle.trim())
            return;
        const categoryName = examCategoryId === 'cat-govt' ? 'Government Exams' : 'Competitive Exams';
        try {
            await addExam({
            title: examTitle.trim(),
            categoryId: examCategoryId,
            categoryName: categoryName,
            subcategoryName: examSubcategory.trim() || undefined,
            description: examDesc.trim() || 'Comprehensive mock test examination.',
            durationMinutes: examDuration,
            totalMarks: examTotalMarks,
            passingMarks: Math.round(examTotalMarks * 0.4),
            negativeMarkingRatio: examNegRatio,
            marksPerQuestion: 2.0,
            difficulty: 'Moderate'
            });
            setIsExamModalOpen(false);
            setExamTitle('');
            setExamDesc('');
        } catch (error) {
            window.alert(error.message || 'Unable to save exam.');
        }
    };
    const handleSaveSubject = async (e) => {
        e.preventDefault();
        if (!subName.trim() || !activeExamIdForSub)
            return;
        try {
            await addSubject({
                examId: activeExamIdForSub,
                name: subName.trim(),
                description: subDesc.trim()
            });
            setIsSubModalOpen(false);
            setSubName('');
            setSubDesc('');
        } catch (error) {
            window.alert(error.message || 'Unable to save subject.');
        }
    };
    return (_jsxs("div", { className: "space-y-6 pb-12", children: [_jsxs("div", { className: "bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md mb-2 inline-block", children: "Curriculum Configuration" }), _jsx("h1", { className: "text-2xl font-bold text-slate-900", children: "Exams & Subjects Architecture" }), _jsx("p", { className: "text-xs text-slate-500 mt-1", children: "Configure competitive exam structures, time allowances, negative marking rules, and sectional subjects." })] }), _jsx("div", { className: "flex items-center gap-2", children: _jsxs("button", { onClick: () => setIsExamModalOpen(true), className: "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all", children: [_jsx(Plus, { className: "w-4 h-4" }), _jsx("span", { children: "Create New Exam" })] }) })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: exams.map(exam => {
                    const examSubs = subjects.filter(s => s.examId === exam.id);
                    const examQuestions = questions.filter(q => q.examId === exam.id);
                    return (_jsxs("div", { className: "bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[11px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded", children: exam.categoryName }), _jsx("h3", { className: "text-base font-bold text-slate-900 mt-1", children: exam.title })] }), _jsx("button", { onClick: () => {
                                            if (window.confirm(`Delete exam "${exam.title}"?`)) {
                                                deleteExam(exam.id).catch(error => window.alert(error.message || 'Unable to delete exam.'));
                                            }
                                        }, className: "p-1.5 text-slate-400 hover:text-rose-600 rounded-lg", title: "Delete Exam", children: _jsx(Trash2, { className: "w-4 h-4" }) })] }), _jsx("p", { className: "text-xs text-slate-600 leading-relaxed", children: exam.description }), _jsxs("div", { className: "grid grid-cols-3 gap-2 py-2.5 px-3 bg-slate-50 rounded-xl text-center text-xs", children: [_jsxs("div", { children: [_jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: "Duration" }), _jsxs("div", { className: "font-bold text-slate-900", children: [exam.durationMinutes, " mins"] })] }), _jsxs("div", { children: [_jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: "Total Marks" }), _jsx("div", { className: "font-bold text-slate-900", children: exam.totalMarks })] }), _jsxs("div", { children: [_jsx("div", { className: "text-[10px] text-slate-400 uppercase", children: "Penalty" }), _jsxs("div", { className: "font-bold text-rose-600", children: [(exam.negativeMarkingRatio * 100).toFixed(0), "%"] })] })] }), _jsxs("div", { className: "space-y-2 pt-2 border-t border-slate-100", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-xs font-bold text-slate-700 uppercase tracking-wider", children: ["Subjects (", examSubs.length, ")"] }), _jsxs("button", { onClick: () => {
                                                    setActiveExamIdForSub(exam.id);
                                                    setIsSubModalOpen(true);
                                                }, className: "text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1", children: [_jsx(Plus, { className: "w-3 h-3" }), _jsx("span", { children: "Add Subject" })] })] }), _jsx("div", { className: "space-y-1.5", children: examSubs.map(sub => {
                                            const subQCount = questions.filter(q => q.subjectId === sub.id).length;
                                            return (_jsxs("div", { className: "p-2 bg-slate-50 rounded-lg flex items-center justify-between text-xs", children: [_jsx("span", { className: "font-semibold text-slate-800", children: sub.name }), _jsxs("span", { className: "text-[11px] text-slate-500 font-medium", children: [subQCount, " Questions"] })] }, sub.id));
                                        }) })] })] }, exam.id));
                }) }), isExamModalOpen && (_jsx("div", { className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in", children: [_jsx("h2", { className: "text-lg font-bold text-slate-900", children: "Create New Competitive Exam" }), _jsxs("form", { onSubmit: handleSaveExam, className: "space-y-3 text-xs", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Exam Title *" }), _jsx("input", { type: "text", placeholder: "e.g. NEET UG Full Mock Test 2026", value: examTitle, onChange: e => setExamTitle(e.target.value), className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl", required: true })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Category *" }), _jsxs("select", { value: examCategoryId, onChange: e => setExamCategoryId(e.target.value), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-xl", children: [_jsx("option", { value: "cat-govt", children: "\uD83C\uDFDB\uFE0F Government Exams" }), _jsx("option", { value: "cat-competitive", children: "\uD83C\uDF93 Competitive Exams" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Subcategory / Group" }), _jsx("input", { type: "text", placeholder: "e.g. UPSC, SSC, Banking, Railways, EAMCET, JEE", value: examSubcategory, onChange: e => setExamSubcategory(e.target.value), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-xl" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Description" }), _jsx("textarea", { rows: 2, placeholder: "Brief synopsis of test syllabus...", value: examDesc, onChange: e => setExamDesc(e.target.value), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-xl" })] }), _jsxs("div", { className: "grid grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Duration (Mins)" }), _jsx("input", { type: "number", value: examDuration, onChange: e => setExamDuration(Number(e.target.value)), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg" })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Total Marks" }), _jsx("input", { type: "number", value: examTotalMarks, onChange: e => setExamTotalMarks(Number(e.target.value)), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg" })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Negative Marking" }), _jsxs("select", { value: examNegRatio, onChange: e => setExamNegRatio(Number(e.target.value)), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-lg", children: [_jsx("option", { value: 0, children: "None (0% penalty)" }), _jsx("option", { value: 0.25, children: "1/4 (25% penalty)" }), _jsx("option", { value: 0.333, children: "1/3 (33.3% penalty)" })] })] })] }), _jsxs("div", { className: "pt-3 border-t border-slate-100 flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => setIsExamModalOpen(false), className: "px-4 py-2 border rounded-xl text-slate-600 font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl", children: "Save Exam" })] })] })] }) })), isSubModalOpen && (_jsx("div", { className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in", children: [_jsx("h2", { className: "text-lg font-bold text-slate-900", children: "Add Subject to Exam" }), _jsxs("form", { onSubmit: handleSaveSubject, className: "space-y-3 text-xs", children: [_jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Subject / Section Name *" }), _jsx("input", { type: "text", placeholder: "e.g. Current Affairs, Organic Chemistry, Logic", value: subName, onChange: e => setSubName(e.target.value), className: "w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl", required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "block font-semibold text-slate-700 mb-1", children: "Description (Optional)" }), _jsx("input", { type: "text", placeholder: "e.g. High-weightage topics", value: subDesc, onChange: e => setSubDesc(e.target.value), className: "w-full p-2 bg-slate-50 border border-slate-200 rounded-xl" })] }), _jsxs("div", { className: "pt-3 border-t border-slate-100 flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => setIsSubModalOpen(false), className: "px-4 py-2 border rounded-xl text-slate-600 font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl", children: "Add Subject" })] })] })] }) }))] }));
};
