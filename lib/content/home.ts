import type { Localized } from "@/lib/site";

export type StaffMember = {
  name: Localized;
  degree?: Localized;
  role: Localized;
  photo: string;
};

const assocProf: Localized = { uk: "Доцент кафедри 407", en: "Associate Professor, Department 407" };
const prof: Localized = { uk: "Професор кафедри 407", en: "Professor, Department 407" };
const assistant: Localized = { uk: "Асистент кафедри 407", en: "Assistant, Department 407" };
const phdAssoc: Localized = { uk: "к.т.н., доцент", en: "PhD, Associate Professor" };
const dscProf: Localized = { uk: "д.т.н., професор", en: "DSc, Professor" };

/**
 * The team as it was hard-coded before /admin existed. Only the import
 * (scripts/import-django.mts) reads it, to seed an empty staff table; the site
 * shows the team from Convex, edited in /admin/staff.
 */
export const staff: StaffMember[] = [
  {
    name: { uk: "Гребень Олександр Сергійович", en: "Alexander Greben" },
    degree: phdAssoc,
    role: { uk: "Завідувач кафедри 407", en: "Head of Department 407" },
    photo: "/images/staff/greben.jpg",
  },
  {
    name: { uk: "Андрєєв Сергій Михайлович", en: "Serhiy Andreiev" },
    degree: phdAssoc,
    role: assocProf,
    photo: "/images/staff/andreev.jpg",
  },
  {
    name: { uk: "Бутенко Ольга Станіславівна", en: "Olha Butenko" },
    degree: dscProf,
    role: prof,
    photo: "/images/staff/butenko.jpg",
  },
  {
    name: { uk: "Горелик Станіслав Ігорович", en: "Stanislav Horelyk" },
    degree: phdAssoc,
    role: assocProf,
    photo: "/images/staff/gorelik.jpg",
  },
  {
    name: { uk: "Даншина Світлана Юріївна", en: "Svitlana Danshyna" },
    degree: { uk: "д.т.н., доцент", en: "DSc, Associate Professor" },
    role: prof,
    photo: "/images/staff/danshina.jpg",
  },
  {
    name: { uk: "Красовська Інеса Григоріївна", en: "Inessa Krasovska" },
    degree: { uk: "к.т.н., с.н.с.", en: "PhD, Senior Researcher" },
    role: assocProf,
    photo: "/images/staff/krasovskaya.jpg",
  },
  {
    name: { uk: "Нечаусов Артем Сергійович", en: "Artem Nechausov" },
    degree: phdAssoc,
    role: assocProf,
    photo: "/images/staff/nechausov.jpg",
  },
  {
    name: { uk: "Пащенко Руслан Едуардович", en: "Ruslan Pashchenko" },
    degree: dscProf,
    role: prof,
    photo: "/images/staff/pashenko.jpg",
  },
  {
    name: { uk: "Сухомлин Людмила Володимирівна", en: "Lyudmila Sukhomlin" },
    degree: { uk: "к.е.н., доцент", en: "PhD in Economics, Associate Professor" },
    role: assocProf,
    photo: "/images/staff/sukhomlin.jpg",
  },
  {
    name: { uk: "Ковальова Віра Олександрівна", en: "Vira Kovalyova" },
    degree: { uk: "к.т.н.", en: "PhD" },
    role: assocProf,
    photo: "/images/staff/kovalyova.jpg",
  },
  {
    name: { uk: "Зубкович Світлана Олександрівна", en: "Svitlana Zubkovich" },
    degree: { uk: "к.геогр.н., доцент", en: "PhD in Geography, Associate Professor" },
    role: assocProf,
    photo: "/images/staff/zubkovitch.jpg",
  },
  {
    name: { uk: "Марюшко Максим Вʼячеславович", en: "Maxim Maryushko" },
    role: assistant,
    photo: "/images/staff/maryushko.jpg",
  },
  {
    name: { uk: "Саул-Гозе Денис Костянтинович", en: "Denys Saul-Hoze" },
    role: assistant,
    photo: "/images/staff/saul-goze.png",
  },
  {
    name: { uk: "Топчий Анна Сергіївна", en: "Anna Topchyi" },
    role: assistant,
    photo: "/images/staff/topchiy.jpg",
  },
  {
    name: { uk: "Подорожко Катерина Дмитрівна", en: "Kateryna Podorozhko" },
    role: assistant,
    photo: "/images/staff/podorozhko.jpg",
  },
  {
    name: { uk: "Красовський Григорій Якович", en: "Grigory Krasovskii" },
    degree: {
      uk: "д.т.н., професор, лауреат Державної премії України",
      en: "DSc, Professor, Laureate of the State Prize of Ukraine",
    },
    role: { uk: "Засновник кафедри 407", en: "Founder of Department 407" },
    photo: "/images/staff/krasovski.jpg",
  },
];

export const partners: Array<{ name: string; href: string; logo: string; field: Localized }> = [
  {
    name: "Esri",
    href: "https://www.esri.com/",
    logo: "/images/partners/esri.png",
    field: { uk: "ГІС-платформа ArcGIS", en: "ArcGIS platform" },
  },
  {
    name: "Навігаційно-геодезичний центр",
    href: "http://ngc.com.ua/",
    logo: "/images/partners/ngc.png",
    field: { uk: "Геодезія та GNSS", en: "Geodesy and GNSS" },
  },
  {
    name: "HERE Technologies",
    href: "https://www.here.com/",
    logo: "/images/partners/here.png",
    field: { uk: "Картографічні дані", en: "Map and location data" },
  },
  {
    name: "ScanEx",
    href: "https://www.scanex.ru/",
    logo: "/images/partners/scanex.png",
    field: { uk: "Дистанційне зондування", en: "Remote sensing" },
  },
  {
    name: "Intetics",
    href: "https://intetics.com/",
    logo: "/images/partners/intetics.png",
    field: { uk: "Розробка ПЗ", en: "Software engineering" },
  },
  {
    name: "Intergraph",
    href: "https://hexagon.com/",
    logo: "/images/partners/intergraph.png",
    field: { uk: "Геопросторові рішення", en: "Geospatial solutions" },
  },
  {
    name: "Leica Geosystems",
    href: "https://leica-geosystems.com/",
    logo: "/images/partners/leica.png",
    field: { uk: "Геодезичне обладнання", en: "Surveying instruments" },
  },
  {
    name: "MapInfo",
    href: "https://www.precisely.com/product/precisely-mapinfo/mapinfo-pro",
    logo: "/images/partners/mapinfo.png",
    field: { uk: "Настільна ГІС", en: "Desktop GIS" },
  },
  {
    name: "Jelvix",
    href: "https://jelvix.com/",
    logo: "/images/partners/jelvix.png",
    field: { uk: "Розробка ПЗ", en: "Software development" },
  },
  {
    name: "EOS Data Analytics",
    href: "https://eos.com/",
    logo: "/images/partners/eos.png",
    field: { uk: "Супутникова аналітика", en: "Satellite analytics" },
  },
];

export const studyTopics: Localized[] = [
  {
    uk: "Internet-технології та мережі (HTML, CSS, KML, JavaScript, Leaflet, Google Earth Engine)",
    en: "Internet technologies and networks (HTML, CSS, KML, JavaScript, Leaflet, Google Earth Engine)",
  },
  { uk: "Інформатика і програмування (Python, JS)", en: "Computer science and programming (Python, JS)" },
  {
    uk: "Системи та засоби 3D-моделювання рельєфу місцевості (ArcGIS, Blender)",
    en: "Systems and tools for 3D terrain modelling (ArcGIS, Blender)",
  },
  { uk: "Методи цифрової обробки аерокосмічних знімків", en: "Digital processing of aerospace imagery" },
  { uk: "Системи і методи дистанційного зондування Землі", en: "Remote sensing systems and methods" },
  { uk: "Системи глобального навігаційного позиціонування", en: "Global navigation satellite systems" },
  { uk: "Системи цифрової картографії (ArcGIS, Digitals)", en: "Digital mapping systems (ArcGIS, Digitals)" },
  {
    uk: "Системи землевпорядкування та кадастру (ERDAS Imagine)",
    en: "Land management and cadastre systems (ERDAS Imagine)",
  },
  {
    uk: "Методи аналізу, фотограмметрії і дешифрування геоданих (EOS College)",
    en: "Geodata analysis, photogrammetry and interpretation (EOS College)",
  },
  { uk: "Земельне право та інвестиційний аналіз", en: "Land law and investment analysis" },
  { uk: "Загальна, вища і супутникова геодезія", en: "General, higher and satellite geodesy" },
  { uk: "Геоінформаційні та експертні системи", en: "Geoinformation and expert systems" },
  { uk: "Засоби та методи захисту інформації", en: "Information security tools and methods" },
  { uk: "Програмування та проєктування баз геоданих", en: "Geodatabase programming and design" },
  {
    uk: "Дизайн і підготовка картографічних матеріалів (Adobe Photoshop, Adobe Illustrator, ArcGIS, QGIS)",
    en: "Design and preparation of cartographic materials (Adobe Photoshop, Adobe Illustrator, ArcGIS, QGIS)",
  },
  {
    uk: "Географія, геологія, метеорологія, кліматологія, екологія",
    en: "Geography, geology, meteorology, climatology, ecology",
  },
];

export const history: Localized[] = [
  {
    uk: "Кафедру заснував видатний діяч і новатор у сфері геоінформаційних технологій, професор, доктор технічних наук, лауреат Державної премії України Григорій Якович Красовський, який ішов до цієї мети 18 років з моменту відкриття спеціальності у 2004 році.",
    en: "The department was founded by Grigory Krasovskii, an outstanding innovator in geoinformation technology, Professor, Doctor of Technical Sciences and Laureate of the State Prize of Ukraine, who worked towards this goal for 18 years after the specialty opened in 2004.",
  },
  {
    uk: "Перший набір студентів за напрямом «Геодезія, картографія та землеустрій» відбувся у 2004 році. Тоді спеціальність базувалася на кафедрі виробництва радіоелектронних систем літальних апаратів факультету № 5 «Радіотехнічних систем літальних апаратів».",
    en: "The first students of Geodesy, Cartography and Land Management were admitted in 2004. The specialty was then based at a department of Faculty No. 5, Radio Engineering Systems of Aircraft.",
  },
  {
    uk: "У 2008 році, разом з першим випуском бакалаврів, відбувся перший набір магістрів і спеціалістів за напрямом «Геоінформаційні системи і технології».",
    en: "In 2008, together with the first bachelor graduation, the first master's and specialist students in Geoinformation Systems and Technologies were admitted.",
  },
  {
    uk: "У 2013 році акредитовано нову затребувану спеціальність — «Космічний моніторинг Землі».",
    en: "In 2013, the new and in-demand specialty Space Monitoring of the Earth was accredited.",
  },
  {
    uk: "20 листопада 2016 року відбулася реструктуризація ХАІ: на базі факультету № 4 «Ракетно-космічна техніка» з’явилася нова кафедра геоінформаційних технологій і космічного моніторингу Землі.",
    en: "On 20 November 2016, KhAI was restructured, and the new Department of Geoinformation Technologies and Space Monitoring of the Earth was formed within Faculty No. 4, Rocket and Space Technology.",
  },
];
