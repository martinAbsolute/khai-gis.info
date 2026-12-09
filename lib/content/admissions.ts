import type { Localized } from "@/lib/site";

export type ProgramDocument = {
  kind: "program" | "research-program" | "entrance";
  href: string;
  title?: Localized;
  rows: Array<{ label: Localized; value: Localized }>;
};

export type Fact = { label: Localized; value: Localized };

export type SpecialtyColumn = {
  title: Localized;
  subtitle?: Localized;
  facts: Fact[];
  about?: Localized[];
  programHref?: string;
};

export type Source = { label: Localized; href: string };

const L = (uk: string, en: string): Localized => ({ uk, en });

const level = L("Рівень вищої освіти", "Level of higher education");
const specialty = L("Спеціальність", "Specialty");
const field = L("Галузь знань", "Field of study");
const qualification = L("Кваліфікація", "Qualification");
const degree = L("Освітній ступінь", "Degree");
const program = L("Освітня програма", "Educational program");

const e4 = L("E4 Науки про Землю", "E4 Earth Sciences");
const g18 = L("G18 Геодезія та землеустрій", "G18 Geodesy and Land Management");
const fieldE = L("E Природничі науки, математика та статистика", "E Natural Sciences, Mathematics and Statistics");
const fieldG = L("G Інженерія, виробництво та будівництво", "G Engineering, Manufacturing and Construction");
const spaceMonitoring = L("Космічний моніторинг Землі", "Space Monitoring of the Earth");
const geodesy = L("Геодезія та землеустрій", "Geodesy and Land Management");
const gis = L("Геоінформаційні системи і технології", "Geoinformation Systems and Technologies");
const remoteResearch = L("Дистанційні аерокосмічні дослідження", "Remote Aerospace Research");

const term = L("Термін навчання", "Duration");
const termNqf = L("Термін навчання на основі НРК5", "Duration with an NQF level 5 qualification");
const credits = L("Перезарахування кредитів", "Credit recognition");
const licensed = L("Ліцензійний обсяг", "Licensed places");
const stateFunded = L("Державне замовлення", "State-funded places");
const tuition = L("Вартість навчання", "Tuition fee");
const fourth = L("Четвертий предмет НМТ на вибір (коефіцієнт)", "Fourth NMT subject of choice (coefficient)");
const accreditation = L("Акредитація", "Accreditation");
const exams = L("Вступні випробування", "Entrance examinations");
const positions = L("Посади випускників", "Graduate positions");

const programPage = (href: string) => href;

export const rulesHref = "https://khai.edu/pravila-prijomu";

export const bachelor = {
  documents: [
    {
      kind: "program",
      href: "/docs/abit/osvprog-b-e4.pdf",
      title: spaceMonitoring,
      rows: [
        { label: level, value: L("перший (бакалаврський)", "first (bachelor's)") },
        { label: specialty, value: e4 },
        { label: field, value: fieldE },
        { label: qualification, value: L("Бакалавр з наук про Землю", "Bachelor of Earth Sciences") },
      ],
    },
    {
      kind: "program",
      href: "/docs/abit/osvprog-b-g18.pdf",
      title: geodesy,
      rows: [
        { label: level, value: L("перший (бакалаврський)", "first (bachelor's)") },
        { label: specialty, value: g18 },
        { label: field, value: fieldG },
        {
          label: qualification,
          value: L("Бакалавр із геодезії та землеустрою", "Bachelor of Geodesy and Land Management"),
        },
      ],
    },
    {
      kind: "entrance",
      href: "https://khai.edu/files/uploads/vstup/praila-priyomu/034_khai_dodatok_4.pdf",
      rows: [
        { label: degree, value: L("бакалавр", "bachelor's") },
        {
          label: L("На базі", "Based on"),
          value: L(
            "повної загальної середньої освіти або НРК5 (фаховий молодший бакалавр, молодший бакалавр, молодший спеціаліст)",
            "complete secondary education or an NQF level 5 qualification (professional junior bachelor, junior bachelor, junior specialist)",
          ),
        },
        {
          label: L("Вступне випробування", "Entrance examination"),
          value: L("національний мультипредметний тест (НМТ)", "National Multi-Subject Test (NMT)"),
        },
      ],
    },
  ] satisfies ProgramDocument[],
  intro: L(
    "Обовʼязкові предмети НМТ для обох спеціальностей: українська мова (0,3), математика (0,5), історія України (0,2).",
    "Compulsory NMT subjects for both specialties: Ukrainian language (0.3), mathematics (0.5), history of Ukraine (0.2).",
  ),
  columns: [
    {
      title: g18,
      facts: [
        { label: term, value: L("3 роки 10 місяців, 240 кредитів ЄКТС", "3 years 10 months, 240 ECTS credits") },
        { label: termNqf, value: L("2 роки 10 місяців", "2 years 10 months") },
        {
          label: credits,
          value: L(
            "не більше 60 кредитів ЄКТС попередньої програми НРК5",
            "up to 60 ECTS credits from the previous NQF level 5 program",
          ),
        },
        { label: licensed, value: L("денна форма – 15, заочна форма – 5", "full-time – 15, part-time – 5") },
        { label: stateFunded, value: L("денна форма – 15", "full-time – 15") },
        {
          label: tuition,
          value: L(
            "денна форма – 32 000 грн/рік; заочна форма (на основі НРК5) – 23 700 грн/рік",
            "full-time – UAH 32,000 per year; part-time (with an NQF level 5 qualification) – UAH 23,700 per year",
          ),
        },
        {
          label: fourth,
          value: L(
            "фізика (0,4), іноземна мова (0,3), хімія (0,3), географія (0,3), біологія (0,2), українська література (0,2)",
            "physics (0.4), foreign language (0.3), chemistry (0.3), geography (0.3), biology (0.2), Ukrainian literature (0.2)",
          ),
        },
        {
          label: accreditation,
          value: L(
            "сертифікат УД № 21020913, дійсний до 01.07.2029",
            "certificate UD No. 21020913, valid until 1 July 2029",
          ),
        },
      ],
      about: [
        L(
          "Програма готує фахівців, які створюють високоточну цифрову копію світу: за допомогою лазерних сканерів, супутників GNSS та дронів переносять фізичний простір у 3D-моделі й керують земельними ресурсами.",
          "The program trains specialists who build a high-precision digital copy of the world: using laser scanners, GNSS satellites and drones, they turn physical space into 3D models and manage land resources.",
        ),
        L(
          "Студенти вивчають супутникову геодезію, лазерне сканування (LiDAR), цифрову фотограмметрію, інформаційне моделювання будівель і міст, ГІС-аналітику та земельне законодавство.",
          "Students learn satellite geodesy, laser scanning (LiDAR), digital photogrammetry, building and city information modelling, GIS analytics and land law.",
        ),
      ],
      programHref: programPage("https://khai.edu/osvitna-programa-geodezia-ta-zemleustrij"),
    },
    {
      title: e4,
      facts: [
        { label: term, value: L("3 роки 10 місяців, 240 кредитів ЄКТС", "3 years 10 months, 240 ECTS credits") },
        { label: termNqf, value: L("2 роки 10 місяців", "2 years 10 months") },
        {
          label: credits,
          value: L(
            "не більше 120 кредитів ЄКТС програми молодшого бакалавра (молодшого спеціаліста) або не більше 60 кредитів програми фахової передвищої освіти",
            "up to 120 ECTS credits from a junior bachelor (junior specialist) program or up to 60 credits from a professional pre-higher education program",
          ),
        },
        { label: licensed, value: L("денна форма – 20, заочна форма – 5", "full-time – 20, part-time – 5") },
        { label: stateFunded, value: L("денна форма – 10", "full-time – 10") },
        {
          label: tuition,
          value: L(
            "денна форма – 32 000 грн/рік; заочна форма (на основі НРК5) – 23 700 грн/рік",
            "full-time – UAH 32,000 per year; part-time (with an NQF level 5 qualification) – UAH 23,700 per year",
          ),
        },
        {
          label: fourth,
          value: L(
            "фізика (0,5), хімія (0,5), географія (0,5), біологія (0,35), іноземна мова (0,3), українська література (0,2)",
            "physics (0.5), chemistry (0.5), geography (0.5), biology (0.35), foreign language (0.3), Ukrainian literature (0.2)",
          ),
        },
        {
          label: accreditation,
          value: L(
            "сертифікат УД № 21020612, дійсний до 01.07.2029",
            "certificate UD No. 21020612, valid until 1 July 2029",
          ),
        },
        {
          label: L("Особлива підтримка", "Special support"),
          value: L(
            "спеціальність належить до переліку спеціальностей з особливою підтримкою",
            "the specialty is on the list of specialties with special state support",
          ),
        },
      ],
      about: [
        L(
          "Програма навчає працювати із супутниковими даними: відстежувати кліматичні зміни, виявляти аномалії в атмосфері, прогнозувати врожайність і фіксувати рухи земної кори.",
          "The program teaches students to work with satellite data: track climate change, detect atmospheric anomalies, forecast crop yields and record movements of the Earth's crust.",
        ),
        L(
          "Студенти вивчають дистанційне зондування Землі, гіперспектральний аналіз, радарну інтерферометрію, геоінформаційні системи, штучний інтелект для аналізу знімків і хмарну обробку даних у Google Earth Engine.",
          "Students learn remote sensing, hyperspectral analysis, radar interferometry, geoinformation systems, artificial intelligence for image analysis and cloud data processing in Google Earth Engine.",
        ),
      ],
      programHref: programPage("https://khai.edu/osvitna-programa-kosmicnij-monitoring-zemli"),
    },
  ] satisfies SpecialtyColumn[],
  features: [
    L(
      "Сучасне ліцензійне програмне забезпечення та сучасне геодезичне обладнання",
      "Modern licensed software and up-to-date geodetic equipment",
    ),
    L(
      "4 навчальні аудиторії, 2 компʼютерні класи та навчальний геодезичний полігон на території університету",
      "4 classrooms, 2 computer labs and a training geodetic range on the university grounds",
    ),
    L(
      "Участь студентів у міжнародних конференціях, конкурсах і змаганнях, зокрема за підтримки міжнародних партнерів",
      "Student participation in international conferences, contests and competitions, including with the support of international partners",
    ),
    L(
      "Продовження навчання в магістратурі кафедри, а згодом в аспірантурі зі здобуттям ступеня доктора філософії",
      "Further study in the department's master's programs and then in postgraduate school towards a PhD",
    ),
  ],
  sources: [
    {
      label: L("додатки до правил прийому", "appendices to the admission rules"),
      href: "https://khai.edu/dodatki-do-pravil-prijomu",
    },
    { label: L("державне замовлення", "state-funded places"), href: "https://khai.edu/derzavne-zamovlenna" },
    { label: L("вартість навчання", "tuition fees"), href: "https://khai.edu/vartist-navcanna" },
    {
      label: L("вартість навчання на основі НРК5", "tuition fees with an NQF level 5 qualification"),
      href: "https://khai.edu/vartist-navchannya-nrk5",
    },
    {
      label: L("етапи вступної кампанії", "admission campaign stages"),
      href: "https://khai.edu/etapi-vstupnoi-kompanii",
    },
  ] satisfies Source[],
};

const masterExams = L(
  "ЄВІ (тест загальної навчальної компетентності та тест з іноземної мови) і фаховий іспит",
  "Unified Entrance Exam (general learning competence test and foreign language test) and a professional exam",
);
const masterTuition = L(
  "денна форма – 36 000 грн за перший рік, 54 000 грн за весь термін; заочна форма – 31 000 грн за перший рік, 46 500 грн за весь термін",
  "full-time – UAH 36,000 for the first year, UAH 54,000 in total; part-time – UAH 31,000 for the first year, UAH 46,500 in total",
);

export const master = {
  documents: [
    {
      kind: "program",
      href: "/docs/abit/osvprog-m-g18.pdf",
      title: gis,
      rows: [
        { label: level, value: L("другий (магістерський)", "second (master's)") },
        { label: specialty, value: g18 },
        { label: field, value: fieldG },
        {
          label: qualification,
          value: L("Магістр з геодезії та землеустрою", "Master of Geodesy and Land Management"),
        },
      ],
    },
    {
      kind: "program",
      href: "/docs/abit/osvprog-m-e4.pdf",
      title: spaceMonitoring,
      rows: [
        { label: level, value: L("другий (магістерський)", "second (master's)") },
        { label: specialty, value: e4 },
        { label: field, value: fieldE },
        { label: qualification, value: L("Магістр з наук про Землю", "Master of Earth Sciences") },
      ],
    },
    {
      kind: "entrance",
      href: "https://khai.edu/files/uploads/vstup/programi-vstupnikh/magistri/pvv_stupen-magistr_g18_407-s.pdf",
      rows: [
        { label: degree, value: L("магістр", "master's") },
        { label: specialty, value: g18 },
        { label: program, value: gis },
      ],
    },
    {
      kind: "entrance",
      href: "https://khai.edu/files/uploads/vstup/programi-vstupnikh/magistri/pvv_stupen-magistr_e4_407-s.pdf",
      rows: [
        { label: degree, value: L("магістр", "master's") },
        { label: specialty, value: e4 },
        { label: program, value: spaceMonitoring },
      ],
    },
  ] satisfies ProgramDocument[],
  columns: [
    {
      title: g18,
      subtitle: gis,
      facts: [
        { label: term, value: L("1 рік 4 місяці, 90 кредитів ЄКТС", "1 year 4 months, 90 ECTS credits") },
        { label: exams, value: masterExams },
        { label: licensed, value: L("денна форма – 10, заочна форма – 5", "full-time – 10, part-time – 5") },
        { label: stateFunded, value: L("4 місця", "4 places") },
        { label: tuition, value: masterTuition },
        {
          label: positions,
          value: L(
            "геодезист, інженер-землевпорядник, адміністратор баз геоданих, фахівець з просторового планування територій, аерофотозйомки й дистанційного зондування Землі",
            "surveyor, land management engineer, geodatabase administrator, specialist in spatial planning, aerial photography and remote sensing",
          ),
        },
      ],
      about: [
        L(
          "Магістри опановують обробку великих обсягів геоданих, комплексний ГІС-аналіз із залученням математичних методів і моделей, планування та управління ГІС-проєктами.",
          "Master's students learn to process large volumes of geodata, perform comprehensive GIS analysis using mathematical methods and models, and plan and manage GIS projects.",
        ),
      ],
      programHref: programPage("https://khai.edu/osvitnya-programa-geoinformatsiyni-sistemi-i-tekhnologiyi"),
    },
    {
      title: e4,
      subtitle: spaceMonitoring,
      facts: [
        { label: term, value: L("1 рік 4 місяці, 90 кредитів ЄКТС", "1 year 4 months, 90 ECTS credits") },
        { label: exams, value: masterExams },
        { label: licensed, value: L("денна форма – 10, заочна форма – 5", "full-time – 10, part-time – 5") },
        { label: stateFunded, value: L("5 місць", "5 places") },
        { label: tuition, value: masterTuition },
        {
          label: positions,
          value: L(
            "фахівець з геосистемного моніторингу навколишнього середовища, дистанційного зондування Землі та аерокосмічного моніторингу, управління природокористуванням, фотограмметрист, ГІС-спеціаліст",
            "specialist in geosystem environmental monitoring, remote sensing and aerospace monitoring, or natural resource management; photogrammetrist; GIS specialist",
          ),
        },
      ],
      about: [
        L(
          "Магістри опановують комплексну тематичну обробку аеро- і космічних знімків та даних інтерферометричної зйомки з безпілотних літальних апаратів і супутників, а також створення геомоделей.",
          "Master's students learn comprehensive thematic processing of aerial and satellite images and interferometric survey data from drones and satellites, as well as geomodelling.",
        ),
      ],
      programHref: programPage("https://khai.edu/osvitnya-programa-kosmichniy-monitoring-zemli2"),
    },
  ] satisfies SpecialtyColumn[],
  sources: [
    {
      label: L("додатки до правил прийому", "appendices to the admission rules"),
      href: "https://khai.edu/dodatki-do-pravil-prijomu",
    },
    { label: L("державне замовлення", "state-funded places"), href: "https://khai.edu/derzavne-zamovlenna-magistr" },
    { label: L("вартість навчання", "tuition fees"), href: "https://khai.edu/vartist-navcanna-magistr" },
    {
      label: L("етапи вступної кампанії", "admission campaign stages"),
      href: "https://khai.edu/etapi-vstupnoi-kompanii-magistr",
    },
  ] satisfies Source[],
};

export const phd = {
  documents: [
    {
      kind: "research-program",
      href: "/docs/abit/osvprog-phd-e4.pdf",
      title: remoteResearch,
      rows: [
        { label: level, value: L("третій (освітньо-науковий)", "third (educational and scientific)") },
        { label: specialty, value: e4 },
        { label: field, value: fieldE },
        {
          label: qualification,
          value: L("Доктор філософії з наук про Землю", "Doctor of Philosophy in Earth Sciences"),
        },
      ],
    },
    {
      kind: "entrance",
      href: "https://khai.edu/files/uploads/vstup/programi-vstupnikh/aspiranti/pvv_stupen_doktor_filosofiyi_e4_407-s.pdf",
      rows: [
        { label: degree, value: L("доктор філософії", "Doctor of Philosophy") },
        { label: specialty, value: e4 },
        { label: program, value: remoteResearch },
      ],
    },
  ] satisfies ProgramDocument[],
  column: {
    title: L("Навчання в аспірантурі", "Postgraduate study"),
    facts: [
      {
        label: term,
        value: L("4 роки, освітня складова – 48 кредитів ЄКТС", "4 years, educational component – 48 ECTS credits"),
      },
      {
        label: L("Хто може вступати", "Who can apply"),
        value: L("особи, які здобули ступінь магістра", "holders of a master's degree"),
      },
      {
        label: exams,
        value: L(
          "тест з іноземної мови ЄВІ, єдине вступне випробування (ЄВВ) з методології наукових досліджень, вступний іспит зі спеціальності; також враховуються наукові досягнення",
          "Unified Entrance Exam foreign language test, unified entrance test in research methodology and an entrance exam in the specialty; research achievements are also taken into account",
        ),
      },
      { label: licensed, value: L("денна форма – 5", "full-time – 5") },
      { label: stateFunded, value: L("2 місця", "2 places") },
      {
        label: positions,
        value: L(
          "наукові та науково-педагогічні працівники в наукових установах і закладах вищої освіти, дослідницьких, проєктних і конструкторських установах, наукові консультанти",
          "researchers and academic staff at research institutions and universities, research, design and engineering organizations; scientific consultants",
        ),
      },
    ],
    about: [
      L(
        "Програма охоплює основи науково-дослідної роботи в галузі дистанційних аерокосмічних досліджень, сучасні моделі, методи й технології отримання, обробки, аналізу та зберігання геоданих. Захист дисертації відбувається в межах чотирирічного терміну навчання.",
        "The program covers the fundamentals of research in remote aerospace studies and modern models, methods and technologies for acquiring, processing, analysing and storing geodata. The dissertation is defended within the four-year term of study.",
      ),
      L(
        "Аспіранти кафедри мають можливість підвищити кваліфікацію у Vancouver Island University з отриманням сертифіката міжнародного зразка.",
        "The department's PhD students can take advanced training at Vancouver Island University and receive an international certificate.",
      ),
    ],
  } satisfies SpecialtyColumn,
  links: [
    { label: L("Профіль освітньо-наукової програми", "Program profile"), href: "https://khai.edu/profil-id-77886" },
    {
      label: L("Структура програми та навчальні плани", "Program structure and curricula"),
      href: "https://khai.edu/korotkiy-opis-struktura-i-komponenti-op-77886",
    },
    {
      label: L("Перелік компонентів програми", "List of program components"),
      href: "https://khai.edu/perelik-komponentiv-op-77886",
    },
    {
      label: L("Графік освітнього процесу", "Academic calendar"),
      href: "https://khai.edu/grafik-osvitnogo-procesu-v-nacionalnomu-aerokosmicnomu-universiteti-harkivskij-aviacijnij-institut",
    },
    {
      label: L("Вступ до аспірантури та докторантури", "Admission to postgraduate and doctoral studies"),
      href: "https://khai.edu/vstup-dlya-maybutnikh-aspirantiv-ta-doktorantiv",
    },
    {
      label: L("Вартість навчання в аспірантурі", "Postgraduate tuition fees"),
      href: "https://khai.edu/vartist-navcanna-aspirant",
    },
  ] satisfies Source[],
  sources: [
    {
      label: L("додатки до правил прийому", "appendices to the admission rules"),
      href: "https://khai.edu/dodatki-do-pravil-prijomu",
    },
    { label: L("державне замовлення", "state-funded places"), href: "https://khai.edu/derzhavne-zamovlennya-asp" },
    {
      label: L("етапи вступної кампанії", "admission campaign stages"),
      href: "https://khai.edu/etapi-vstupnoyi-kampaniyi-a-ta-d",
    },
  ] satisfies Source[],
};

export type LifeStory = {
  title: Localized;
  body: Localized;
  link?: { label: Localized; href: string; internal?: boolean };
  photos: string[];
};

export const studentLife: LifeStory[] = [
  {
    title: L("День ГІС", "GIS Day"),
    body: L(
      "Разом зі світовою ГІС-спільнотою кафедра щороку в листопаді відзначає День ГІС. Це одна з найяскравіших і найочікуваніших подій навчального року: студенти й викладачі виступають з доповідями про свої досягнення та наукову роботу, змагаються за найкращий відеокліп про навчання в ХАІ і, звісно, за найоригінальніший торт!",
      "Together with the global GIS community, the department celebrates GIS Day every November. It is one of the brightest and most anticipated events of the academic year: students and lecturers present their achievements and research, compete for the best video about studying at KhAI and, of course, for the most original cake!",
    ),
    link: { label: L("Фото в галереї", "Photos in the gallery"), href: "/gallery", internal: true },
    photos: ["/images/abit/students/1.jpg", "/images/abit/students/2.jpg", "/images/abit/students/3.jpg"],
  },
  {
    title: L("1001 ніч", "1001 Nights"),
    body: L(
      "Студенти третього курсу відзначають 1001 ніч із моменту вступу до університету. Свято зазвичай припадає на 21–22 травня, а традиційне місце його проведення – база відпочинку ХАІ «Пролісок» у Старому Салтові на березі Сіверського Дінця. Головні атрибути свята – жартівливий диплом і прапор.",
      "Third-year students celebrate 1001 nights since entering the university. The celebration usually falls on 21–22 May at the KhAI recreation centre Prolisok in Staryi Saltiv on the bank of the Siverskyi Donets. Its main attributes are a humorous diploma and a flag.",
    ),
    photos: ["/images/abit/students/4.jpg", "/images/abit/students/5.jpg", "/images/abit/students/6.jpg"],
  },
  {
    title: L("День ХАІ", "KhAI Day"),
    body: L(
      "День Харківського авіаційного інституту традиційно вважається головним святом університету. Його відзначають в останню суботу травня: в університеті збираються випускники всіх років, а на території кампусу влаштовують концерт, святковий салют і танці.",
      "Kharkiv Aviation Institute Day is traditionally the university's main celebration. It falls on the last Saturday of May, when graduates of all years gather on campus for a concert, fireworks and dancing.",
    ),
    photos: ["/images/abit/students/9.jpg", "/images/abit/students/8.jpg", "/images/abit/students/7.jpg"],
  },
  {
    title: L("Профспілка здобувачів освіти ХАІ", "KhAI Student Union"),
    body: L(
      "Первинна профспілкова організація здобувачів освіти ХАІ – добровільна неприбуткова громадська організація студентів університету. Її місія – представництво, реалізація та захист навчальних, соціально-економічних і правових інтересів кожного студента. Профспілка представлена у вченій раді та стипендіальних комісіях, сприяє поселенню в 9 гуртожитків студмістечка, надає матеріальну допомогу та юридичні консультації, організовує оздоровлення, День ХАІ, Посвячення в студенти та інші традиційні події.",
      "The KhAI student trade union is a voluntary non-profit organization. Its mission is to represent, advance and protect the academic, socio-economic and legal interests of every student. The union sits on the Academic Council and scholarship committees, helps with housing in the 9 campus dormitories, provides financial aid and legal advice, and organizes health retreats, KhAI Day, Student Initiation and other traditional events.",
    ),
    link: { label: L("Сайт профспілки", "Union website"), href: "https://profkomstud.khai.edu/info" },
    photos: [],
  },
];

export const careers = {
  fields: [
    L("аналітика даних", "data analytics"),
    L("обробка даних аерокосмічного моніторингу", "aerospace monitoring data processing"),
    L("аналіз даних LiDAR і 3D-сканування", "LiDAR and 3D scanning data analysis"),
    L("оперування та управління геоінформаційними системами", "operating and managing geoinformation systems"),
    L("програмування та тестування проєктів Big Data", "programming and testing Big Data projects"),
    L("геодезія та землеустрій", "geodesy and land management"),
    L("картографія", "cartography"),
    L("екологічний моніторинг", "environmental monitoring"),
    L("геомаркетинг", "geomarketing"),
  ],
  positions: [
    {
      title: geodesy,
      body: L(
        "Первинні посади бакалавра: технік-геодезист, картограф, фотограмметрист, землевпорядник, геокодер, геоінформатик, ГІС-спеціаліст, програміст геоінформаційних систем.",
        "Entry-level positions for bachelors: geodetic technician, cartographer, photogrammetrist, land manager, geocoder, geoinformatics specialist, GIS specialist, GIS programmer.",
      ),
    },
    {
      title: spaceMonitoring,
      body: L(
        "Первинні посади бакалавра: технік з дистанційного зондування Землі та аерокосмічного моніторингу, фотограмметрист, ГІС-спеціаліст.",
        "Entry-level positions for bachelors: remote sensing and aerospace monitoring technician, photogrammetrist, GIS specialist.",
      ),
    },
  ],
  sources: [
    { label: L("кафедра 407", "Department 407"), href: "https://khai.edu/kafedra-407" },
    {
      label: L("профіль програми «Геодезія та землеустрій»", "Geodesy and Land Management program profile"),
      href: "https://khai.edu/profil-id-77889",
    },
    {
      label: L("профіль програми «Космічний моніторинг Землі»", "Space Monitoring of the Earth program profile"),
      href: "https://khai.edu/profil-id-77882",
    },
  ] satisfies Source[],
};

/*
 * Frequently asked questions, built from the facts above so the answers always
 * match the admissions tables. Shown on /admissions and published as FAQPage
 * structured data for search and answer engines.
 */
export type Faq = { question: Localized; answer: Localized };

const asSentence = (text: string) => {
  const capped = `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
  return /[.!?]$/.test(capped) ? capped : `${capped}.`;
};
const sentence = (value: Localized): Localized => ({ uk: asSentence(value.uk), en: asSentence(value.en) });

const levels = [
  { columns: bachelor.columns, uk: "бакалавраті", en: "bachelor's program" },
  { columns: master.columns, uk: "магістратурі", en: "master's program" },
];

const questions = [
  {
    label: term,
    uk: "Скільки триває навчання на {level} за спеціальністю {title}?",
    en: "How long is the {level} in {title}?",
  },
  {
    label: stateFunded,
    uk: "Скільки бюджетних місць на {level} за спеціальністю {title}?",
    en: "How many state-funded places does the {level} in {title} have?",
  },
  {
    label: tuition,
    uk: "Скільки коштує навчання на {level} за спеціальністю {title}?",
    en: "What is the tuition fee for the {level} in {title}?",
  },
  {
    label: exams,
    uk: "Які вступні випробування на {level} за спеціальністю {title}?",
    en: "What are the entrance examinations for the {level} in {title}?",
  },
];

export const faqs: Faq[] = [
  {
    question: L(
      "Які спеціальності можна здобути на кафедрі 407 ХАІ?",
      "Which specialties can I study at KhAI Department 407?",
    ),
    answer: L(
      `${g18.uk} та ${e4.uk} (освітня програма «${spaceMonitoring.uk}») на бакалавраті й магістратурі, а також аспірантура за спеціальністю ${e4.uk} (програма «${remoteResearch.uk}»).`,
      `${g18.en} and ${e4.en} (the ${spaceMonitoring.en} program) at bachelor's and master's level, and a PhD in ${e4.en} (the ${remoteResearch.en} program).`,
    ),
  },
  ...levels.flatMap(({ columns, uk, en }) =>
    columns.flatMap((column) =>
      questions.flatMap((q) => {
        const fact = column.facts.find((f) => f.label === q.label);
        if (!fact) return [];
        return [
          {
            question: {
              uk: q.uk.replace("{level}", uk).replace("{title}", column.title.uk),
              en: q.en.replace("{level}", en).replace("{title}", column.title.en),
            },
            answer: sentence(fact.value),
          },
        ];
      }),
    ),
  ),
];
