(function () {
  "use strict";

  var config = window.ELKING_CONFIG || {};
  var html = document.documentElement;
  var body = document.body;
  var languageToggle = document.getElementById("language-toggle");
  var nav = document.getElementById("primary-nav");
  var menuToggle = document.getElementById("menu-toggle");
  var form = document.getElementById("quote-form");
  var status = document.getElementById("form-status");
  var currentLanguage = "en";

  var copy = {
    en: {
      pageTitle: "ElKing | Land Transport, Egypt",
      pageDescription: "ElKing provides Egyptian land-transport solutions for petroleum-sector, airport-related, industrial, project and general cargo.",
      skipLink: "Skip to main content",
      brandSub: "LAND TRANSPORT",
      navServices: "Services",
      navFleet: "Fleet",
      navOperations: "Operations",
      navFaq: "FAQ",
      navQuote: "Request a quote",
      languageLabel: "عربي · التبديل إلى العربية",
      menuOpen: "Open navigation menu",
      menuClose: "Close navigation menu",
      heroOrigin: "EGYPT / LAND TRANSPORT",
      heroNote: "A fleet built around the load",
      heroLead: "Land transport for petroleum-sector, airport-related, industrial and general cargo, planned around the real requirements of each move.",
      heroCta: "Plan your shipment",
      heroSecondary: "Explore our services",
      heroImageCaption: "Representative transport image · not an ElKing vehicle photograph",
      fleetTag: "THE FLEET",
      fleetHeading: "A focused fleet.<br>Room for more kinds of work.",
      fleetIntro: "The right transport starts with a clear view of the load, route, access conditions and delivery window.",
      truckLabel: "Trucks",
      truckDescription: "For planned transport assignments across Egypt.",
      jumboLabel: "Jumbo trailers",
      jumboDescription: "For high-volume freight, subject to dimensions and route feasibility.",
      fleetFootnote: "Vehicle makes, payload ratings, dimensions and availability are confirmed against the actual fleet register for each enquiry.",
      relationshipHeading: "Industry relationships",
      relationshipText: "ElKing has established relationships with major oil companies and airport stakeholders, alongside transport capacity for other lawful cargo. Specific customer names are shared only where approved.",
      servicesTag: "WHAT WE MOVE",
      servicesHeading: "Different cargo.<br>One clear plan.",
      servicesIntro: "From recurring supply runs to a one-off project load, we start by understanding what is moving and what the journey requires.",
      serviceOilTitle: "Petroleum & oilfield support",
      serviceOilText: "Transport planning for equipment, materials and supply loads serving petroleum-sector operations, aligned with the specific site and customer requirements.",
      serviceAirportTitle: "Airport-related logistics",
      serviceAirportText: "Ground transport for approved cargo movements and airport-linked supply chains. Airside access, permits and security requirements must be confirmed in advance.",
      serviceJumboTitle: "Jumbo & high-volume freight",
      serviceJumboText: "Large-volume or long-dimensional cargo assessed against trailer dimensions, load restraints, route restrictions and practical access.",
      serviceIndustrialTitle: "Industrial & project cargo",
      serviceIndustrialText: "Equipment, machinery, components and project materials with route and loading requirements reviewed before dispatch.",
      serviceGeneralTitle: "General freight",
      serviceGeneralText: "A practical option for commercial goods, packaged loads, supplies and other lawful cargo that fits the available equipment.",
      serviceMaterialsTitle: "Materials & equipment",
      serviceMaterialsText: "Industrial materials, spare parts and equipment moves scoped around cargo dimensions, handling needs and delivery-site access.",
      serviceCaveat: "Every movement is subject to cargo suitability, vehicle availability, applicable permits, route conditions and agreed handling requirements.",
      imageStamp: "FREIGHT / IN MOTION",
      imageNote: "Illustrative freight transport photo",
      showcaseTag: "BUILT AROUND THE LOAD",
      showcaseHeading: "The job decides the plan.",
      showcaseIntro: "Vehicle and destination are only two inputs. Cargo dimensions, loading access, route restrictions and delivery conditions matter just as much.",
      showcasePoint1: "Cargo and equipment fit reviewed before confirmation",
      showcasePoint2: "Origin, destination and access requirements clarified",
      showcasePoint3: "Handling documents and delivery expectations agreed",
      showcaseCta: "Discuss a transport requirement",
      operationsTag: "ROUTES & READINESS",
      operationsHeading: "Plan the route.<br>Respect the details.",
      operationsIntro: "Egypt's freight corridors connect industrial zones, ports, airports and project sites. ElKing confirms each journey against the actual origin, destination, cargo and access requirements.",
      operationsCta: "Share your route",
      routeSchematic: "ILLUSTRATIVE CORRIDOR SKETCH",
      routeAlexandria: "ALEXANDRIA",
      routeCairo: "CAIRO",
      routeAinSokhna: "AIN SOKHNA",
      routeSuez: "SUEZ",
      routeDisclaimer: "Schematic for discussion only. Not a live map, GPS feed, guaranteed coverage area or confirmed depot list.",
      processTag: "FROM ENQUIRY TO DELIVERY",
      processHeading: "A clear sequence.<br>Fewer surprises.",
      processIntro: "Good transport starts before dispatch. We establish the basics first, then confirm what is feasible for the job.",
      stepOneTitle: "Understand the load",
      stepOneText: "Cargo type, dimensions, weight, handling needs and delivery timing.",
      stepTwoTitle: "Assess the route",
      stepTwoText: "Origin, destination, access, restrictions and required documents.",
      stepThreeTitle: "Confirm the assignment",
      stepThreeText: "Suitable equipment, availability, responsibilities and quotation.",
      stepFourTitle: "Coordinate delivery",
      stepFourText: "Dispatch communication, delivery arrangements and confirmation of receipt.",
      standardsTag: "OPERATIONAL DISCIPLINE",
      standardsHeading: "Reliability is built before the journey.",
      standardsIntro: "The right promise depends on the right checks. Each assignment should be scoped with clear responsibilities and realistic conditions.",
      standardOneTitle: "Cargo suitability",
      standardOneText: "Confirm the load can be carried using available equipment and lawful methods.",
      standardTwoTitle: "Load security & documents",
      standardTwoText: "Agree loading, securement and shipment documentation requirements before dispatch.",
      standardThreeTitle: "Route and site readiness",
      standardThreeText: "Identify access limits, timing constraints, site rules and permit needs up front.",
      standardsNote: "Certifications, permits and formal compliance statements must be added only after the company verifies the supporting documents.",
      faqTag: "BEFORE YOU BOOK",
      faqHeading: "Questions worth answering.",
      faqIntro: "The fastest way to a useful quote is to share clear cargo and route information.",
      faqQ1: "What types of cargo can ElKing discuss?",
      faqA1: "Petroleum-sector and industrial supplies, airport-related cargo logistics, project loads, general freight, materials and equipment. Each job is reviewed for legal suitability and available equipment.",
      faqQ2: "Can you support oil-company or airport requirements?",
      faqA2: "Share the customer, site, cargo and access requirements. Any site induction, permit, security or airside access requirement must be confirmed before the job is accepted.",
      faqQ3: "How do I get an accurate quotation?",
      faqA3: "Provide the origin, destination, cargo description, estimated weight and dimensions, timing, loading constraints and any known document requirements.",
      faqQ4: "Do you publish truck capacity or jumbo dimensions?",
      faqA4: "The public fleet count is 12 trucks and 12 jumbo trailers. Vehicle makes, payload ratings and trailer dimensions should be confirmed against the actual unit assigned to your request.",
      faqQ5: "Can you carry oversized or restricted cargo?",
      faqA5: "Describe the cargo early. Oversized, dangerous or restricted loads require a separate feasibility, equipment, documentation and permit review. No movement is confirmed until that review is complete.",
      faqQ6: "Does the website provide live truck tracking?",
      faqA6: "No live tracking is represented here. Any tracking or progress updates must be agreed using the company's actual operational tools for the specific assignment.",
      quoteTag: "REQUEST A QUOTE",
      quoteHeading: "Tell us what needs to move.",
      quoteIntro: "Start with the cargo and the route. The more detail you can share, the more useful the first discussion will be.",
      quoteReminder: "If dimensions, permits or site access are not yet confirmed, say so. Unknown details can be clarified before a job is accepted.",
      contactPlaceholder: "This is a demo. Use sample details to try the form.",
      labelCompany: "Company / organisation *",
      labelName: "Contact person *",
      labelEmail: "Work email *",
      labelPhone: "Phone / WhatsApp (optional)",
      labelOrigin: "Pickup location *",
      labelDestination: "Delivery location *",
      labelCargo: "Cargo category *",
      labelDate: "Target pickup date",
      labelWeight: "Estimated weight / quantity",
      labelDimensions: "Dimensions / handling notes",
      labelNotes: "Additional details",
      placeholderCompany: "Company name",
      placeholderName: "Your name",
      placeholderEmail: "name@company.com",
      placeholderPhone: "Include country code",
      placeholderOrigin: "City, site or address",
      placeholderDestination: "City, site or address",
      placeholderWeight: "If known",
      placeholderDimensions: "Length × width × height, if known",
      placeholderNotes: "Loading method, site requirements, documents, timing...",
      optionChoose: "Choose a category",
      optionPetroleum: "Petroleum / oilfield supplies",
      optionAirport: "Airport-related cargo",
      optionJumbo: "Jumbo / high-volume freight",
      optionIndustrial: "Industrial / project cargo",
      optionGeneral: "General freight",
      optionOther: "Other / need advice",
      consentText: "I confirm that the details above may be used to prepare this transport enquiry. *",
      submitQuote: "Prepare quote request",
      formPrivacy: "Prototype disclosure: this site does not store or transmit the form. With no verified recipient configured, the form will not send personal or company information.",
      formErrorRequired: "Check the required fields and enter a valid email address before continuing.",
      formDemo: "Demo complete. The form is valid. No request was sent.",
      formMailReady: "Your email application should open with the request prepared. Review the details and send the email to submit it.",
      formMailError: "The email draft could not be opened. Configure the verified contact address and try again.",
      footerRegion: "EGYPTIAN LAND TRANSPORT",
      footerSummary: "Move with a plan. Move with clarity. Start with the load, the route and the requirements.",
      footerExplore: "EXPLORE",
      footerStart: "START HERE",
      footerContactPending: "Contact details pending verification",
      footerImageCredit: "Illustrative photos from Pexels.",
      backTop: "Back to top",
      contactConfigured: "Contact the operations team",
      contactPending: "Company contact details are not configured yet.",
      routeAlt: "Illustrative schematic showing possible freight links between Alexandria, Cairo, Ain Sokhna and Suez; not live tracking or a confirmed ElKing service map"
    },
    ar: {
      pageTitle: "إلكينغ | النقل البري في مصر",
      pageDescription: "حلول نقل بري في مصر لقطاعات البترول والخدمات المرتبطة بالمطارات والصناعة ومشروعات النقل والبضائع العامة.",
      skipLink: "انتقل إلى المحتوى الرئيسي",
      brandSub: "النقل البري",
      navServices: "الخدمات",
      navFleet: "الأسطول",
      navOperations: "التشغيل",
      navFaq: "الأسئلة الشائعة",
      navQuote: "اطلب عرض سعر",
      languageLabel: "EN · Switch to English",
      menuOpen: "فتح قائمة التنقل",
      menuClose: "إغلاق قائمة التنقل",
      heroOrigin: "مصر / النقل البري",
      heroNote: "أسطول يتحدد حسب الحمولة",
      heroLead: "نقل بري للبترول والخدمات المرتبطة بالمطارات والصناعة والبضائع العامة، مع تخطيط كل رحلة وفق متطلباتها الفعلية.",
      heroCta: "خطط لشحنتك",
      heroSecondary: "اكتشف خدماتنا",
      heroImageCaption: "صورة توضيحية للنقل. ليست صورة لشاحنة تابعة لإلكينغ",
      fleetTag: "الأسطول",
      fleetHeading: "أسطول محدد.<br>جاهز لمهام متنوعة.",
      fleetIntro: "يبدأ النقل المناسب بفهم الحمولة والمسار وظروف الوصول وموعد التسليم.",
      truckLabel: "شاحنة",
      truckDescription: "لتكليفات النقل المخطط لها داخل مصر.",
      jumboLabel: "مقطورة جامبو",
      jumboDescription: "للشحنات كبيرة الحجم، وفق الأبعاد وإمكانية تنفيذ المسار.",
      fleetFootnote: "يتم تأكيد الطرازات والحمولات والأبعاد وتوافر المركبات من سجل الأسطول الفعلي لكل طلب.",
      relationshipHeading: "علاقات في قطاعات رئيسية",
      relationshipText: "لدى إلكينغ علاقات قائمة مع شركات بترول كبرى وجهات مرتبطة بالمطارات، إلى جانب القدرة على مناقشة نقل بضائع قانونية أخرى. ولا تُذكر أسماء عملاء إلا بعد الحصول على الموافقة.",
      servicesTag: "ما ننقله",
      servicesHeading: "شحنات مختلفة.<br>خطة واضحة.",
      servicesIntro: "من رحلات التوريد المتكررة إلى حمولة مشروع واحدة، نبدأ بفهم ما سيتم نقله وما تتطلبه الرحلة.",
      serviceOilTitle: "دعم قطاع البترول وحقول النفط",
      serviceOilText: "تخطيط نقل المعدات والخامات والإمدادات لخدمة عمليات قطاع البترول، وفق متطلبات الموقع والعميل.",
      serviceAirportTitle: "الخدمات اللوجستية المرتبطة بالمطارات",
      serviceAirportText: "نقل بري للشحنات المعتمدة وسلاسل الإمداد المرتبطة بالمطارات. يجب تأكيد تصاريح الدخول للمناطق الجوية والأمنية مسبقاً.",
      serviceJumboTitle: "شحنات جامبو وكبيرة الحجم",
      serviceJumboText: "تقييم الشحنات كبيرة الحجم أو طويلة الأبعاد وفق أبعاد المقطورة ووسائل التثبيت وقيود الطريق وسهولة الوصول.",
      serviceIndustrialTitle: "الشحنات الصناعية وشحنات المشروعات",
      serviceIndustrialText: "نقل المعدات والآلات والمكونات ومواد المشروعات بعد مراجعة متطلبات التحميل والمسار.",
      serviceGeneralTitle: "البضائع العامة",
      serviceGeneralText: "خيار عملي للبضائع التجارية والشحنات المعبأة والإمدادات وأي حمولة قانونية تناسب المعدات المتاحة.",
      serviceMaterialsTitle: "الخامات والمعدات",
      serviceMaterialsText: "نقل الخامات الصناعية وقطع الغيار والمعدات وفق أبعاد الحمولة ومتطلبات المناولة وإمكانية الوصول لموقع التسليم.",
      serviceCaveat: "يخضع كل نقل لملاءمة الحمولة وتوافر المركبة والتصاريح اللازمة وظروف الطريق ومتطلبات المناولة المتفق عليها.",
      imageStamp: "شحن / على الطريق",
      imageNote: "صورة توضيحية لنقل البضائع",
      showcaseTag: "الخطة تبدأ من الحمولة",
      showcaseHeading: "طبيعة المهمة تحدد الخطة.",
      showcaseIntro: "النقل الموثوق ليس مجرد مركبة ووجهة. أبعاد الحمولة وإمكانية التحميل وقيود الطريق وظروف التسليم كلها عوامل مهمة.",
      showcasePoint1: "مراجعة ملاءمة الحمولة والمعدات قبل التأكيد",
      showcasePoint2: "تحديد نقطة الانطلاق والوجهة ومتطلبات الوصول",
      showcasePoint3: "الاتفاق على المستندات وتوقعات التسليم",
      showcaseCta: "ناقش متطلبات النقل",
      operationsTag: "المسارات والاستعداد",
      operationsHeading: "خطط للمسار.<br>انتبه للتفاصيل.",
      operationsIntro: "تربط ممرات الشحن في مصر المناطق الصناعية والموانئ والمطارات ومواقع المشروعات. يتم تأكيد كل رحلة وفق نقطة الانطلاق والوجهة والحمولة ومتطلبات الوصول الفعلية.",
      operationsCta: "أرسل مسار الشحنة",
      routeSchematic: "رسم توضيحي لمسارات محتملة",
      routeAlexandria: "الإسكندرية",
      routeCairo: "القاهرة",
      routeAinSokhna: "العين السخنة",
      routeSuez: "السويس",
      routeDisclaimer: "مخطط للنقاش فقط؛ ليس خريطة مباشرة أو نظام GPS أو تأكيداً لنطاق الخدمة أو مواقع الفروع.",
      processTag: "من الطلب إلى التسليم",
      processHeading: "خطوات واضحة.<br>مفاجآت أقل.",
      processIntro: "يبدأ النقل الجيد قبل التحرك. نحدد الأساسيات أولاً ثم نؤكد ما يمكن تنفيذه للمهمة.",
      stepOneTitle: "فهم الحمولة",
      stepOneText: "نوع الحمولة وأبعادها ووزنها وطريقة التعامل معها وموعد التسليم.",
      stepTwoTitle: "تقييم المسار",
      stepTwoText: "نقطة الانطلاق والوجهة وإمكانية الوصول والقيود والمستندات المطلوبة.",
      stepThreeTitle: "تأكيد التكليف",
      stepThreeText: "المعدات المناسبة والتوافر والمسؤوليات وعرض السعر.",
      stepFourTitle: "تنسيق التسليم",
      stepFourText: "التواصل أثناء التشغيل وترتيبات التسليم وتأكيد الاستلام.",
      standardsTag: "الانضباط التشغيلي",
      standardsHeading: "الموثوقية تُبنى قبل الرحلة.",
      standardsIntro: "الوعد المناسب يعتمد على الفحوص الصحيحة. يجب تحديد كل مهمة بمسؤوليات واضحة وظروف واقعية.",
      standardOneTitle: "ملاءمة الحمولة",
      standardOneText: "التأكد من إمكانية نقل الحمولة بالمعدات المتاحة وبطرق قانونية.",
      standardTwoTitle: "تأمين الحمولة والمستندات",
      standardTwoText: "الاتفاق على التحميل والتثبيت ومستندات الشحنة قبل التحرك.",
      standardThreeTitle: "جاهزية الطريق والموقع",
      standardThreeText: "تحديد قيود الوصول ومواعيد التشغيل وقواعد الموقع والتصاريح المطلوبة مسبقاً.",
      standardsNote: "لا تُضاف شهادات أو تصاريح أو ادعاءات امتثال رسمية قبل التحقق من المستندات الداعمة لدى الشركة.",
      faqTag: "قبل الحجز",
      faqHeading: "أسئلة تستحق إجابات واضحة.",
      faqIntro: "للحصول على عرض سعر مفيد، أرسل معلومات دقيقة عن الحمولة والمسار.",
      faqQ1: "ما أنواع الشحنات التي يمكن مناقشتها؟",
      faqA1: "إمدادات البترول والصناعة والخدمات اللوجستية المرتبطة بالمطارات وشحنات المشروعات والبضائع العامة والخامات والمعدات. تتم مراجعة كل مهمة وفق قانونية الحمولة والمعدات المتاحة.",
      faqQ2: "هل يمكنكم التعامل مع متطلبات شركات البترول أو المطارات؟",
      faqA2: "أرسل بيانات العميل والموقع والحمولة ومتطلبات الدخول. يجب تأكيد التدريب أو التصاريح أو متطلبات الأمن أو دخول المناطق الجوية قبل قبول المهمة.",
      faqQ3: "كيف أحصل على عرض سعر دقيق؟",
      faqA3: "أرسل نقطة الانطلاق والوجهة ووصف الحمولة والوزن والأبعاد التقريبية والموعد وقيود التحميل وأي متطلبات معروفة للمستندات.",
      faqQ4: "هل تنشرون حمولة الشاحنات أو أبعاد الجامبو؟",
      faqA4: "عدد الأسطول المعلن هو 12 شاحنة و12 مقطورة جامبو. يتم تأكيد الطرازات والحمولات والأبعاد من بيانات الوحدة الفعلية المخصصة للطلب.",
      faqQ5: "هل يمكنكم نقل الشحنات الضخمة أو المقيدة؟",
      faqA5: "يرجى وصف الحمولة مبكراً. تتطلب الشحنات الضخمة أو الخطرة أو المقيدة مراجعة منفصلة للإمكانية والمعدات والمستندات والتصاريح. لا يتم تأكيد أي رحلة قبل اكتمال المراجعة.",
      faqQ6: "هل يوفر الموقع تتبعاً مباشراً للشاحنات؟",
      faqA6: "لا يدّعي هذا الموقع وجود تتبع مباشر. يجب الاتفاق على أي تحديثات أو متابعة باستخدام الأدوات التشغيلية الفعلية للشركة لكل مهمة.",
      quoteTag: "اطلب عرض سعر",
      quoteHeading: "أخبرنا بما تريد نقله.",
      quoteIntro: "ابدأ بالحمولة والمسار. كلما زادت التفاصيل التي ترسلها، أصبحت المناقشة الأولى أكثر فائدة.",
      quoteReminder: "إذا لم تُحسم الأبعاد أو التصاريح أو إمكانية دخول الموقع بعد، اذكر ذلك. يمكن توضيح التفاصيل الناقصة قبل قبول المهمة.",
      contactPlaceholder: "هذا عرض تجريبي. استخدم بيانات تجريبية لتجربة النموذج.",
      labelCompany: "الشركة / المؤسسة *",
      labelName: "اسم مسؤول التواصل *",
      labelEmail: "البريد الإلكتروني للعمل *",
      labelPhone: "الهاتف / واتساب (اختياري)",
      labelOrigin: "مكان الاستلام *",
      labelDestination: "مكان التسليم *",
      labelCargo: "فئة الحمولة *",
      labelDate: "تاريخ الاستلام المستهدف",
      labelWeight: "الوزن / الكمية التقديرية",
      labelDimensions: "الأبعاد / ملاحظات المناولة",
      labelNotes: "تفاصيل إضافية",
      placeholderCompany: "اسم الشركة",
      placeholderName: "اسمك",
      placeholderEmail: "name@company.com",
      placeholderPhone: "أضف مفتاح الدولة",
      placeholderOrigin: "المدينة أو الموقع أو العنوان",
      placeholderDestination: "المدينة أو الموقع أو العنوان",
      placeholderWeight: "إن توفرت المعلومة",
      placeholderDimensions: "الطول × العرض × الارتفاع، إن توفرت",
      placeholderNotes: "طريقة التحميل ومتطلبات الموقع والمستندات والموعد...",
      optionChoose: "اختر الفئة",
      optionPetroleum: "إمدادات البترول / حقول النفط",
      optionAirport: "شحنة مرتبطة بالمطارات",
      optionJumbo: "جامبو / شحنة كبيرة الحجم",
      optionIndustrial: "شحنة صناعية / مشروع",
      optionGeneral: "بضائع عامة",
      optionOther: "أخرى / أحتاج إلى استشارة",
      consentText: "أؤكد السماح باستخدام البيانات أعلاه لإعداد طلب النقل هذا. *",
      submitQuote: "إعداد طلب عرض السعر",
      formPrivacy: "تنبيه: هذا نموذج أولي لا يخزن البيانات أو يرسلها. ما لم يتم إعداد جهة استلام موثقة، لن تُرسل أي معلومات شخصية أو خاصة بالشركة.",
      formErrorRequired: "يرجى مراجعة الحقول المطلوبة وإدخال بريد إلكتروني صحيح قبل المتابعة.",
      formDemo: "اكتملت التجربة. البيانات صحيحة ولم يتم إرسال الطلب.",
      formMailReady: "يفترض أن يفتح تطبيق البريد مع الطلب مجهزاً. راجع التفاصيل ثم أرسل الرسالة لإتمام الإرسال.",
      formMailError: "تعذر فتح مسودة البريد. أضف عنوان التواصل الرسمي ثم أعد المحاولة.",
      footerRegion: "النقل البري في مصر",
      footerSummary: "انقل بخطة واضحة. ابدأ بالحمولة والمسار والمتطلبات.",
      footerExplore: "استكشف",
      footerStart: "ابدأ هنا",
      footerContactPending: "بيانات التواصل بانتظار التحقق",
      footerImageCredit: "الصور التوضيحية من Pexels.",
      backTop: "العودة للأعلى",
      contactConfigured: "تواصل مع فريق التشغيل",
      contactPending: "بيانات التواصل الرسمية للشركة لم تُضف بعد.",
      routeAlt: "مخطط توضيحي لروابط نقل محتملة بين الإسكندرية والقاهرة والعين السخنة والسويس؛ ليس تتبعاً مباشراً أو خريطة خدمات مؤكدة لإلكينغ"
    }
  };

  function updateContactDetails() {
    var note = document.getElementById("contact-placeholder");
    var footerNote = document.getElementById("footer-contact");
    if (!note) return;

    var contacts = [];
    if (typeof config.phoneDisplay === "string" && config.phoneDisplay.trim() && /^tel:/i.test(config.phoneHref || "")) {
      contacts.push({ label: config.phoneDisplay.trim(), href: config.phoneHref });
    }
    if (typeof config.contactEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail)) {
      contacts.push({ label: config.contactEmail, href: "mailto:" + config.contactEmail });
    }
    var whatsappUrl = "";
    if (typeof config.whatsappHref === "string") {
      try {
        var candidateWhatsappUrl = new URL(config.whatsappHref);
        if (candidateWhatsappUrl.protocol === "https:" && ["wa.me", "api.whatsapp.com"].includes(candidateWhatsappUrl.hostname.toLowerCase())) {
          whatsappUrl = candidateWhatsappUrl.href;
        }
      } catch (error) {
        whatsappUrl = "";
      }
    }
    if (whatsappUrl) {
      contacts.push({ label: currentLanguage === "ar" ? "واتساب" : "WhatsApp", href: whatsappUrl, external: true });
    }
    if (typeof config.registeredAddress === "string" && config.registeredAddress.trim()) {
      contacts.push({ label: config.registeredAddress.trim() });
    }

    note.textContent = "";
    if (footerNote) footerNote.textContent = "";
    if (!contacts.length) {
      note.textContent = copy[currentLanguage].contactPlaceholder;
      if (footerNote) footerNote.textContent = copy[currentLanguage].footerContactPending;
      return;
    }

    function renderContacts(container, intro) {
      if (intro) container.appendChild(document.createTextNode(intro + ": "));
      contacts.forEach(function (contact, index) {
        if (index) container.appendChild(document.createTextNode(" · "));
        var item = document.createElement(contact.href ? "a" : "span");
        if (contact.href) item.href = contact.href;
        if (contact.external) {
          item.target = "_blank";
          item.rel = "noopener noreferrer";
        }
        item.className = "configured-contact";
        item.textContent = contact.label;
        container.appendChild(item);
      });
    }

    renderContacts(note, copy[currentLanguage].contactConfigured);
    if (footerNote) renderContacts(footerNote, "");
  }


  function initScrollMotion() {
    var reducedMotion = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

    if (reducedMotion || !("IntersectionObserver" in window)) return;

    var revealSelector = [
      ".fleet-intro",
      ".metric",
      ".relationship-note",
      ".section-heading-grid",
      ".service-row",
      ".showcase-image",
      ".showcase-copy",
      ".operations-copy",
      ".route-diagram",
      ".process-list li",
      ".standards-grid > div",
      ".standards-list li",
      ".faq-row",
      ".quote-copy",
      ".quote-form"
    ].join(",");

    var targets = Array.prototype.slice.call(document.querySelectorAll(revealSelector));
    if (!targets.length) return;

    body.classList.add("motion-ready");
    targets.forEach(function (element) {
      element.classList.add("scroll-reveal");
    });

    [
      [".metric", 38],
      [".service-row", 38],
      [".process-list li", 44],
      [".standards-list li", 40],
      [".faq-row", 38]
    ].forEach(function (group) {
      document.querySelectorAll(group[0]).forEach(function (element, index) {
        element.style.setProperty("--reveal-delay", (index % 4) * group[1] + "ms");
      });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });

      if (!body.querySelector(".scroll-reveal:not(.is-visible)")) {
        observer.disconnect();
      }
    }, {
      threshold: 0.04,
      rootMargin: "0px 0px 7% 0px"
    });

    targets.forEach(function (element) {
      observer.observe(element);
    });
  }

  function setLocale(language) {
    currentLanguage = language;
    html.lang = language === "ar" ? "ar" : "en";
    html.dir = language === "ar" ? "rtl" : "ltr";
    body.classList.toggle("lang-ar", language === "ar");

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      var key = element.getAttribute("data-i18n");
      if (copy[language][key] !== undefined) {
        element.innerHTML = copy[language][key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      var key = element.getAttribute("data-i18n-placeholder");
      if (copy[language][key] !== undefined) element.setAttribute("placeholder", copy[language][key]);
    });

    document.title = copy[language].pageTitle;
    var description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", copy[language].pageDescription);
    languageToggle.textContent = language === "en" ? "عربي" : "EN";
    languageToggle.setAttribute("aria-label", copy[language].languageLabel);
    languageToggle.lang = language === "ar" ? "en" : "ar";
    document.querySelector(".showcase-image img").alt = language === "ar" ? "صورة توضيحية لشاحنة تنقل مواد صناعية طويلة على طريق سريع" : "Illustrative truck carrying long industrial materials on a highway";
    nav.setAttribute("aria-label", language === "ar" ? "التنقل الرئيسي" : "Primary navigation");
    menuToggle.setAttribute("aria-label", nav.classList.contains("is-open") ? copy[language].menuClose : copy[language].menuOpen);
    document.querySelector('.route-diagram').setAttribute("aria-label", copy[language].routeAlt);
    if (status.classList.contains("is-visible")) {
      showStatus(status.dataset.statusKey || "formDemo", status.dataset.statusType || "error");
    }
    updateContactDetails();
  }

  function showStatus(key, type) {
    status.textContent = copy[currentLanguage][key] || key;
    status.dataset.statusKey = key;
    status.dataset.statusType = type;
    status.className = "form-status is-visible " + (type === "success" ? "is-success" : "is-error");
  }

  languageToggle.addEventListener("click", function () {
    setLocale(currentLanguage === "en" ? "ar" : "en");
  });

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? copy[currentLanguage].menuClose : copy[currentLanguage].menuOpen);
  }

  menuToggle.addEventListener("click", function (event) {
    var open = !nav.classList.contains("is-open");
    setMenu(open);
    if (open && event.detail === 0) nav.querySelector("a").focus();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  document.addEventListener("click", function (event) {
    if (!menuToggle.contains(event.target) && nav.classList.contains("is-open")) setMenu(false);
  });
  var mobileQuery = window.matchMedia("(max-width: 820px)");
  var closeMenuOnDesktop = function () { setMenu(false); };
  if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", closeMenuOnDesktop);
  else if (mobileQuery.addListener) mobileQuery.addListener(closeMenuOnDesktop);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.className = "form-status";

    form.querySelectorAll("input[required]:not([type=checkbox])").forEach(function (input) {
      input.value = input.value.trim();
    });

    if (!form.checkValidity()) {
      form.reportValidity();
      showStatus("formErrorRequired", "error");
      return;
    }

    var data = new FormData(form);
    var fields = [
      ["Company / organisation", data.get("company")],
      ["Contact person", data.get("contactName")],
      ["Email", data.get("email")],
      ["Phone", data.get("phone") || "Not provided"],
      ["Pickup", data.get("origin")],
      ["Delivery", data.get("destination")],
      ["Cargo category", form.querySelector("#cargo-type option:checked").textContent],
      ["Target date", data.get("pickupDate") || "Not specified"],
      ["Estimated weight / quantity", data.get("weight") || "Not specified"],
      ["Dimensions / handling", data.get("dimensions") || "Not specified"],
      ["Additional details", data.get("notes") || "Not provided"]
    ];
    var bodyText = fields.map(function (field) { return field[0] + ": " + field[1]; }).join("\n");

    if (typeof config.contactEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail)) {
      var mailto = "mailto:" + config.contactEmail + "?subject=" + encodeURIComponent("ElKing transport quote enquiry") + "&body=" + encodeURIComponent(bodyText);
      try {
        window.location.href = mailto;
        showStatus("formMailReady", "success");
      } catch (error) {
        showStatus("formMailError", "error");
      }
      return;
    }

    // No contact is configured: validate only; never imply the request was transmitted.
    showStatus("formDemo", "success");
    status.focus();
  });

  form.querySelector('[type="submit"]').disabled = false;

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var pickupDate = document.getElementById("pickup-date");
  if (pickupDate) {
    var today = new Date();
    var localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    pickupDate.min = localToday;
  }

  // Keep the composition intact when an illustrative photo host is unavailable.
  document.querySelectorAll("img").forEach(function (image) {
    var hideBroken = function () { image.hidden = true; };
    image.addEventListener("error", hideBroken, { once: true });
    if (image.complete && image.naturalWidth === 0) hideBroken();
  });

  setLocale("en");
  initScrollMotion();
})();
