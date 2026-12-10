export const INITIAL_CATEGORIES = [
    {
        id: 'cat-govt',
        name: 'Government Exams',
        description: 'UPSC Civil Services, SSC (CGL, CHSL, MTS), Banking (SBI & IBPS), Railways (RRB NTPC, Group D), Police/Defence, and State PSCs (TSPSC & APPSC).',
        iconName: 'Landmark'
    },
    {
        id: 'cat-competitive',
        name: 'Competitive Exams',
        description: 'Top national & state level entrance examinations: TS EAMCET, AP EAMCET, JEE Main, JEE Advanced, and NEET (UG).',
        iconName: 'GraduationCap'
    }
];
export const INITIAL_EXAMS = [
    // ==========================================
    // 🏛️ 1. UPSC Civil Services (IAS/IPS)
    // ==========================================
    {
        id: 'exam-upsc-prelims',
        title: 'UPSC Civil Services (IAS/IPS) Prelims GS-1',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'UPSC Civil Services',
        description: 'Comprehensive general studies mock test covering Indian Polity, Modern History, Geography, Environment, and Economy for IAS, IPS, and IFS aspirants.',
        durationMinutes: 30,
        totalMarks: 200,
        passingMarks: 95,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 2.0,
        difficulty: 'Challenging',
        badge: 'IAS / IPS Flagship',
        isPopular: true,
    },
    // ==========================================
    // 🏛️ 2. SSC CGL
    // ==========================================
    {
        id: 'exam-ssc-cgl',
        title: 'SSC CGL Tier-1 Full Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Staff Selection (SSC)',
        description: 'Combined Graduate Level examination with Quantitative Aptitude, General Intelligence & Reasoning, English Comprehension, and General Awareness.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 65,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 2.0,
        difficulty: 'Moderate',
        badge: 'Graduate Level',
        isPopular: true,
    },
    // ==========================================
    // 🏛️ 3. SSC CHSL
    // ==========================================
    {
        id: 'exam-ssc-chsl',
        title: 'SSC CHSL Tier-1 Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Staff Selection (SSC)',
        description: 'Combined Higher Secondary (10+2) Level examination for LDC, JSA, Postal Assistant, and Data Entry Operator posts.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 62,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 2.0,
        difficulty: 'Moderate',
        badge: '10+2 Level',
        isPopular: true,
    },
    // ==========================================
    // 🏛️ 4. SSC MTS
    // ==========================================
    {
        id: 'exam-ssc-mts',
        title: 'SSC MTS & Havaldar Full Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Staff Selection (SSC)',
        description: 'Multi-Tasking (Non-Technical) Staff and Havaldar (CBIC & CBN) testing Numerical Math, Reasoning, English, and General Studies.',
        durationMinutes: 20,
        totalMarks: 90,
        passingMarks: 52,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 3.0,
        difficulty: 'Easy',
        badge: 'MTS & Havaldar',
        isPopular: false,
    },
    // ==========================================
    // 🏛️ 5. Banking Exams (SBI & IBPS)
    // ==========================================
    {
        id: 'exam-sbi-clerk',
        title: 'SBI Clerk (Junior Associate) Prelims Mock',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Banking Exams',
        description: 'State Bank of India Junior Associates recruitment test: Numerical Ability, Reasoning Ability, and English Language speed drills.',
        durationMinutes: 20,
        totalMarks: 100,
        passingMarks: 60,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'SBI Speed Drill',
        isPopular: true,
    },
    {
        id: 'exam-sbi-po',
        title: 'SBI PO Prelims Comprehensive Mock',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Banking Exams',
        description: 'State Bank of India Probationary Officer preliminary exam with complex Data Interpretation, Seating Arrangement Puzzles, and English Reading.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 64,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 1.0,
        difficulty: 'Challenging',
        badge: 'Premier Bank PO',
        isPopular: true,
    },
    {
        id: 'exam-ibps-clerk',
        title: 'IBPS Clerk Prelims Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Banking Exams',
        description: 'Institute of Banking Personnel Selection Common Recruitment Process (CRP) Clerks across participating nationalized banks.',
        durationMinutes: 20,
        totalMarks: 100,
        passingMarks: 58,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Clerical Cadre',
        isPopular: false,
    },
    {
        id: 'exam-ibps-po',
        title: 'IBPS PO Prelims Speed Practice',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Banking Exams',
        description: 'Targeted mock test focusing on high-speed Data Interpretation, Syllogisms, Arithmetic, and Vocabulary Comprehension.',
        durationMinutes: 20,
        totalMarks: 100,
        passingMarks: 58,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'IBPS PO Prelims',
        isPopular: false,
    },
    // ==========================================
    // 🏛️ 6. Railway Exams
    // ==========================================
    {
        id: 'exam-rrb-ntpc',
        title: 'RRB NTPC (CBT-1) Full Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Railway Exams',
        description: 'Railway Recruitment Board Non-Technical Popular Categories: Indian Railways GK, Mathematics, General Intelligence, and Current Affairs.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 60,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Indian Railways',
        isPopular: true,
    },
    {
        id: 'exam-rrb-group-d',
        title: 'RRB Group D (RRC Level-1) Mock Test',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Railway Exams',
        description: 'Railway Level-1 recruitment test covering General Science (Physics, Chemistry, Biology), Mathematics, and General Awareness.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 55,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'RRC Level-1',
        isPopular: false,
    },
    // ==========================================
    // 🏛️ 7. Police / Defence Exams
    // ==========================================
    {
        id: 'exam-police-defence',
        title: 'Police SI & Constable / Defence (NDA & CDS) Mock',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'Police & Defence',
        description: 'Uniformed forces exam simulation for Police Sub-Inspector, Police Constable, NDA, and CDS covering Aptitude, Law/Polity, General Science, and Reasoning.',
        durationMinutes: 25,
        totalMarks: 100,
        passingMarks: 50,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Uniform Services',
        isPopular: true,
    },
    // ==========================================
    // 🏛️ 8. State Government Exams
    // ==========================================
    {
        id: 'exam-state-psc',
        title: 'State Government Exams (TSPSC & APPSC Group Services)',
        categoryId: 'cat-govt',
        categoryName: 'Government Exams',
        subcategoryName: 'State Government Exams',
        description: 'Comprehensive mock test for TSPSC and APPSC Group 1, Group 2, Group 4, and Panchayat Secretary: Telangana & Andhra Pradesh History, Geography, Polity, and General Studies.',
        durationMinutes: 30,
        totalMarks: 150,
        passingMarks: 75,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 1.0,
        difficulty: 'Challenging',
        badge: 'TSPSC & APPSC',
        isPopular: true,
    },
    // ==========================================
    // 🎓 9. Telangana EAPCET (Engineering)
    // ==========================================
    {
        id: 'exam-ts-eamcet',
        title: 'TG EAPCET Engineering (MPC) Mock Test',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'TG EAPCET',
        description: 'Telangana Engineering, Agriculture & Pharmacy Common Entrance Test for the Mathematics, Physics, and Chemistry (MPC) stream.',
        durationMinutes: 30,
        totalMarks: 160,
        passingMarks: 40,
        negativeMarkingRatio: 0,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Telangana EAPCET',
        isPopular: true,
    },
    // 🎓 Andhra Pradesh EAPCET (Engineering)
    {
        id: 'exam-ap-eamcet',
        title: 'AP EAPCET Engineering (MPC) Mock Test',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'AP EAPCET',
        description: 'Andhra Pradesh Engineering, Agriculture & Pharmacy Common Entrance Test for the Mathematics, Physics, and Chemistry (MPC) stream.',
        durationMinutes: 30,
        totalMarks: 160,
        passingMarks: 40,
        negativeMarkingRatio: 0,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Andhra EAPCET',
        isPopular: true,
    },
    {
        id: 'exam-tg-eapcet-bipc',
        title: 'TG EAPCET Agriculture & Pharmacy (BiPC) Mock Test',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'TG EAPCET',
        description: 'Telangana EAPCET Agriculture & Pharmacy entrance preparation for Botany, Zoology, Physics, and Chemistry.',
        durationMinutes: 30,
        totalMarks: 160,
        passingMarks: 40,
        negativeMarkingRatio: 0,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Telangana BiPC',
        isPopular: true,
    },
    {
        id: 'exam-ap-eapcet-bipc',
        title: 'AP EAPCET Agriculture & Pharmacy (BiPC) Mock Test',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'AP EAPCET',
        description: 'Andhra Pradesh EAPCET Agriculture & Pharmacy entrance preparation for Botany, Zoology, Physics, and Chemistry.',
        durationMinutes: 30,
        totalMarks: 160,
        passingMarks: 40,
        negativeMarkingRatio: 0,
        marksPerQuestion: 1.0,
        difficulty: 'Moderate',
        badge: 'Andhra BiPC',
        isPopular: true,
    },
    // ==========================================
    // 🎓 11. JEE Main
    // ==========================================
    {
        id: 'exam-jee-main',
        title: 'JEE Main Physics, Chemistry & Mathematics Sprint',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'JEE Main',
        description: 'National Testing Agency (NTA) JEE Main simulation: Concept-heavy problems from Mechanics, Electromagnetism, Physical/Organic Chemistry, and Calculus.',
        durationMinutes: 35,
        totalMarks: 120,
        passingMarks: 72,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 4.0,
        difficulty: 'Challenging',
        badge: 'NTA JEE Main',
        isPopular: true,
    },
    // ==========================================
    // 🎓 12. JEE Advanced
    // ==========================================
    {
        id: 'exam-jee-advanced',
        title: 'JEE Advanced IIT Entrance Simulation',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'JEE Advanced',
        description: 'Rigorous multi-concept questions for admission to the Indian Institutes of Technology (IITs): Rotational Dynamics, Modern Physics, and Advanced Calculus.',
        durationMinutes: 35,
        totalMarks: 120,
        passingMarks: 60,
        negativeMarkingRatio: 0.333,
        marksPerQuestion: 4.0,
        difficulty: 'Challenging',
        badge: 'IIT Admissions',
        isPopular: true,
    },
    // ==========================================
    // 🎓 13. NEET (UG)
    // ==========================================
    {
        id: 'exam-neet-ug',
        title: 'NEET UG (Medical Entrance) Full Mock Test',
        categoryId: 'cat-competitive',
        categoryName: 'Competitive Exams',
        subcategoryName: 'NEET (UG)',
        description: 'National Eligibility cum Entrance Test for MBBS/BDS: NCERT-aligned questions in Biology (Botany & Zoology), Chemistry, and Physics.',
        durationMinutes: 35,
        totalMarks: 180,
        passingMarks: 90,
        negativeMarkingRatio: 0.25,
        marksPerQuestion: 4.0,
        difficulty: 'Challenging',
        badge: 'Medical MBBS',
        isPopular: true,
    }
];
export const INITIAL_SUBJECTS = [
    // 1. UPSC Subjects
    { id: 'sub-polity', examId: 'exam-upsc-prelims', name: 'Indian Polity & Governance', description: 'Constitution, Rights, Parliament & Judicial Review' },
    { id: 'sub-history', examId: 'exam-upsc-prelims', name: 'History of India & National Movement', description: 'Ancient, Medieval and Freedom Struggle' },
    { id: 'sub-geography', examId: 'exam-upsc-prelims', name: 'Geography & Ecology', description: 'Physical geography, biodiversity and climate conservation' },
    { id: 'sub-economy', examId: 'exam-upsc-prelims', name: 'Indian Economy & Social Development', description: 'Macroeconomics, fiscal policy, banking and poverty metrics' },
    // 2. SSC CGL Subjects
    { id: 'sub-quant', examId: 'exam-ssc-cgl', name: 'Quantitative Aptitude', description: 'Percentages, Geometry, Trigonometry and Algebra' },
    { id: 'sub-reasoning', examId: 'exam-ssc-cgl', name: 'Reasoning & Intelligence', description: 'Analogies, Series, Coding-Decoding and Logical Deductions' },
    { id: 'sub-english', examId: 'exam-ssc-cgl', name: 'English Comprehension', description: 'Grammar rules, Idioms, Error detection and Vocabulary' },
    { id: 'sub-ga', examId: 'exam-ssc-cgl', name: 'General Awareness', description: 'Current Affairs, Science and Static GK' },
    // 3. SSC CHSL Subjects
    { id: 'sub-chsl-quant', examId: 'exam-ssc-chsl', name: 'Quantitative Aptitude (Basic Math)', description: 'Arithmetic, Profit/Loss, Time & Work' },
    { id: 'sub-chsl-reasoning', examId: 'exam-ssc-chsl', name: 'General Intelligence', description: 'Spatial reasoning, Venn diagrams and Puzzles' },
    { id: 'sub-chsl-english', examId: 'exam-ssc-chsl', name: 'General English', description: 'Spotting errors, sentence improvement, synonyms' },
    { id: 'sub-chsl-gk', examId: 'exam-ssc-chsl', name: 'General Awareness', description: 'History, Polity and Current Events' },
    // 4. SSC MTS Subjects
    { id: 'sub-mts-math', examId: 'exam-ssc-mts', name: 'Numerical & Mathematical Ability', description: 'Integers, Decimals, Fractions, Ratio & Proportion' },
    { id: 'sub-mts-reasoning', examId: 'exam-ssc-mts', name: 'Reasoning Ability & Problem Solving', description: 'Alpha-numeric series, Coding, Direction sense' },
    { id: 'sub-mts-ga', examId: 'exam-ssc-mts', name: 'General Awareness (GK & Social)', description: 'Art, Culture, Civics, Environmental science' },
    { id: 'sub-mts-english', examId: 'exam-ssc-mts', name: 'English Language & Comprehension', description: 'Basics of grammar, vocabulary, sentence structure' },
    // 5. SBI Clerk Subjects
    { id: 'sub-sbi-clerk-math', examId: 'exam-sbi-clerk', name: 'Numerical Ability', description: 'Simplification, Quadratic Equations, Data Interpretation' },
    { id: 'sub-sbi-clerk-reasoning', examId: 'exam-sbi-clerk', name: 'Reasoning Ability', description: 'Puzzles, Seating arrangements, Syllogisms' },
    { id: 'sub-sbi-clerk-english', examId: 'exam-sbi-clerk', name: 'English Language', description: 'Reading Comprehension, Cloze Test, Fillers' },
    // 6. SBI PO Subjects
    { id: 'sub-sbi-po-di', examId: 'exam-sbi-po', name: 'Quantitative Aptitude & Data Analysis', description: 'Caselets, Radar DI, High-level Arithmetic' },
    { id: 'sub-sbi-po-reasoning', examId: 'exam-sbi-po', name: 'Logical Reasoning & Puzzles', description: 'Floor puzzles, Blood relations, Critical reasoning' },
    { id: 'sub-sbi-po-english', examId: 'exam-sbi-po', name: 'English Language & Reading', description: 'Editorial passages, Paragraph jumbles, Idiomatic usage' },
    // 7. IBPS Clerk Subjects
    { id: 'sub-ibps-clerk-math', examId: 'exam-ibps-clerk', name: 'Numerical Ability', description: 'Number series, Arithmetic word problems, Approximation' },
    { id: 'sub-ibps-clerk-reasoning', examId: 'exam-ibps-clerk', name: 'Reasoning Ability', description: 'Inequalities, Direction & Distance, Coding-Decoding' },
    // 8. IBPS PO Subjects
    { id: 'sub-bank-di', examId: 'exam-ibps-po', name: 'Data Interpretation & Math', description: 'Pie charts, Bar graphs and Number Series' },
    { id: 'sub-bank-reasoning', examId: 'exam-ibps-po', name: 'Reasoning Ability', description: 'Puzzles, Seating Arrangements and Inequality' },
    // 9. RRB NTPC Subjects
    { id: 'sub-ntpc-ga', examId: 'exam-rrb-ntpc', name: 'General Awareness & Railways GK', description: 'Indian History, Constitution, Monuments, Science' },
    { id: 'sub-ntpc-math', examId: 'exam-rrb-ntpc', name: 'Mathematics', description: 'Number System, Decimals, Fractions, LCM/HCF, Ratio' },
    { id: 'sub-ntpc-reasoning', examId: 'exam-rrb-ntpc', name: 'General Intelligence & Reasoning', description: 'Analogies, Syllogism, Jumbling, Data Sufficiency' },
    // 10. RRB Group D Subjects
    { id: 'sub-groupd-science', examId: 'exam-rrb-group-d', name: 'General Science (10th Standard)', description: 'Physics, Chemistry, and Life Sciences' },
    { id: 'sub-groupd-math', examId: 'exam-rrb-group-d', name: 'Mathematics', description: 'Bodmas, Simple & Compound Interest, Mensuration' },
    { id: 'sub-groupd-reasoning', examId: 'exam-rrb-group-d', name: 'General Intelligence & Reasoning', description: 'Classification, Series, Coding-Decoding' },
    // 11. Police & Defence Subjects
    { id: 'sub-police-law', examId: 'exam-police-defence', name: 'Indian Constitution & Police Powers', description: 'Fundamental Rights, Police administration, IPC basics' },
    { id: 'sub-police-aptitude', examId: 'exam-police-defence', name: 'Arithmetic & Mental Ability', description: 'Speed distance time, Reasoning, Percentage' },
    { id: 'sub-police-science', examId: 'exam-police-defence', name: 'General Science & Current Affairs', description: 'Defence technology, Biology, National Security' },
    // 12. State Government (TSPSC & APPSC) Subjects
    { id: 'sub-state-history', examId: 'exam-state-psc', name: 'Telangana & AP Movement & Heritage', description: 'Kakatiyas, Satavahanas, Asaf Jahis, State Formation' },
    { id: 'sub-state-gs', examId: 'exam-state-psc', name: 'General Studies & Mental Ability', description: 'Environmental studies, Disaster management, Economy' },
    { id: 'sub-state-polity', examId: 'exam-state-psc', name: 'Polity & State Governance', description: '73rd/74th Constitutional amendments, Panchayati Raj' },
    // Telangana EAPCET (MPC) Subjects
    { id: 'sub-ts-math', examId: 'exam-ts-eamcet', name: 'Mathematics (MPC)', description: 'Algebra, Trigonometry, Vector Algebra, Coordinate Geometry, Calculus' },
    { id: 'sub-ts-physics', examId: 'exam-ts-eamcet', name: 'Physics (MPC)', description: 'Units & Measurements, Laws of Motion, Thermodynamics, Optics' },
    { id: 'sub-ts-chemistry', examId: 'exam-ts-eamcet', name: 'Chemistry (MPC)', description: 'Atomic Structure, Chemical Bonding, Organic Chemistry, Solutions' },
    // Andhra Pradesh EAPCET (MPC) Subjects
    { id: 'sub-ap-math', examId: 'exam-ap-eamcet', name: 'Mathematics (MPC)', description: 'Matrices, Probability, Complex Numbers, Calculus' },
    { id: 'sub-ap-physics', examId: 'exam-ap-eamcet', name: 'Physics (MPC)', description: 'Gravitation, Waves, Current Electricity, Magnetism' },
    { id: 'sub-ap-chemistry', examId: 'exam-ap-eamcet', name: 'Chemistry (MPC)', description: 'Periodic Table, Thermodynamics, Coordination Compounds' },
    // Telangana EAPCET (BiPC) Subjects
    { id: 'sub-tg-botany', examId: 'exam-tg-eapcet-bipc', name: 'Botany', description: 'Plant diversity, structure, physiology, genetics, and ecology' },
    { id: 'sub-tg-zoology', examId: 'exam-tg-eapcet-bipc', name: 'Zoology', description: 'Animal diversity, human physiology, genetics, and evolution' },
    { id: 'sub-tg-physics', examId: 'exam-tg-eapcet-bipc', name: 'Physics', description: 'Mechanics, electricity, magnetism, optics, and modern physics' },
    { id: 'sub-tg-chemistry', examId: 'exam-tg-eapcet-bipc', name: 'Chemistry', description: 'Physical, inorganic, and organic chemistry' },
    // Andhra Pradesh EAPCET (BiPC) Subjects
    { id: 'sub-ap-bipc-botany', examId: 'exam-ap-eapcet-bipc', name: 'Botany', description: 'Plant diversity, structure, physiology, genetics, and ecology' },
    { id: 'sub-ap-bipc-zoology', examId: 'exam-ap-eapcet-bipc', name: 'Zoology', description: 'Animal diversity, human physiology, genetics, and evolution' },
    { id: 'sub-ap-bipc-physics', examId: 'exam-ap-eapcet-bipc', name: 'Physics', description: 'Mechanics, electricity, magnetism, optics, and modern physics' },
    { id: 'sub-ap-bipc-chemistry', examId: 'exam-ap-eapcet-bipc', name: 'Chemistry', description: 'Physical, inorganic, and organic chemistry' },
    // 15. JEE Main Subjects
    { id: 'sub-physics', examId: 'exam-jee-main', name: 'Physics (Mechanics & E&M)', description: 'Kinematics, Newton laws, Capacitance and Optics' },
    { id: 'sub-maths', examId: 'exam-jee-main', name: 'Mathematics (Calculus & Vectors)', description: 'Definite integrals, Matrices and Differential Equations' },
    { id: 'sub-chemistry', examId: 'exam-jee-main', name: 'Chemistry (Physical & Organic)', description: 'Equilibrium, Kinetics, Reaction mechanisms' },
    // 16. JEE Advanced Subjects
    { id: 'sub-adv-physics', examId: 'exam-jee-advanced', name: 'Advanced Physics (Mechanics & Waves)', description: 'Rotational dynamics, Wave optics, Modern physics' },
    { id: 'sub-adv-maths', examId: 'exam-jee-advanced', name: 'Advanced Mathematics', description: 'Multivariable calculus, Probability distributions, Vector spaces' },
    // 17. NEET (UG) Subjects
    { id: 'sub-neet-biology', examId: 'exam-neet-ug', name: 'NEET Biology (Botany & Zoology)', description: 'Genetics, Plant Physiology, Human Reproduction, Cell Biology' },
    { id: 'sub-neet-physics', examId: 'exam-neet-ug', name: 'NEET Physics', description: 'Optics, Thermodynamics, Electrostatics, Mechanics' },
    { id: 'sub-neet-chemistry', examId: 'exam-neet-ug', name: 'NEET Chemistry', description: 'Biomolecules, Hydrocarbons, Equilibrium, Periodic trends' }
];
export const INITIAL_QUESTIONS = [
    // ==========================================
    // 1. UPSC Civil Services Questions
    // ==========================================
    {
        id: 'q-upsc-1',
        examId: 'exam-upsc-prelims',
        subjectId: 'sub-polity',
        questionText: 'Under Article 21 of the Constitution of India, which of the following rights has been explicitly recognized as a Fundamental Right by the Supreme Court in the landmark K.S. Puttaswamy judgment (2017)?',
        options: [
            'Right to Strike',
            'Right to Privacy',
            'Right to Free Higher Education',
            'Right to Absolute Freedom of Commercial Speech'
        ],
        correctAnswerIndex: 1,
        explanation: 'In the landmark case Justice K.S. Puttaswamy (Retd.) v. Union of India (2017), a nine-judge constitutional bench of the Supreme Court unanimously declared the Right to Privacy as an intrinsic part of the Right to Life and Personal Liberty guaranteed under Article 21.',
        difficulty: 'Medium',
        marks: 2.0,
        negativeMarks: 0.66
    },
    {
        id: 'q-upsc-2',
        examId: 'exam-upsc-prelims',
        subjectId: 'sub-polity',
        questionText: 'Which constitutional body is tasked under Article 280 with recommending the distribution of net tax proceeds between the Union and the States?',
        options: [
            'NITI Aayog',
            'Goods and Services Tax (GST) Council',
            'The Finance Commission of India',
            'Inter-State Council'
        ],
        correctAnswerIndex: 2,
        explanation: 'Article 280 of the Indian Constitution provides for the establishment of a Finance Commission every five years by the President of India to recommend formulas for tax devolution.',
        difficulty: 'Easy',
        marks: 2.0,
        negativeMarks: 0.66
    },
    {
        id: 'q-upsc-4',
        examId: 'exam-upsc-prelims',
        subjectId: 'sub-history',
        questionText: 'The historic "Lahore Session" of the Indian National Congress held in December 1929 is celebrated in modern Indian history because:',
        options: [
            'It adopted the historic resolution demanding "Purna Swaraj" (Complete Independence).',
            'It united the Moderates and Extremists after the Surat split.',
            'The Quit India Movement was formally launched in this session.',
            'The Congress accepted the Communal Award proposed by Ramsay MacDonald.'
        ],
        correctAnswerIndex: 0,
        explanation: 'Presided over by Jawaharlal Nehru, the Lahore Session of the Indian National Congress (1929) passed the Purna Swaraj resolution declaring complete independence as the ultimate goal and designated January 26, 1930 as Independence Day.',
        difficulty: 'Easy',
        marks: 2.0,
        negativeMarks: 0.66
    },
    // ==========================================
    // 2. SSC CGL Questions
    // ==========================================
    {
        id: 'q-ssc-1',
        examId: 'exam-ssc-cgl',
        subjectId: 'sub-quant',
        questionText: 'A trader marks his goods 40% above the cost price and allows a discount of 25% on the marked price. Find his net profit percentage.',
        options: [
            '5%',
            '10%',
            '12.5%',
            '15%'
        ],
        correctAnswerIndex: 0,
        explanation: 'Let CP = 100. Marked Price (MP) = 140. Discount = 25% of 140 = 35. Selling Price (SP) = 140 - 35 = 105. Profit = 105 - 100 = 5%.',
        difficulty: 'Easy',
        marks: 2.0,
        negativeMarks: 0.50
    },
    {
        id: 'q-ssc-2',
        examId: 'exam-ssc-cgl',
        subjectId: 'sub-reasoning',
        questionText: 'Select the related number from the given alternatives: 7 : 344 :: 11 : ?',
        options: [
            '1330',
            '1332',
            '1342',
            '1210'
        ],
        correctAnswerIndex: 1,
        explanation: 'The pattern followed is: n : (n³ + 1). For 7: 7³ + 1 = 343 + 1 = 344. For 11: 11³ + 1 = 1331 + 1 = 1332.',
        difficulty: 'Medium',
        marks: 2.0,
        negativeMarks: 0.50
    },
    // ==========================================
    // 3. SSC CHSL Questions
    // ==========================================
    {
        id: 'q-chsl-1',
        examId: 'exam-ssc-chsl',
        subjectId: 'sub-chsl-quant',
        questionText: 'The simple interest on a certain sum of money for 3 years at 8% per annum is ₹2,400. What will be the compound interest on the same sum at the same rate for 2 years (compounded annually)?',
        options: [
            '₹1,664',
            '₹1,600',
            '₹1,728',
            '₹1,840'
        ],
        correctAnswerIndex: 0,
        explanation: 'SI = (P * R * T) / 100 => 2400 = (P * 8 * 3) / 100 => P = (2400 * 100) / 24 = ₹10,000.\nCI for 2 years = P [ (1 + R/100)² - 1 ] = 10000 [ (1.08)² - 1 ] = 10000 * 0.1664 = ₹1,664.',
        difficulty: 'Medium',
        marks: 2.0,
        negativeMarks: 0.50
    },
    {
        id: 'q-chsl-2',
        examId: 'exam-ssc-chsl',
        subjectId: 'sub-chsl-english',
        questionText: 'Select the correctly spelled word from the options:',
        options: [
            'Bureaucracy',
            'Beaurocracy',
            'Bureaucrasy',
            'Burocracy'
        ],
        correctAnswerIndex: 0,
        explanation: 'The correct spelling is "Bureaucracy" (B-U-R-E-A-U-C-R-A-C-Y).',
        difficulty: 'Easy',
        marks: 2.0,
        negativeMarks: 0.50
    },
    // ==========================================
    // 4. SSC MTS Questions
    // ==========================================
    {
        id: 'q-mts-1',
        examId: 'exam-ssc-mts',
        subjectId: 'sub-mts-math',
        questionText: 'The average of 5 consecutive odd numbers is 27. What is the product of the first and the last number?',
        options: [
            '713',
            '675',
            '725',
            '689'
        ],
        correctAnswerIndex: 0,
        explanation: 'Since the average of 5 consecutive odd numbers is 27, the middle (3rd) number is 27.\nThe five numbers are 23, 25, 27, 29, 31.\nProduct of first and last = 23 * 31 = 713.',
        difficulty: 'Easy',
        marks: 3.0,
        negativeMarks: 1.0
    },
    {
        id: 'q-mts-2',
        examId: 'exam-ssc-mts',
        subjectId: 'sub-mts-ga',
        questionText: 'Who founded the "Arya Samaj" in Bombay in the year 1875?',
        options: [
            'Swami Dayanand Saraswati',
            'Raja Ram Mohan Roy',
            'Swami Vivekananda',
            'Ishwar Chandra Vidyasagar'
        ],
        correctAnswerIndex: 0,
        explanation: 'Swami Dayanand Saraswati founded the Arya Samaj in 1875 in Bombay with the slogan "Go back to the Vedas".',
        difficulty: 'Easy',
        marks: 3.0,
        negativeMarks: 1.0
    },
    // ==========================================
    // 5. SBI Clerk Questions
    // ==========================================
    {
        id: 'q-sbi-clerk-1',
        examId: 'exam-sbi-clerk',
        subjectId: 'sub-sbi-clerk-math',
        questionText: 'What approximate value should come in place of the question mark (?) in the following equation: 49.98% of 640.02 + 35.01% of 400.2 = ?',
        options: [
            '460',
            '480',
            '440',
            '500'
        ],
        correctAnswerIndex: 0,
        explanation: '50% of 640 = 320.\n35% of 400 = 140.\n320 + 140 = 460.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.25
    },
    {
        id: 'q-sbi-clerk-2',
        examId: 'exam-sbi-clerk',
        subjectId: 'sub-sbi-clerk-reasoning',
        questionText: 'In a code language, if "BANK" is written as "CBOL" and "CLERK" is written as "DMFSL", how will "MONEY" be written?',
        options: [
            'NPOFZ',
            'NNPEZ',
            'NPPEZ',
            'OPOFZ'
        ],
        correctAnswerIndex: 0,
        explanation: 'Each letter is shifted forward by +1 position:\nM+1 = N\nO+1 = P\nN+1 = O\nE+1 = F\nY+1 = Z\nResult: NPOFZ.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.25
    },
    // ==========================================
    // 6. SBI PO Questions
    // ==========================================
    {
        id: 'q-sbi-po-1',
        examId: 'exam-sbi-po',
        subjectId: 'sub-sbi-po-di',
        questionText: 'The ratio of the speed of a boat in still water to the speed of the current is 5 : 1. If the boat covers 48 km downstream in 2 hours, what is the distance covered upstream in 3 hours?',
        options: [
            '48 km',
            '36 km',
            '60 km',
            '42 km'
        ],
        correctAnswerIndex: 0,
        explanation: 'Downstream speed = 48 / 2 = 24 km/h.\nRatio: (u + v) = 5x + 1x = 6x = 24 => x = 4 km/h.\nStill water speed u = 20 km/h, current v = 4 km/h.\nUpstream speed = u - v = 20 - 4 = 16 km/h.\nDistance upstream in 3 hours = 16 * 3 = 48 km.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.25
    },
    {
        id: 'q-sbi-po-2',
        examId: 'exam-sbi-po',
        subjectId: 'sub-sbi-po-reasoning',
        questionText: 'Seven persons A, B, C, D, E, F, and G sit in a straight row facing North. C sits exactly in the middle of the row. A sits second to the left of C. Only two people sit between A and F. How many persons sit to the left of F?',
        options: [
            '4',
            '5',
            '1',
            '0'
        ],
        correctAnswerIndex: 1,
        explanation: 'Row has 7 positions: 1, 2, 3, 4, 5, 6, 7.\nC sits at position 4.\nA is 2nd to the left of C => Position 2.\nTwo people between A and F => Positions 3, 4 between them, so F must sit at Position 5 (or if to left, position -1 which is invalid). Wait: Between pos 2 and pos 5 is pos 3 and 4 (2 people). So F is at pos 5? No, two people between pos 2 and pos 5 is pos 3, 4 (2 people). Left of F (at pos 6 would mean 3 people). Wait, pos 2 to pos 5 has 2 persons (3, 4). Left of pos 5 are 4 persons. Wait, if F is at pos 6, between 2 and 6 is 3, 4, 5 (3 people). If F is at pos 5, left has 4 persons. If C is at 4, A is at 2. Persons to the left of F = 4.',
        difficulty: 'Hard',
        marks: 1.0,
        negativeMarks: 0.25
    },
    // ==========================================
    // 7. IBPS Clerk Questions
    // ==========================================
    {
        id: 'q-ibps-clerk-1',
        examId: 'exam-ibps-clerk',
        subjectId: 'sub-ibps-clerk-math',
        questionText: 'Find the missing number in the sequence: 4, 9, 20, 43, 90, ?',
        options: [
            '185',
            '182',
            '187',
            '190'
        ],
        correctAnswerIndex: 0,
        explanation: 'Pattern:\n4 * 2 + 1 = 9\n9 * 2 + 2 = 20\n20 * 2 + 3 = 43\n43 * 2 + 4 = 90\nNext: 90 * 2 + 5 = 185.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.25
    },
    // ==========================================
    // 8. IBPS PO Questions
    // ==========================================
    {
        id: 'q-bank-1',
        examId: 'exam-ibps-po',
        subjectId: 'sub-bank-di',
        questionText: 'Find the missing term in the number series: 6, 14, 36, 98, ?',
        options: [
            '276',
            '256',
            '284',
            '248'
        ],
        correctAnswerIndex: 0,
        explanation: 'Notice powers: 1¹+2¹+3¹=6; 1²+2²+3²=14; 1³+2³+3³=36; 1⁴+2⁴+3⁴=98; Next: 1⁵+2⁵+3⁵ = 1+32+243 = 276.',
        difficulty: 'Hard',
        marks: 1.0,
        negativeMarks: 0.25
    },
    // ==========================================
    // 9. Railway Exams - RRB NTPC
    // ==========================================
    {
        id: 'q-rrb-ntpc-1',
        examId: 'exam-rrb-ntpc',
        subjectId: 'sub-ntpc-ga',
        questionText: 'Where is the headquarters of the South Central Railway (SCR) zone located?',
        options: [
            'Secunderabad',
            'Hyderabad',
            'Vijayawada',
            'Guntakal'
        ],
        correctAnswerIndex: 0,
        explanation: 'The headquarters of the South Central Railway (SCR) zone is situated at Rail Nilayam in Secunderabad, Telangana.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.33
    },
    {
        id: 'q-rrb-ntpc-2',
        examId: 'exam-rrb-ntpc',
        subjectId: 'sub-ntpc-math',
        questionText: 'A train 180 meters long is running at a speed of 54 km/h. How much time will it take to cross an electric pole standing alongside the railway track?',
        options: [
            '12 seconds',
            '10 seconds',
            '15 seconds',
            '18 seconds'
        ],
        correctAnswerIndex: 0,
        explanation: 'Speed in m/s = 54 * (5/18) = 15 m/s.\nTime taken to cross the pole = Length of train / Speed = 180 / 15 = 12 seconds.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.33
    },
    // ==========================================
    // 10. Railway Exams - RRB Group D
    // ==========================================
    {
        id: 'q-rrb-gd-1',
        examId: 'exam-rrb-group-d',
        subjectId: 'sub-groupd-science',
        questionText: 'What is the acceleration due to gravity (g) at the center of the Earth?',
        options: [
            '0 m/s²',
            '9.8 m/s²',
            '4.9 m/s²',
            'Infinite'
        ],
        correctAnswerIndex: 0,
        explanation: 'At the geometric center of the Earth, the gravitational force exerted by surrounding mass cancels out symmetrically in all directions, making the net value of g = 0 m/s².',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.33
    },
    {
        id: 'q-rrb-gd-2',
        examId: 'exam-rrb-group-d',
        subjectId: 'sub-groupd-science',
        questionText: 'Which of the following elements has the electronic configuration 2, 8, 7?',
        options: [
            'Chlorine (Cl)',
            'Phosphorus (P)',
            'Sulfur (S)',
            'Argon (Ar)'
        ],
        correctAnswerIndex: 0,
        explanation: 'Total electrons = 2 + 8 + 7 = 17, which corresponds to Chlorine (Atomic number Z = 17).',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.33
    },
    // ==========================================
    // 11. Police & Defence Exams
    // ==========================================
    {
        id: 'q-police-1',
        examId: 'exam-police-defence',
        subjectId: 'sub-police-law',
        questionText: 'Under Section 50 of the Code of Criminal Procedure (CrPC) and Article 22(1) of the Indian Constitution, every person arrested without a warrant must be:',
        options: [
            'Informed forthwith of the full particulars of the offence and grounds of arrest.',
            'Produced before a Magistrate within 48 hours excluding journey time.',
            'Granted automatic unconditional bail without a surety.',
            'Subjected to mandatory polygraph examination.'
        ],
        correctAnswerIndex: 0,
        explanation: 'Under Article 22(1) of the Constitution and Section 50 of CrPC, every police officer or other person arresting any person without warrant shall forthwith communicate to him full particulars of the offence and right to bail.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.25
    },
    {
        id: 'q-police-2',
        examId: 'exam-police-defence',
        subjectId: 'sub-police-aptitude',
        questionText: 'A police patrol car leaves a station moving at 60 km/h in pursuit of a fleeing vehicle that left 30 minutes earlier travelling at 40 km/h. How long will it take the patrol car to intercept the vehicle?',
        options: [
            '1 hour',
            '1 hour 30 minutes',
            '45 minutes',
            '2 hours'
        ],
        correctAnswerIndex: 0,
        explanation: 'Head start distance of fleeing vehicle in 0.5 hour = 40 * 0.5 = 20 km.\nRelative speed = 60 - 40 = 20 km/h.\nTime to intercept = 20 km / 20 km/h = 1 hour.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.25
    },
    // ==========================================
    // 12. State Government Exams (TSPSC / APPSC)
    // ==========================================
    {
        id: 'q-state-1',
        examId: 'exam-state-psc',
        subjectId: 'sub-state-history',
        questionText: 'The famous "Thousand Pillar Temple" (Veyyi Stambhala Gudi) at Hanamkonda was constructed during the reign of which Kakatiya monarch in 1163 AD?',
        options: [
            'Rudradeva (Prataparudra I)',
            'Ganapati Deva',
            'Rani Rudrama Devi',
            'Prolaraja II'
        ],
        correctAnswerIndex: 0,
        explanation: 'The Thousand Pillar Temple in Hanamkonda was built by King Rudradeva (Prataparudra I) in 1163 AD, featuring star-shaped architectural marvels dedicated to Shiva, Vishnu, and Surya.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.33
    },
    {
        id: 'q-state-2',
        examId: 'exam-state-psc',
        subjectId: 'sub-state-history',
        questionText: 'Under the historic Gentlemen\'s Agreement signed in Delhi on 20 February 1956 between leaders of Andhra and Telangana, what regional body was established to safeguard Telangana interests?',
        options: [
            'Telangana Regional Committee (TRC)',
            'Telangana Development Authority',
            'Godavari Valley Commission',
            'Hyderabad State Advisory Board'
        ],
        correctAnswerIndex: 0,
        explanation: 'The Gentlemen\'s Agreement of 1956 provided for the formation of the Telangana Regional Committee (TRC), a statutory body to oversee planning, economic development, and recruitments in Telangana.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.33
    },
    // ==========================================
    // 13. TS EAMCET Questions
    // ==========================================
    {
        id: 'q-ts-eamcet-1',
        examId: 'exam-ts-eamcet',
        subjectId: 'sub-ts-math',
        questionText: 'If the roots of the quadratic equation x² - 8x + k = 0 differ by 4, what is the value of k?',
        options: [
            '12',
            '16',
            '20',
            '8'
        ],
        correctAnswerIndex: 0,
        explanation: 'Let roots be α and β. Then α + β = 8 and αβ = k.\nGiven |α - β| = 4.\n(α - β)² = (α + β)² - 4αβ\n4² = 8² - 4k\n16 = 64 - 4k => 4k = 48 => k = 12.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.0
    },
    {
        id: 'q-ts-eamcet-2',
        examId: 'exam-ts-eamcet',
        subjectId: 'sub-ts-physics',
        questionText: 'A body is projected vertically upwards with a velocity of 20 m/s from the ground. Taking g = 10 m/s², what is the maximum height attained by the body?',
        options: [
            '20 meters',
            '40 meters',
            '10 meters',
            '25 meters'
        ],
        correctAnswerIndex: 0,
        explanation: 'Maximum height H = u² / (2g) = (20)² / (2 * 10) = 400 / 20 = 20 meters.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.0
    },
    {
        id: 'q-ts-eamcet-3',
        examId: 'exam-ts-eamcet',
        subjectId: 'sub-ts-chemistry',
        questionText: 'What is the hybridization and geometric shape of the Xenon tetrafluoride (XeF₄) molecule?',
        options: [
            'sp³d², Square Planar',
            'sp³d, See-saw',
            'sp³d², Octahedral',
            'sp³, Tetrahedral'
        ],
        correctAnswerIndex: 0,
        explanation: 'In XeF₄, Xenon has 8 valence electrons. 4 form bond pairs with Fluorine, leaving 2 lone pairs. Steric number = 4 + 2 = 6, corresponding to sp³d² hybridization with a Square Planar geometry.',
        difficulty: 'Medium',
        marks: 1.0,
        negativeMarks: 0.0
    },
    // ==========================================
    // 14. AP EAMCET Questions
    // ==========================================
    {
        id: 'q-ap-eamcet-1',
        examId: 'exam-ap-eamcet',
        subjectId: 'sub-ap-math',
        questionText: 'Find the derivative of f(x) = sin(x²) with respect to x at x = √(π/2).',
        options: [
            '0',
            '1',
            '√(π/2)',
            '2'
        ],
        correctAnswerIndex: 0,
        explanation: 'By chain rule, f\'(x) = cos(x²) * 2x.\nAt x = √(π/2), x² = π/2.\nf\'(√(π/2)) = cos(π/2) * 2√(π/2) = 0 * 2√(π/2) = 0.',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.0
    },
    {
        id: 'q-ap-eamcet-2',
        examId: 'exam-ap-eamcet',
        subjectId: 'sub-ap-physics',
        questionText: 'If the kinetic energy of a moving body is quadrupled (increased to 4 times), what happens to its linear momentum?',
        options: [
            'It is doubled (increased to 2 times)',
            'It remains unchanged',
            'It is quadrupled (4 times)',
            'It is halved'
        ],
        correctAnswerIndex: 0,
        explanation: 'Linear momentum p = √(2 m KE). If KE becomes 4 * KE, then p\' = √(2 m * 4 KE) = 2 √(2 m KE) = 2p (momentum is doubled).',
        difficulty: 'Easy',
        marks: 1.0,
        negativeMarks: 0.0
    },
    // ==========================================
    // 15. JEE Main Questions
    // ==========================================
    {
        id: 'q-jee-1',
        examId: 'exam-jee-main',
        subjectId: 'sub-physics',
        questionText: 'A particle of mass m executes simple harmonic motion (SHM) with amplitude A and angular frequency ω. At what displacement from the mean position is its kinetic energy equal to half of its potential energy?',
        options: [
            'x = A / √2',
            'x = A √(2/3)',
            'x = A / 2',
            'x = A √(3/2)'
        ],
        correctAnswerIndex: 1,
        explanation: 'U = (1/2) k x²; K = (1/2) k (A² - x²).\nGiven: K = (1/2) U => (1/2) k (A² - x²) = (1/4) k x² => A² - x² = (1/2) x² => (3/2) x² = A² => x = A √(2/3).',
        difficulty: 'Hard',
        marks: 4.0,
        negativeMarks: 1.0
    },
    {
        id: 'q-jee-2',
        examId: 'exam-jee-main',
        subjectId: 'sub-maths',
        questionText: 'Evaluate the definite integral: ∫ from 0 to π/2 of [ (sin x)^2024 / ( (sin x)^2024 + (cos x)^2024 ) ] dx.',
        options: [
            'π',
            'π / 2',
            'π / 4',
            '1'
        ],
        correctAnswerIndex: 2,
        explanation: 'Using King\'s property of definite integrals: 2I = ∫[0 to π/2] 1 dx = π/2 => I = π / 4.',
        difficulty: 'Medium',
        marks: 4.0,
        negativeMarks: 1.0
    },
    // ==========================================
    // 16. JEE Advanced Questions
    // ==========================================
    {
        id: 'q-jee-adv-1',
        examId: 'exam-jee-advanced',
        subjectId: 'sub-adv-physics',
        questionText: 'A uniform solid cylinder of mass M and radius R rolls without slipping down an inclined plane of inclination θ. The magnitude of the frictional force acting on the cylinder is:',
        options: [
            '(1/3) M g sin θ',
            '(1/2) M g sin θ',
            '(2/3) M g sin θ',
            'M g sin θ'
        ],
        correctAnswerIndex: 0,
        explanation: 'For pure rolling down an incline: a = (g sin θ) / (1 + I / (M R²)). For a solid cylinder, I = (1/2) M R², so a = (g sin θ) / (1 + 1/2) = (2/3) g sin θ.\nEquation of motion along incline: M g sin θ - f = M a => f = M g sin θ - (2/3) M g sin θ = (1/3) M g sin θ.',
        difficulty: 'Hard',
        marks: 4.0,
        negativeMarks: 1.33
    },
    {
        id: 'q-jee-adv-2',
        examId: 'exam-jee-advanced',
        subjectId: 'sub-adv-maths',
        questionText: 'Let z be a complex number satisfying |z - 3 - 4i| = 2. The minimum value of |z| is equal to:',
        options: [
            '3',
            '5',
            '2',
            '1'
        ],
        correctAnswerIndex: 0,
        explanation: '|z - (3 + 4i)| = 2 represents a circle in the Argand plane with center C = (3, 4) and radius R = 2.\nThe distance of the center from the origin is |3 + 4i| = √(3² + 4²) = 5.\nThe minimum distance from the origin to any point on the circle is |OC| - R = 5 - 2 = 3.',
        difficulty: 'Hard',
        marks: 4.0,
        negativeMarks: 1.33
    },
    // ==========================================
    // 17. NEET (UG) Questions
    // ==========================================
    {
        id: 'q-neet-1',
        examId: 'exam-neet-ug',
        subjectId: 'sub-neet-biology',
        questionText: 'In a dihybrid cross between two heterozygous pea plants (RrYy x RrYy), what is the expected phenotypic ratio in the F2 generation according to Mendel\'s Law of Independent Assortment?',
        options: [
            '9 : 3 : 3 : 1',
            '1 : 2 : 1',
            '3 : 1',
            '9 : 7'
        ],
        correctAnswerIndex: 0,
        explanation: 'A classic Mendelian dihybrid cross yields 9 Round-Yellow, 3 Round-Green, 3 Wrinkled-Yellow, and 1 Wrinkled-Green (9:3:3:1 ratio).',
        difficulty: 'Easy',
        marks: 4.0,
        negativeMarks: 1.0
    },
    {
        id: 'q-neet-2',
        examId: 'exam-neet-ug',
        subjectId: 'sub-neet-biology',
        questionText: 'Which organelle in eukaryotic cells is termed the "powerhouse of the cell" and possesses its own circular DNA and 70S ribosomes?',
        options: [
            'Mitochondria',
            'Golgi Apparatus',
            'Endoplasmic Reticulum',
            'Lysosome'
        ],
        correctAnswerIndex: 0,
        explanation: 'Mitochondria generate ATP via oxidative phosphorylation and contain their own semiautonomous circular DNA and 70S ribosomes (endosymbiotic origin).',
        difficulty: 'Easy',
        marks: 4.0,
        negativeMarks: 1.0
    },
    {
        id: 'q-neet-3',
        examId: 'exam-neet-ug',
        subjectId: 'sub-neet-chemistry',
        questionText: 'What is the pH of a 10⁻⁸ M aqueous solution of hydrochloric acid (HCl) at 25°C?',
        options: [
            'Between 6.95 and 7.00 (slightly acidic)',
            '8.00 (basic)',
            '6.00',
            '7.00 (pure neutral)'
        ],
        correctAnswerIndex: 0,
        explanation: 'Because the acid solution is extremely dilute, the auto-ionization of water cannot be neglected. Total [H⁺] = [H⁺]_acid + [H⁺]_water = 10⁻⁸ + 10⁻⁷ ≈ 1.05 * 10⁻⁷ M, yielding a pH ≈ 6.98 (slightly acidic, never basic).',
        difficulty: 'Medium',
        marks: 4.0,
        negativeMarks: 1.0
    }
];
export const INITIAL_USERS = [
    {
        id: 'user-student-1',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@aspirant.edu',
        role: 'student',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        targetExam: 'UPSC / SSC / State Exams'
    },
    {
        id: 'user-admin-1',
        name: 'Dr. Rajesh Kumar',
        email: 'rajesh.kumar@mocktest.org',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    }
];
export const INITIAL_ATTEMPTS = [
    {
        id: 'attempt-sample-1',
        userId: 'user-student-1',
        userName: 'Aarav Sharma',
        examId: 'exam-upsc-prelims',
        examTitle: 'UPSC Civil Services (IAS/IPS) Prelims GS-1',
        date: '2026-09-08T18:45:00.000Z',
        totalQuestions: 3,
        attemptedCount: 3,
        correctCount: 3,
        incorrectCount: 0,
        skippedCount: 0,
        markedReviewCount: 1,
        score: 6.0,
        maxScore: 6.0,
        percentage: 100.0,
        accuracyPercentage: 100.0,
        timeTakenSeconds: 142,
        totalDurationSeconds: 1800,
        percentileRank: 99.2,
        rankEstimate: 'AIR 8 / 1240',
        subjectBreakdowns: [
            {
                subjectId: 'sub-polity',
                subjectName: 'Indian Polity & Governance',
                totalQuestions: 2,
                attempted: 2,
                correct: 2,
                incorrect: 0,
                skipped: 0,
                score: 4.0,
                maxScore: 4.0,
                accuracy: 100
            },
            {
                subjectId: 'sub-history',
                subjectName: 'History of India & National Movement',
                totalQuestions: 1,
                attempted: 1,
                correct: 1,
                incorrect: 0,
                skipped: 0,
                score: 2.0,
                maxScore: 2.0,
                accuracy: 100
            }
        ],
        responses: [
            {
                questionId: 'q-upsc-1',
                questionText: 'Under Article 21 of the Constitution of India, which of the following rights has been explicitly recognized as a Fundamental Right by the Supreme Court in the landmark K.S. Puttaswamy judgment (2017)?',
                options: ['Right to Strike', 'Right to Privacy', 'Right to Free Higher Education', 'Right to Absolute Freedom of Commercial Speech'],
                selectedOption: 1,
                correctAnswerIndex: 1,
                isCorrect: true,
                explanation: 'In Justice K.S. Puttaswamy (2017), the Supreme Court declared Right to Privacy as an intrinsic part of Article 21.',
                subjectId: 'sub-polity',
                subjectName: 'Indian Polity & Governance',
                difficulty: 'Medium',
                marksAwarded: 2.0,
                timeSpentSeconds: 45
            },
            {
                questionId: 'q-upsc-2',
                questionText: 'Which constitutional body is tasked under Article 280 with recommending the distribution of net tax proceeds between the Union and the States?',
                options: ['NITI Aayog', 'Goods and Services Tax (GST) Council', 'The Finance Commission of India', 'Inter-State Council'],
                selectedOption: 2,
                correctAnswerIndex: 2,
                isCorrect: true,
                explanation: 'Article 280 specifies Finance Commission recommendations for tax devolution.',
                subjectId: 'sub-polity',
                subjectName: 'Indian Polity & Governance',
                difficulty: 'Easy',
                marksAwarded: 2.0,
                timeSpentSeconds: 32
            },
            {
                questionId: 'q-upsc-4',
                questionText: 'The historic "Lahore Session" of the Indian National Congress held in December 1929 is celebrated in modern Indian history because:',
                options: ['It adopted the historic resolution demanding "Purna Swaraj"', 'It united the Moderates and Extremists', 'The Quit India Movement was launched', 'Accepted Communal Award'],
                selectedOption: 0,
                correctAnswerIndex: 0,
                isCorrect: true,
                explanation: 'The Lahore session passed Purna Swaraj resolution.',
                subjectId: 'sub-history',
                subjectName: 'History of India & National Movement',
                difficulty: 'Easy',
                marksAwarded: 2.0,
                timeSpentSeconds: 28
            }
        ]
    }
];
export const SAMPLE_CSV_CONTENT = `questionText,optionA,optionB,optionC,optionD,correctOption,explanation,subjectName,examName,difficulty,marks,negativeMarks
"Which Article of the Indian Constitution empowers High Courts to issue Writs?","Article 32","Article 226","Article 136","Article 142","B","Article 226 empowers State High Courts to issue writs for Fundamental Rights and other legal rights.","Indian Polity & Governance","UPSC Civil Services (IAS/IPS) Prelims GS-1","Easy",2.0,0.66
"What is the SI unit of Electric Capacitance?","Ohm","Farad","Henry","Siemens","B","The SI unit of capacitance is Farad (F), named after Michael Faraday.","TS EAMCET Physics","TS EAMCET (Engineering & Agriculture) Mock Test","Easy",1.0,0.0
"If tan θ + cot θ = 2, find the value of tan¹⁰⁰ θ + cot¹⁰⁰ θ.","2","1","100","200","A","tan θ + 1/tan θ = 2 => tan θ = 1. Therefore 1¹⁰⁰ + 1¹⁰⁰ = 2.","AP EAMCET Mathematics","AP EAMCET / EAPCET Engineering Mock Test","Easy",1.0,0.0
"In which cell cycle stage does DNA replication occur in eukaryotes?","G1 phase","S phase (Synthesis)","G2 phase","M phase","B","DNA replication and duplication of centrioles occur during the S (Synthesis) phase of Interphase.","NEET Biology (Botany & Zoology)","NEET UG (Medical Entrance) Full Mock Test","Easy",4.0,1.0
"What is the chemical formula of Washing Soda?","NaHCO3","Na2CO3·10H2O","Ca(OH)2","CuSO4·5H2O","B","Washing Soda is Sodium Carbonate Decahydrate (Na2CO3·10H2O).","General Science (10th Standard)","RRB Group D (RRC Level-1) Mock Test","Easy",1.0,0.33`;
