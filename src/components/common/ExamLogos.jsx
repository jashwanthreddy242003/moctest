import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
export const getExamTheme = (examId, subcategoryName) => {
    const id = examId.toLowerCase();
    const sub = (subcategoryName || '').toLowerCase();
    // 1. UPSC
    if (id.includes('upsc') || sub.includes('upsc')) {
        return {
            authorityName: 'Union Public Service Commission',
            regionalSubtitle: 'संघ लोक सेवा आयोग • Government of India',
            primaryColor: '#7c1d1d', // Maroon
            secondaryColor: '#d97706', // Gold
            badgeBg: 'bg-rose-900 text-amber-300',
            badgeText: 'UPSC IAS/IPS',
            borderAccent: 'border-rose-800',
            watermarkOpacity: 0.05
        };
    }
    // 2. SSC (CGL, CHSL, MTS)
    if (id.includes('ssc') || sub.includes('staff selection') || sub.includes('ssc')) {
        return {
            authorityName: 'Staff Selection Commission',
            regionalSubtitle: 'कर्मचारी चयन आयोग • Govt of India',
            primaryColor: '#b91c1c', // Crimson Red
            secondaryColor: '#f59e0b', // Amber Gold
            badgeBg: 'bg-red-700 text-white',
            badgeText: 'SSC Official',
            borderAccent: 'border-red-700',
            watermarkOpacity: 0.05
        };
    }
    // 3. SBI Banking
    if (id.includes('sbi') || (sub.includes('banking') && id.includes('sbi'))) {
        return {
            authorityName: 'State Bank of India',
            regionalSubtitle: 'भारतीय स्टेट बैंक • Central Recruitment Board',
            primaryColor: '#0284c7', // SBI Blue
            secondaryColor: '#0369a1',
            badgeBg: 'bg-[#0072bc] text-white',
            badgeText: 'State Bank of India',
            borderAccent: 'border-[#0072bc]',
            watermarkOpacity: 0.06
        };
    }
    // 4. IBPS Banking
    if (id.includes('ibps') || sub.includes('banking')) {
        return {
            authorityName: 'Institute of Banking Personnel Selection',
            regionalSubtitle: 'बैंकिंग कार्मिक चयन संस्थान • IBPS CRP',
            primaryColor: '#047857', // IBPS Green
            secondaryColor: '#1e3a8a', // Deep Blue
            badgeBg: 'bg-emerald-800 text-emerald-100',
            badgeText: 'IBPS Cadre',
            borderAccent: 'border-emerald-700',
            watermarkOpacity: 0.05
        };
    }
    // 5. Railways (RRB NTPC, Group D)
    if (id.includes('rrb') || id.includes('railway') || sub.includes('railway')) {
        return {
            authorityName: 'Railway Recruitment Board',
            regionalSubtitle: 'भारतीय रेल • Ministry of Railways',
            primaryColor: '#1e3a8a', // Railways Navy
            secondaryColor: '#dc2626', // Red
            badgeBg: 'bg-blue-900 text-amber-300',
            badgeText: 'Indian Railways',
            borderAccent: 'border-blue-900',
            watermarkOpacity: 0.05
        };
    }
    // 6. Police & Defence
    if (id.includes('police') || id.includes('defence') || sub.includes('police') || sub.includes('defence')) {
        return {
            authorityName: 'Police & Defence Recruitment Services',
            regionalSubtitle: 'NDA • CDS • Police SI & Constable Cadre',
            primaryColor: '#1e293b', // Slate Navy
            secondaryColor: '#eab308', // Gold
            badgeBg: 'bg-slate-900 text-amber-400',
            badgeText: 'Uniform Services',
            borderAccent: 'border-slate-800',
            watermarkOpacity: 0.05
        };
    }
    // 7. State PSC (TSPSC & APPSC)
    if (id.includes('state-psc') || sub.includes('state')) {
        return {
            authorityName: 'Telangana & Andhra Pradesh PSC',
            regionalSubtitle: 'తెలంగాణ & ఆంధ్రప్రదేశ్ పబ్లిక్ సర్వీస్ కమిషన్',
            primaryColor: '#065f46', // Deep Green
            secondaryColor: '#d97706', // Gold
            badgeBg: 'bg-teal-900 text-amber-300',
            badgeText: 'TSPSC & APPSC',
            borderAccent: 'border-teal-800',
            watermarkOpacity: 0.06
        };
    }
    // 8. TS EAMCET
    if (id.includes('ts-eamcet') || sub.includes('ts eamcet')) {
        return {
            authorityName: 'TS EAMCET (TSCHE & JNTUH)',
            regionalSubtitle: 'తెలంగాణ ఇంజనీరింగ్ & అగ్రికల్చర్ ప్రవేశ పరీక్ష',
            primaryColor: '#0f766e', // Teal
            secondaryColor: '#0284c7', // Cyan
            badgeBg: 'bg-teal-800 text-white',
            badgeText: 'TSCHE Official',
            borderAccent: 'border-teal-700',
            watermarkOpacity: 0.06
        };
    }
    // 9. AP EAMCET
    if (id.includes('ap-eamcet') || sub.includes('ap eamcet')) {
        return {
            authorityName: 'AP EAPCET (APSCHE & JNTUK)',
            regionalSubtitle: 'ఆంధ్రప్రదేశ్ ఇంజనీరింగ్ & ఫార్మసీ ప్రవేశ పరీక్ష',
            primaryColor: '#1d4ed8', // Royal Blue
            secondaryColor: '#d97706', // Gold
            badgeBg: 'bg-blue-800 text-amber-200',
            badgeText: 'APSCHE Official',
            borderAccent: 'border-blue-800',
            watermarkOpacity: 0.06
        };
    }
    // 10. JEE Main
    if (id.includes('jee-main') || sub.includes('jee main')) {
        return {
            authorityName: 'National Testing Agency (NTA)',
            regionalSubtitle: 'JEE (Main) • Joint Entrance Examination',
            primaryColor: '#0369a1', // NTA Blue
            secondaryColor: '#ea580c', // Saffron Orange
            badgeBg: 'bg-sky-900 text-orange-300',
            badgeText: 'NTA JEE Main',
            borderAccent: 'border-sky-800',
            watermarkOpacity: 0.05
        };
    }
    // 11. JEE Advanced
    if (id.includes('jee-advanced') || sub.includes('jee advanced')) {
        return {
            authorityName: 'Indian Institutes of Technology (IIT)',
            regionalSubtitle: 'JEE (Advanced) • Joint Admission Board',
            primaryColor: '#0f172a', // Deep IIT Slate
            secondaryColor: '#f59e0b', // Amber Gold
            badgeBg: 'bg-slate-950 text-amber-400',
            badgeText: 'IIT Admissions',
            borderAccent: 'border-slate-900',
            watermarkOpacity: 0.06
        };
    }
    // 12. NEET (UG)
    if (id.includes('neet') || sub.includes('neet')) {
        return {
            authorityName: 'National Testing Agency (NTA) - NEET (UG)',
            regionalSubtitle: 'National Eligibility Cum Entrance Test (Medical)',
            primaryColor: '#047857', // Medical Green
            secondaryColor: '#0284c7', // Medical Blue
            badgeBg: 'bg-emerald-900 text-teal-200',
            badgeText: 'NEET Medical',
            borderAccent: 'border-emerald-800',
            watermarkOpacity: 0.06
        };
    }
    // Default / Fallback
    return {
        authorityName: 'National Examination Board',
        regionalSubtitle: 'Competitive Mock Test Center',
        primaryColor: '#1e3a8a',
        secondaryColor: '#0284c7',
        badgeBg: 'bg-blue-900 text-white',
        badgeText: 'All India Test',
        borderAccent: 'border-blue-800',
        watermarkOpacity: 0.05
    };
};
export const ExamLogo = ({ examId, subcategoryName, size = 'md', className = '' }) => {
    const id = examId.toLowerCase();
    const sub = (subcategoryName || '').toLowerCase();
    const sizePixels = {
        xs: 28,
        sm: 38,
        md: 48,
        lg: 64,
        xl: 84
    }[size];
    // 1. UPSC (Ashoka 4-Lions Capital, Rays, Burgundy & Gold Seal)
    if (id.includes('upsc') || sub.includes('upsc')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "UPSC Official Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#581c1c", stroke: "#d97706", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "43", fill: "#7f1d1d", stroke: "#fef3c7", strokeWidth: "1", strokeDasharray: "2 2" }), _jsx("path", { d: "M50 8 L50 16 M50 84 L50 92 M8 50 L16 50 M84 50 L92 50 M20 20 L26 26 M74 74 L80 80 M20 80 L26 74 M74 26 L80 20", stroke: "#f59e0b", strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.6" }), _jsxs("g", { fill: "#fef08a", children: [_jsx("path", { d: "M44 28 C44 24 56 24 56 28 C57 32 55 36 50 38 C45 36 43 32 44 28 Z" }), _jsx("path", { d: "M37 32 C34 29 41 26 44 30 C43 34 39 36 37 32 Z" }), _jsx("path", { d: "M63 32 C66 29 59 26 56 30 C57 34 61 36 63 32 Z" }), _jsx("path", { d: "M43 40 L57 40 L55 56 L45 56 Z", fill: "#fde047" }), _jsx("circle", { cx: "50", cy: "59", r: "4.5", fill: "#ca8a04", stroke: "#fef08a", strokeWidth: "1" }), _jsx("path", { d: "M40 65 L60 65 L62 68 L38 68 Z", fill: "#ca8a04" })] }), _jsx("rect", { x: "25", y: "71", width: "50", height: "8.5", rx: "3", fill: "#451a03", stroke: "#f59e0b", strokeWidth: "1" }), _jsx("text", { x: "50", y: "77", fill: "#fef3c7", fontSize: "5.2", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.4", children: "\u0938\u0924\u094D\u092F\u092E\u0947\u0935 \u091C\u092F\u0924\u0947" }), _jsx("text", { x: "50", y: "87", fill: "#fde047", fontSize: "5.5", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.8", children: "UPSC" })] }));
    }
    // 2. SSC (Staff Selection Commission - Red/Gold circular crest with Ashoka Lion and star)
    if (id.includes('ssc') || sub.includes('staff selection') || sub.includes('ssc')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "Staff Selection Commission Official Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#991b1b", stroke: "#f59e0b", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#7f1d1d" }), _jsx("circle", { cx: "50", cy: "50", r: "37", fill: "#ffffff", stroke: "#b91c1c", strokeWidth: "1.5" }), _jsx("path", { d: "M33 34 L67 34 L67 52 C67 63 50 71 50 71 C50 71 33 63 33 52 Z", fill: "#991b1b", stroke: "#ca8a04", strokeWidth: "1.5" }), _jsxs("g", { fill: "#fef08a", children: [_jsx("polygon", { points: "50,38 52,43 57,43 53,46 55,51 50,48 45,51 47,46 43,43 48,43", fill: "#fde047" }), _jsx("rect", { x: "47", y: "52", width: "6", height: "8", rx: "1", fill: "#fef08a" }), _jsx("path", { d: "M44 60 L56 60 L58 63 L42 63 Z", fill: "#f59e0b" })] }), _jsx("text", { x: "50", y: "24", fill: "#991b1b", fontSize: "6.2", fontWeight: "800", textAnchor: "middle", letterSpacing: "0.8", children: "\u0915\u0930\u094D\u092E\u091A\u093E\u0930\u0940 \u091A\u092F\u0928 \u0906\u092F\u094B\u0917" }), _jsx("text", { x: "50", y: "86", fill: "#fde047", fontSize: "7", fontWeight: "900", textAnchor: "middle", letterSpacing: "1.2", children: "SSC CGL/CHSL" })] }));
    }
    // 3. SBI (State Bank of India - The classic Blue Circle with keyhole symbol)
    if (id.includes('sbi') || (sub.includes('banking') && id.includes('sbi'))) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "State Bank of India Logo", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#0072bc", stroke: "#ffffff", strokeWidth: "2" }), _jsx("circle", { cx: "50", cy: "50", r: "32", fill: "#0072bc" }), _jsx("circle", { cx: "50", cy: "46", r: "13", fill: "#ffffff" }), _jsx("rect", { x: "46", y: "46", width: "8", height: "24", fill: "#ffffff" }), _jsx("text", { x: "50", y: "88", fill: "#ffffff", fontSize: "6", fontWeight: "bold", textAnchor: "middle", letterSpacing: "1", children: "STATE BANK OF INDIA" })] }));
    }
    // 4. IBPS (Interlocking Blue & Green Banking Monogram)
    if (id.includes('ibps') || sub.includes('banking')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "IBPS Official Logo", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#f8fafc", stroke: "#059669", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "43", fill: "#ffffff", stroke: "#1e3a8a", strokeWidth: "1" }), _jsxs("g", { transform: "translate(18, 20)", children: [_jsx("path", { d: "M12 8 C12 4 18 4 22 8 L22 36 C22 40 16 40 12 36 Z", fill: "#1e3a8a" }), _jsx("path", { d: "M22 14 C36 10 44 22 44 32 C44 44 34 48 20 48 L20 41 C30 41 36 38 36 31 C36 24 30 18 22 20 Z", fill: "#059669" }), _jsx("circle", { cx: "28", cy: "30", r: "5", fill: "#f59e0b" })] }), _jsx("rect", { x: "22", y: "70", width: "56", height: "13", rx: "3", fill: "#1e3a8a" }), _jsx("text", { x: "50", y: "79", fill: "#ffffff", fontSize: "7.5", fontWeight: "900", textAnchor: "middle", letterSpacing: "1.8", children: "IBPS" })] }));
    }
    // 5. Railways RRB (Indian Railways steam engine wheel and track emblem)
    if (id.includes('rrb') || id.includes('railway') || sub.includes('railway')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "Indian Railways Official Logo", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#1e3a8a", stroke: "#ca8a04", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "43", fill: "#172554" }), Array.from({ length: 12 }).map((_, i) => {
                    const angle = (i * 30 * Math.PI) / 180;
                    const cx = 50 + 38 * Math.cos(angle);
                    const cy = 50 + 38 * Math.sin(angle);
                    return _jsx("circle", { cx: cx, cy: cy, r: "2", fill: "#fde047" }, i);
                }), _jsx("circle", { cx: "50", cy: "50", r: "28", fill: "#ffffff", stroke: "#dc2626", strokeWidth: "2" }), _jsx("path", { d: "M38 42 C38 32 62 32 62 42 L64 60 L36 60 Z", fill: "#1e3a8a" }), _jsx("circle", { cx: "50", cy: "40", r: "4", fill: "#fbbf24", stroke: "#ffffff", strokeWidth: "1" }), _jsx("path", { d: "M34 60 L66 60 L62 67 L38 67 Z", fill: "#dc2626" }), _jsx("line", { x1: "42", y1: "67", x2: "40", y2: "73", stroke: "#f59e0b", strokeWidth: "2" }), _jsx("line", { x1: "50", y1: "67", x2: "50", y2: "73", stroke: "#f59e0b", strokeWidth: "2" }), _jsx("line", { x1: "58", y1: "67", x2: "60", y2: "73", stroke: "#f59e0b", strokeWidth: "2" }), _jsx("text", { x: "50", y: "86", fill: "#fde047", fontSize: "5.5", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.6", children: "INDIAN RAILWAYS" })] }));
    }
    // 6. Police & Defence (Crossed golden swords, national shield, star)
    if (id.includes('police') || id.includes('defence') || sub.includes('police') || sub.includes('defence')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "Police and Defence Services Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#0f172a", stroke: "#ca8a04", strokeWidth: "3" }), _jsx("line", { x1: "26", y1: "26", x2: "74", y2: "74", stroke: "#e2e8f0", strokeWidth: "3.5", strokeLinecap: "round" }), _jsx("line", { x1: "74", y1: "26", x2: "26", y2: "74", stroke: "#e2e8f0", strokeWidth: "3.5", strokeLinecap: "round" }), _jsx("path", { d: "M23 23 L29 29 M77 23 L71 29", stroke: "#ca8a04", strokeWidth: "4.5", strokeLinecap: "round" }), _jsx("path", { d: "M35 36 L65 36 L65 55 C65 66 50 74 50 74 C50 74 35 66 35 55 Z", fill: "#1e3a8a", stroke: "#f59e0b", strokeWidth: "2" }), _jsx("polygon", { points: "50,42 52.5,48 58,48 53.5,52 55.5,58 50,54 44.5,58 46.5,52 42,48 47.5,48", fill: "#fde047" }), _jsx("text", { x: "50", y: "87", fill: "#fde047", fontSize: "5.5", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.8", children: "POLICE & DEFENCE" })] }));
    }
    // 7. State PSC (Telangana TSPSC & Andhra Pradesh APPSC)
    if (id.includes('state-psc') || sub.includes('state')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "TSPSC & APPSC State Government Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#064e3b", stroke: "#f59e0b", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#047857" }), _jsx("path", { d: "M30 66 L30 42 C30 30 70 30 70 42 L70 66", stroke: "#fef08a", strokeWidth: "3.5", fill: "none", strokeLinecap: "round" }), _jsx("rect", { x: "42", y: "38", width: "16", height: "24", fill: "#064e3b", stroke: "#fef08a", strokeWidth: "1" }), _jsx("line", { x1: "43", y1: "32", x2: "43", y2: "62", stroke: "#fde047", strokeWidth: "2" }), _jsx("line", { x1: "57", y1: "32", x2: "57", y2: "62", stroke: "#fde047", strokeWidth: "2" }), _jsx("circle", { cx: "50", cy: "42", r: "4", fill: "#f59e0b" }), _jsx("path", { d: "M38 66 C42 63 58 63 62 66 Z", fill: "#fef08a" }), _jsx("text", { x: "50", y: "24", fill: "#fde047", fontSize: "6", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.8", children: "TSPSC \u2022 APPSC" }), _jsx("text", { x: "50", y: "86", fill: "#fef3c7", fontSize: "5.5", fontWeight: "bold", textAnchor: "middle", letterSpacing: "0.5", children: "STATE SERVICES" })] }));
    }
    // 8. TS EAMCET (Telangana State Council of Higher Education - Kakatiya Arch & Engineering Gear)
    if (id.includes('ts-eamcet') || sub.includes('ts eamcet')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "TS EAMCET Official Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#0f766e", stroke: "#f59e0b", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#134e4a" }), _jsxs("g", { stroke: "#2dd4bf", strokeWidth: "2", fill: "none", opacity: "0.4", children: [_jsx("circle", { cx: "50", cy: "46", r: "18" }), _jsx("line", { x1: "50", y1: "24", x2: "50", y2: "68" }), _jsx("line", { x1: "28", y1: "46", x2: "72", y2: "46" })] }), _jsx("path", { d: "M28 64 L28 42 C28 26 72 26 72 42 L72 64", stroke: "#fef08a", strokeWidth: "4", fill: "none", strokeLinecap: "round" }), _jsx("path", { d: "M33 36 C42 30 58 30 67 36", stroke: "#fbbf24", strokeWidth: "2", fill: "none" }), _jsx("path", { d: "M38 52 C44 50 49 53 50 56 C51 53 56 50 62 52 L62 64 C56 62 51 64 50 66 C49 64 44 62 38 64 Z", fill: "#ffffff", stroke: "#0f766e", strokeWidth: "1" }), _jsx("rect", { x: "20", y: "73", width: "60", height: "13", rx: "3", fill: "#042f2e", stroke: "#2dd4bf", strokeWidth: "1" }), _jsx("text", { x: "50", y: "82", fill: "#5eead4", fontSize: "6.5", fontWeight: "900", textAnchor: "middle", letterSpacing: "1", children: "TS EAMCET" })] }));
    }
    // 9. AP EAMCET / EAPCET (Andhra Pradesh State Council of Higher Education)
    if (id.includes('ap-eamcet') || sub.includes('ap eamcet')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "AP EAMCET Official Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#1e40af", stroke: "#f59e0b", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#1e3a8a" }), _jsx("circle", { cx: "50", cy: "46", r: "22", stroke: "#60a5fa", strokeWidth: "1", strokeDasharray: "3 3" }), _jsxs("g", { fill: "#fef08a", stroke: "#ca8a04", strokeWidth: "1.5", children: [_jsx("path", { d: "M36 60 C36 48 64 48 64 60 C64 66 36 66 36 60 Z" }), _jsx("circle", { cx: "50", cy: "44", r: "7", fill: "#f59e0b" }), _jsx("path", { d: "M42 45 C45 38 48 38 50 44 C52 38 55 38 58 45", stroke: "#10b981", strokeWidth: "2.5", fill: "none" })] }), _jsx("rect", { x: "18", y: "73", width: "64", height: "13", rx: "3", fill: "#172554", stroke: "#fbbf24", strokeWidth: "1" }), _jsx("text", { x: "50", y: "82", fill: "#fde047", fontSize: "6.2", fontWeight: "900", textAnchor: "middle", letterSpacing: "1", children: "AP EAPCET" })] }));
    }
    // 10. JEE Main (NTA Official Logo with Stylized Globe Flame)
    if (id.includes('jee-main') || sub.includes('jee main')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "JEE Main NTA Official Logo", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#ffffff", stroke: "#0284c7", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#f0f9ff" }), _jsx("path", { d: "M42 24 C54 20 66 28 66 40 C66 52 50 62 42 64 C48 56 54 48 54 40 C54 32 46 28 42 24 Z", fill: "#ea580c" }), _jsx("path", { d: "M38 34 C46 30 54 36 54 44 C54 52 44 58 38 60 C42 54 46 48 46 44 C46 38 40 36 38 34 Z", fill: "#0284c7" }), _jsx("circle", { cx: "48", cy: "42", r: "3.5", fill: "#16a34a" }), _jsx("text", { x: "50", y: "72", fill: "#0369a1", fontSize: "7", fontWeight: "900", textAnchor: "middle", letterSpacing: "1", children: "NTA" }), _jsx("rect", { x: "22", y: "77", width: "56", height: "11", rx: "3", fill: "#0284c7" }), _jsx("text", { x: "50", y: "85", fill: "#ffffff", fontSize: "6", fontWeight: "900", textAnchor: "middle", letterSpacing: "1", children: "JEE (MAIN)" })] }));
    }
    // 11. JEE Advanced (IIT Joint Entrance Exam - 7-Spoke Gear, Ashoka Lion, Deep Slate)
    if (id.includes('jee-advanced') || sub.includes('jee advanced')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "JEE Advanced IIT Official Crest", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#0f172a", stroke: "#ca8a04", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#1e293b" }), _jsx("circle", { cx: "50", cy: "46", r: "20", stroke: "#f59e0b", strokeWidth: "3", fill: "none" }), Array.from({ length: 8 }).map((_, i) => {
                    const angle = (i * 45 * Math.PI) / 180;
                    const x1 = 50 + 17 * Math.cos(angle);
                    const y1 = 46 + 17 * Math.sin(angle);
                    const x2 = 50 + 23 * Math.cos(angle);
                    const y2 = 46 + 23 * Math.sin(angle);
                    return _jsx("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: "#f59e0b", strokeWidth: "3", strokeLinecap: "round" }, i);
                }), _jsx("polygon", { points: "50,34 54,42 62,42 56,47 58,55 50,50 42,55 44,47 38,42 46,42", fill: "#fef08a" }), _jsx("rect", { x: "16", y: "74", width: "68", height: "13", rx: "3", fill: "#020617", stroke: "#ca8a04", strokeWidth: "1" }), _jsx("text", { x: "50", y: "83", fill: "#fde047", fontSize: "5.5", fontWeight: "900", textAnchor: "middle", letterSpacing: "0.8", children: "JEE ADVANCED (IIT)" })] }));
    }
    // 12. NEET (UG) (Medical Caduceus, Stethoscope, DNA Helix, Forest Green)
    if (id.includes('neet') || sub.includes('neet')) {
        return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, "aria-label": "NEET UG Medical Entrance Official Emblem", children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#064e3b", stroke: "#2dd4bf", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "50", r: "42", fill: "#047857" }), _jsx("path", { d: "M44 26 H56 V62 H44 Z M32 38 H68 V50 H32 Z", fill: "#065f46", opacity: "0.6" }), _jsx("line", { x1: "50", y1: "24", x2: "50", y2: "68", stroke: "#fde047", strokeWidth: "3", strokeLinecap: "round" }), _jsx("circle", { cx: "50", cy: "24", r: "4", fill: "#fde047" }), _jsx("path", { d: "M40 32 C48 30 52 38 48 42 C42 46 58 50 50 56 C44 60 52 66 50 68", stroke: "#a7f3d0", strokeWidth: "2.5", fill: "none", strokeLinecap: "round" }), _jsx("rect", { x: "18", y: "73", width: "64", height: "13", rx: "3", fill: "#022c22", stroke: "#34d399", strokeWidth: "1" }), _jsx("text", { x: "50", y: "82", fill: "#a7f3d0", fontSize: "6.5", fontWeight: "900", textAnchor: "middle", letterSpacing: "1", children: "NEET (UG)" })] }));
    }
    // Default Emblem (Ashoka Chakra & Pen nib for educational tests)
    return (_jsxs("svg", { width: sizePixels, height: sizePixels, viewBox: "0 0 100 100", fill: "none", xmlns: "http://www.w3.org/2000/svg", className: `shrink-0 drop-shadow-xs ${className}`, children: [_jsx("circle", { cx: "50", cy: "50", r: "48", fill: "#1e3a8a", stroke: "#60a5fa", strokeWidth: "3" }), _jsx("circle", { cx: "50", cy: "46", r: "16", stroke: "#93c5fd", strokeWidth: "2", fill: "none" }), _jsx("polygon", { points: "50,36 53,44 61,44 55,49 57,57 50,52 43,57 45,49 39,44 47,44", fill: "#fbbf24" }), _jsx("rect", { x: "22", y: "74", width: "56", height: "12", rx: "3", fill: "#0f172a" }), _jsx("text", { x: "50", y: "83", fill: "#ffffff", fontSize: "6.5", fontWeight: "bold", textAnchor: "middle", letterSpacing: "1", children: "MOCK TEST" })] }));
};
export const ExamWatermark = ({ examId, subcategoryName, className = '', opacity = 'opacity-[0.075]', size = 'lg', withColor = true }) => {
    const sizeClass = size === 'sm' ? 'w-36 h-36' :
        size === 'md' ? 'w-48 h-48 sm:w-56 sm:h-56' :
            size === 'lg' ? 'w-64 h-64 sm:w-72 sm:h-72' : 'w-88 h-88 sm:w-96 sm:h-96';
    return (_jsx("div", { className: `pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0 ${className}`, "aria-hidden": "true", children: _jsx("div", { className: `${opacity} transform scale-110 transition-transform duration-300`, children: _jsx(ExamLogo, { examId: examId, subcategoryName: subcategoryName, size: "xl", className: `${sizeClass} ${withColor ? '' : 'grayscale'}` }) }) }));
};
