
export const GRADING_SYSTEM = [
  { 
    min: 90, 
    grade: 'A+', 
    remarksEn: 'Outstanding achievement! You have demonstrated absolute mastery of the curriculum. Your dedication is truly exemplary.',
    remarksUr: 'غیر معمولی کامیابی! آپ نے نصاب پر مکمل عبور حاصل کیا ہے۔ آپ کی محنت واقعی قابلِ ستائش ہے۔'
  },
  { 
    min: 80, 
    grade: 'A', 
    remarksEn: 'Excellent performance! Your consistent effort and clear understanding of subjects are highly commendable.',
    remarksUr: 'بہترین کارکردگی! آپ کی مسلسل محنت اور مضامین پر گہری سمجھ بوجھ قابلِ تحسین ہے۔'
  },
  { 
    min: 70, 
    grade: 'B+', 
    remarksEn: 'Very good result! You have a solid grasp of the core concepts. Keep striving for the top tier.',
    remarksUr: 'بہت اچھا نتیجہ! آپ بنیادی تصورات پر مضبوط گرفت رکھتے ہیں۔ مزید بہتری کے لیے محنت جاری رکھیں۔'
  },
  { 
    min: 60, 
    grade: 'B', 
    remarksEn: 'Good effort, but there is room for further improvement. Focus on your weak areas to secure an A grade next time.',
    remarksUr: 'اچھی کوشش ہے، لیکن مزید بہتری کی گنجائش ہے۔ اگلی بار اے گریڈ حاصل کرنے کے لیے کمزور پہلوؤں پر توجہ دیں۔'
  },
  { 
    min: 50, 
    grade: 'C', 
    remarksEn: 'Satisfactory performance. You are meeting the basic requirements, but you must work harder to achieve higher grades.',
    remarksUr: 'اطمینان بخش کارکردگی۔ آپ بنیادی ضروریات پوری کر رہے ہیں، لیکن اعلیٰ گریڈز کے لیے آپ کو مزید محنت کرنی ہوگی۔'
  },
  { 
    min: 40, 
    grade: 'D', 
    remarksEn: 'Below average performance. Immediate attention is required. We suggest more focused self-study and teacher consultation.',
    remarksUr: 'اوسط سے کم کارکردگی۔ فوری توجہ کی ضرورت ہے۔ ہم زیادہ منظم مطالعہ اور اساتذہ سے رہنمائی کا مشورہ دیتے ہیں۔'
  },
  { 
    min: 30, 
    grade: 'E', 
    remarksEn: 'Poor result. You have missed several key learning objectives. A complete review of the syllabus is necessary.',
    remarksUr: 'ناقص نتیجہ۔ آپ نے کئی اہم تعلیمی اہداف کھو دیے ہیں۔ نصاب کے مکمل جائزے اور سخت محنت کی ضرورت ہے۔'
  },
  { 
    min: 0, 
    grade: 'F', 
    remarksEn: 'Failed. Minimum criteria not met. Refocus your energy and start over with a better study plan. Failure is a learning step.',
    remarksUr: 'ناکام۔ کم از کم معیار پورا نہیں ہو سکا۔ اپنی تمام تر توجہ پڑھائی پر مرکوز کریں اور ایک بہتر لائحہ عمل کے ساتھ دوبارہ آغاز کریں۔'
  },
];

export const TRANSLATIONS = {
  en: {
    home: 'Home',
    addStudent: 'Add Student',
    fullResult: 'Full Result',
    download: 'Export Center',
    langSwitch: 'اردو',
    title: 'ResultifyX',
    subtitle: 'Pro Result Management',
    studentName: 'Student Name',
    fatherName: 'Father Name',
    address: 'Address',
    dob: 'Date of Birth',
    gender: 'Gender',
    age: 'Age',
    joiningDate: 'Joining Date',
    subjects: 'Subjects',
    addSubject: 'New Subject',
    save: 'Sync Data',
    cancel: 'Discard',
    totalMarks: 'Max Marks',
    obtainedMarks: 'Obtained',
    percentage: 'Perc %',
    grade: 'Grade',
    remarks: 'Remarks',
    position: 'Pos',
    actions: 'Actions',
    view: 'View',
    edit: 'Edit',
    delete: 'Delete',
    downloadPdf: 'Download PDF',
    resetAll: 'Clear All Data',
    confirmReset: 'Are you sure you want to permanently delete all student data?',
    searchPlaceholder: 'Search by Name or ID...',
    footerDesc: 'The ultimate smart management suite for modern educators. Precision, Speed, and Elegance combined.',
    copyright: '© 2025 ResultifyX Global. All Rights Reserved.',
    totalStudents: 'Total Students',
    quickActions: 'Quick Links',
    personalMarksheet: 'Personal Marksheet',
    subjectName: 'Subject',
    maxMarks: 'Max',
    withRemarks: 'With Details/Remarks',
    withoutRemarks: 'Compact List',
    // Added 'menu' translation
    menu: 'Menu'
  },
  ur: {
    home: 'ہوم',
    addStudent: 'طالب علم شامل کریں',
    fullResult: 'مکمل رزلٹ',
    download: 'ایکسپورٹ سینٹر',
    langSwitch: 'English',
    title: 'رزلٹی فائی ایکس',
    subtitle: 'پرو رزلٹ مینجمنٹ',
    studentName: 'نام',
    fatherName: 'والد کا نام',
    address: 'پتہ',
    dob: 'تاریخ پیدائش',
    gender: 'جنس',
    age: 'عمر',
    joiningDate: 'شمولیت کی تاریخ',
    subjects: 'مضامین',
    addSubject: 'مضمون شامل کریں',
    save: 'ڈیٹا محفوظ کریں',
    cancel: 'منسوخ کریں',
    totalMarks: 'کل نمبر',
    obtainedMarks: 'حاصل کردہ',
    percentage: 'فیصد',
    grade: 'گریڈ',
    remarks: 'ریمارکس',
    position: 'پوزیشن',
    actions: 'اقدامات',
    view: 'دیکھیں',
    edit: 'ترمیم',
    delete: 'حذف',
    downloadPdf: 'پی ڈی ایف ڈاؤن لوڈ',
    resetAll: 'تمام ڈیٹا صاف کریں',
    confirmReset: 'کیا آپ واقعی تمام طلباء کا ڈیٹا حذف کرنا چاہتے ہیں؟',
    searchPlaceholder: 'نام یا رول نمبر سے تلاش کریں...',
    footerDesc: 'جدید اساتذہ کے لیے حتمی سمارٹ مینجمنٹ سوٹ۔ درستگی، رفتار اور خوبصورتی کا امتزاج۔',
    copyright: '© 2025 رزلٹی فائی ایکس۔ جملہ حقوق محفوظ ہیں۔',
    totalStudents: 'کل طلباء',
    quickActions: 'فوری لنکس',
    personalMarksheet: 'ذاتی مارک شیٹ',
    subjectName: 'مضمون',
    maxMarks: 'کل نمبر',
    withRemarks: 'ریمارکس کے ساتھ',
    withoutRemarks: 'مختصر فہرست',
    // Added 'menu' translation
    menu: 'مینیو'
  }
};