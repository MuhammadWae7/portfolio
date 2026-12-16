export const contacts = {
  email: 'mahammadwael2@gmail.com',
  github: 'https://github.com/MuhammadWae7',
  linkedin: 'https://www.linkedin.com/in/muhammad-wael-529362327/',
};

export const themeColors = { light: '#f8f7f2', dark: '#191a1e' };

export const projects = [
  {
    key: 'elking', index: '01', name: 'ElKing Egypt', plate: 'ELKING', demo: 'demos/elking/index.html',
    images: [
      { file: 'elking', width: 800, height: 533, alt: ['ElKing’s land transport homepage with oversized lettering and red buttons', 'الصفحة الرئيسية لشركة ElKing للنقل البري بحروف كبيرة وأزرار حمراء'] },
    ],
    en: {
      type: 'Website & motion', status: 'Independent project',
      intro: 'An Egyptian land transport website. My contribution was making the site feel smoother to browse, especially on a phone.',
      notes: [
        ['What I worked on', 'I refined how the site scrolls and animated the mobile menu opening and closing.'],
        ['What I learned', 'Movement helps when it clarifies an action. The menu needed a clear sense of opening and closing; the rest of the page could stay quiet.'],
      ],
      labels: ['Web interaction', 'Mobile navigation'],
    },
    ar: {
      type: 'موقع وحركة', status: 'مشروع مستقل',
      intro: 'موقع مصري للنقل البري. ركزت مساهمتي على جعل التصفح أكثر سلاسة، خاصةً على الهاتف.',
      notes: [
        ['ما عملت عليه', 'حسّنت تجربة التمرير وأضفت حركة بسيطة عند فتح قائمة الهاتف وإغلاقها.'],
        ['ما تعلمته', 'تكون الحركة مفيدة عندما توضّح الإجراء. احتاجت القائمة إلى انتقال واضح عند الفتح والإغلاق، بينما بقيت بقية الصفحة هادئة.'],
      ],
      labels: ['تفاعل الويب', 'تنقل الهاتف'],
    },
  },
  {
    key: 'sutra', index: '02', name: 'Sutra', plate: 'SUTRA', demo: 'demos/sutra/index.html',
    images: [
      { file: 'sutra', width: 800, height: 786, alt: ['Sutra menswear storefront with a seasonal editorial and streetwear photography', 'واجهة متجر Sutra للملابس الرجالية بتصوير للأزياء وتقديم للمجموعة الموسمية'] },
      { file: 'sutra-shop', width: 800, height: 674, alt: ['Sutra’s catalogue with filters and a product grid', 'كتالوج Sutra مع فلاتر وشبكة للمنتجات'] },
    ],
    en: {
      type: 'Storefront & admin', status: 'Working prototype',
      intro: 'A menswear shop prototype that explores two sides of e-commerce: shopping for a product and keeping the store organized.',
      notes: [
        ['Customer flow', 'The prototype covers product filters, a cart, and a guest checkout with test inputs.'],
        ['Store management', 'I separated product and order management from the storefront so each interface could follow the way its users work.'],
      ],
      labels: ['Product discovery', 'Checkout', 'Store admin'],
    },
    ar: {
      type: 'متجر ولوحة إدارة', status: 'نموذج أولي يعمل',
      intro: 'نموذج أولي لمتجر ملابس رجالية يستكشف جانبين من التجارة الإلكترونية: التسوق وتنظيم المتجر.',
      notes: [
        ['رحلة العميل', 'يشمل النموذج تصفية المنتجات وسلة التسوق وإتمام الطلب كزائر باستخدام بيانات تجريبية.'],
        ['إدارة المتجر', 'فصلت إدارة المنتجات والطلبات عن واجهة التسوق حتى تناسب كل واجهة طريقة عمل مستخدميها.'],
      ],
      labels: ['استكشاف المنتجات', 'إتمام الطلب', 'إدارة المتجر'],
    },
  },
  {
    key: 'nova', index: '03', name: 'NOVA Store', plate: 'NOVA',
    images: [
      { file: 'nova-product', width: 800, height: 556, alt: ['NOVA’s Arabic product page with a green evening dress and golden controls', 'صفحة منتج عربية في NOVA تعرض فستان سهرة أخضر وعناصر تحكم ذهبية'] },
      { file: 'nova', width: 800, height: 556, alt: ['NOVA’s Arabic storefront home with a dark fashion campaign', 'واجهة متجر NOVA بالعربية بتصوير أزياء داكن'] },
    ],
    en: {
      type: 'Arabic e-commerce', status: 'Project in progress',
      intro: 'An Arabic fashion storefront. I explored how product discovery, checkout, and store management should work in a right-to-left interface.',
      notes: [
        ['Storefront', 'I worked on making categories and product details easy to scan in Arabic and organizing the next steps in the checkout.'],
        ['Behind the storefront', 'I explored separate product and order views for the people managing the shop.'],
      ],
      labels: ['Arabic & RTL', 'Product pages', 'Shop workflows'],
    },
    ar: {
      type: 'تجارة إلكترونية بالعربية', status: 'مشروع قيد العمل',
      intro: 'واجهة متجر أزياء عربية استكشفت فيها عرض المنتجات وإتمام الطلب وإدارة المتجر ضمن تخطيط من اليمين إلى اليسار.',
      notes: [
        ['واجهة المتجر', 'عملت على تسهيل تصفح الأقسام وتفاصيل المنتجات بالعربية وتنظيم خطوات إتمام الطلب.'],
        ['خلف واجهة المتجر', 'استكشفت شاشات منفصلة للمنتجات والطلبات لمن يتولى إدارة المتجر.'],
      ],
      labels: ['العربية واتجاه RTL', 'صفحات المنتجات', 'مسارات التسوق'],
    },
  },
  {
    key: 'vanguard', index: '04', name: 'Vanguard Studio', plate: 'VANGUARD',
    images: [
      { file: 'vanguard', width: 800, height: 556, alt: ['Vanguard Studio’s homepage showing a mint and white project workspace', 'الصفحة الرئيسية لـ Vanguard Studio تعرض مساحة عمل باللونين الأخضر الفاتح والأبيض'] },
      { file: 'vanguard-workspace', width: 800, height: 556, alt: ['Vanguard’s project dashboard with direction and quality findings', 'لوحة مشروع Vanguard تعرض اتجاه المشروع وملاحظات الجودة'] },
    ],
    en: {
      type: 'Project workspace', status: 'In development',
      intro: 'A studio-style workspace that keeps the brief, project direction, and review notes in one place.',
      notes: [
        ['How it’s organized', 'The workspace brings together project intake, planning decisions, and quality findings so there’s a record of how the work evolved.'],
        ['Under the hood', 'I worked through database setup and schema issues in local development with PostgreSQL and Neon.'],
      ],
      labels: ['Project workflows', 'Review', 'PostgreSQL'],
    },
    ar: {
      type: 'مساحة عمل للمشاريع', status: 'قيد التطوير',
      intro: 'مساحة عمل بأسلوب الاستوديو تجمع وصف المشروع وتوجهه وملاحظات المراجعة في مكان واحد.',
      notes: [
        ['كيف نُظّمت', 'تجمع المساحة وصف المشروع وقرارات التخطيط وملاحظات الجودة، ليبقى تطور العمل واضحًا ويمكن تتبعه.'],
        ['خلف الكواليس', 'تعاملت مع إعداد قاعدة البيانات ومشكلات المخطط أثناء التطوير المحلي باستخدام PostgreSQL وNeon.'],
      ],
      labels: ['مسارات المشاريع', 'المراجعة', 'PostgreSQL'],
    },
  },
];

export const copy = {
  en: {
    title: 'Mahammad Wael | Developer portfolio',
    description: 'A portfolio by Mahammad Wael, a self-taught developer in Egypt. Explore four web projects and read or download his résumé.',
    name: ['Mahammad', 'Wael'], displayName: 'Mahammad Wael', skip: 'Skip to content', nav: ['Work', 'Résumé', 'Contact'],
    alternate: 'العربية', alternateLabel: 'العربية · اقرأ بالعربية', emailAction: 'Say hello',
    role: 'Web developer', heroText: 'I’m a self-taught developer based in Egypt. I build websites with a focus on motion and interaction.',
    explore: 'Explore my work', download: 'Download CV', drag: 'Drag me!', sound: 'Sound', reset: 'Reset view',
    controls: 'Click to change expression. Drag or use the arrow keys to rotate. Home resets the view.',
    scroll: 'Scroll to explore', heroAlt: 'An ivory retro computer with a smiling blue pixel face and mechanical keyboard',
    workTag: 'Project archive', workTitle: 'Selected work.', workIntro: 'Four projects, from the movement of a mobile menu to the systems behind a shop or studio.',
    stageTitle: 'Preview station', stageIndex: 'Project index', openPreview: 'Enlarge preview', openImage: 'Open screenshot', notes: 'Project notes',
    openDemo: 'Open demo', localDemo: 'Open local demo', screenshots: 'Project screenshots', demoUnavailable: 'Public demo unavailable',
    prevShot: 'Previous screenshot', nextShot: 'Next screenshot', screenShotsHint: 'Use the two physical arrow buttons on the monitor bezel, or focus the computer and press ← / →. A horizontal swipe also works; click the screen to enlarge.',
    resumeTag: 'Résumé', resumeTitle: 'On paper.', resumeIntro: 'What I’ve built, what I’m learning, and how I approach a new project.',
    resumePDF: 'Original PDF · English · 1 page', resumeDoc: 'Curriculum vitae', resumeRef: 'MW / CV',
    resumeTabs: [
      { id: 'profile', label: 'Profile', heading: 'Self-taught developer', body: 'I turn requirements and ideas into web prototypes, then test and refine the details. I use AI-assisted tools for research, planning, and debugging.', facts: [['Focus', 'Web development and interaction'], ['Based in', 'Egypt']] },
      { id: 'skills', label: 'Toolkit', heading: 'What I work with', facts: [['Web & code', 'HTML, CSS, Python, and web fundamentals'], ['Prototyping', 'Prompt design, AI-assisted coding, and iteration'], ['Systems', 'Linux and networking fundamentals; cybersecurity self-study']] },
      { id: 'education', label: 'Education', heading: 'Mansoura University', body: 'Faculty of Specific Education. Graduated in 2025.', facts: [['Arabic', 'Native'], ['English', 'Intermediate (estimated B1)']] },
    ],
    contactTag: 'Contact', contactTitle: ['Let’s build', 'something.'], contactPrompt: 'Have a project in mind? Tell me what you’re working on.', emailLabel: 'Email Mahammad Wael', emailButton: 'Email',
    backToTop: 'Back to top', close: 'Close preview', save: 'View full image',
  },
  ar: {
    title: 'محمد وائل | معرض الأعمال',
    description: 'معرض أعمال محمد وائل، مطور عصامي من مصر. استكشف أربعة مشاريع ويب واقرأ السيرة الذاتية أو حمّلها.',
    name: ['محمد', 'وائل'], displayName: 'محمد وائل', skip: 'انتقل إلى المحتوى', nav: ['الأعمال', 'السيرة الذاتية', 'التواصل'],
    alternate: 'EN', alternateLabel: 'EN · Read in English', emailAction: 'تواصل معي',
    role: 'مطور ويب', heroText: 'أنا مطور عصامي من مصر. أبني مواقع ويب وأهتم بتفاصيل الحركة والتفاعل.',
    explore: 'استكشف أعمالي', download: 'حمّل السيرة الذاتية', drag: 'حرّكني!', sound: 'الصوت', reset: 'إعادة ضبط العرض',
    controls: 'اضغط لتغيير التعبير. اسحب أو استخدم الأسهم للتدوير وزر Home لإعادة الضبط.',
    scroll: 'مرّر للاستكشاف', heroAlt: 'حاسوب كلاسيكي بلون عاجي ووجه أزرق مبتسم ولوحة مفاتيح ميكانيكية',
    workTag: 'أرشيف المشاريع', workTitle: 'أعمال مختارة.', workIntro: 'أربعة مشاريع، من حركة قائمة الهاتف إلى تفاصيل العمل خلف متجر أو استوديو.',
    stageTitle: 'معاينة المشاريع', stageIndex: 'فهرس المشاريع', openPreview: 'تكبير المعاينة', openImage: 'عرض لقطة الشاشة', notes: 'ملاحظات المشروع',
    openDemo: 'فتح العرض التجريبي', localDemo: 'فتح العرض المحلي', screenshots: 'لقطات المشروع', demoUnavailable: 'العرض العام غير متاح',
    prevShot: 'اللقطة السابقة', nextShot: 'اللقطة التالية', screenShotsHint: 'استخدم زري السهم الفعليين على إطار الشاشة، أو ضع التركيز على الحاسوب واضغط ← / →. يعمل التمرير الأفقي أيضًا؛ اضغط على الشاشة لتكبيرها.',
    resumeTag: 'السيرة الذاتية', resumeTitle: 'على الورق.', resumeIntro: 'ما بنيته، وما أتعلمه، وكيف أبدأ العمل على مشروع جديد.',
    resumePDF: 'ملف PDF الأصلي · بالإنجليزية · صفحة واحدة', resumeDoc: 'السيرة الذاتية', resumeRef: 'MW / CV',
    resumeTabs: [
      { id: 'profile', label: 'نبذة', heading: 'مطور عصامي', body: 'أحوّل المتطلبات والأفكار إلى نماذج ويب أولية، ثم أختبر التفاصيل وأحسّنها. أستخدم أدوات الذكاء الاصطناعي في البحث والتخطيط وتصحيح الأخطاء.', facts: [['التركيز', 'تطوير الويب والتفاعل'], ['الإقامة', 'مصر']] },
      { id: 'skills', label: 'الأدوات', heading: 'الأدوات التي أعمل بها', facts: [['البرمجة والويب', 'HTML وCSS وPython وأساسيات تطوير الويب'], ['بناء النماذج', 'تصميم الأوامر والبرمجة بمساعدة الذكاء الاصطناعي والتحسين المستمر'], ['الأنظمة', 'أساسيات لينكس والشبكات، وتعلم ذاتي في الأمن السيبراني']] },
      { id: 'education', label: 'التعليم', heading: 'جامعة المنصورة', body: 'كلية التربية النوعية. تخرّجت عام ٢٠٢٥.', facts: [['العربية', 'اللغة الأم'], ['الإنجليزية', 'متوسط (تقدير B1)']] },
    ],
    contactTag: 'التواصل', contactTitle: ['لنبنِ شيئًا', 'معًا.'], contactPrompt: 'هل لديك مشروع في ذهنك؟ أخبرني بما تعمل عليه.', emailLabel: 'راسل محمد وائل', emailButton: 'راسلني',
    backToTop: 'العودة للأعلى', close: 'إغلاق المعاينة', save: 'عرض الصورة كاملة',
  },
};
