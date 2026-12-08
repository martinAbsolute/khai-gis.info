import type { Localized } from "@/lib/site";

export type QualityYear = {
  year: string;
  documents: Array<{ title: Localized; href: string }>;
};

const survey = (level: Localized, period: Localized): Localized => ({
  uk: `Результати опитування здобувачів вищої освіти щодо забезпечення якості освітнього процесу (${level.uk}) ${period.uk}`,
  en: `Results of the student survey on the quality of the educational process (${level.en}) ${period.en}`,
});

const integrity = (who: Localized, year: string): Localized => ({
  uk: `Результати перевірки академічної доброчесності ${who.uk} під час виконання дипломних проєктів за ${year} навчальний рік`,
  en: `Academic integrity check results for ${who.en} graduation projects, ${year} academic year`,
});

const bachelors: Localized = { uk: "бакалаврів", en: "bachelor's" };
const masters: Localized = { uk: "магістрів", en: "master's" };

const fall2023: Localized = { uk: "з 05.12.2023 по 15.12.2023", en: "5–15 December 2023" };
const year2425: Localized = { uk: "за 2024–2025 навчальний рік", en: "2024–2025 academic year" };

export const qualityYears: QualityYear[] = [
  {
    year: "2024–2025",
    documents: [
      { title: survey({ uk: "Бакалавр", en: "Bachelor's" }, year2425), href: "/docs/stud/2024-2025-Bachelors-Surveys.pdf" },
      { title: survey({ uk: "Магістр", en: "Master's" }, year2425), href: "/docs/stud/2024-2025-Masters-Surveys.pdf" },
      { title: survey({ uk: "Аспірант", en: "PhD" }, year2425), href: "/docs/stud/2024-2025-PhDstud-Surveys.pdf" },
    ],
  },
  {
    year: "2023–2024",
    documents: [
      // These three files exist on the old production server but are not in the old repository.
      { title: survey({ uk: "Бакалавр", en: "Bachelor's" }, fall2023), href: "/docs/stud/2022-2023-Bachelors-Surveys.pdf" },
      { title: survey({ uk: "Магістр ОПП", en: "Master's" }, fall2023), href: "/docs/stud/2022-2023-Masters-Surveys.pdf" },
      { title: survey({ uk: "Доктор філософії (PhD)", en: "PhD" }, fall2023), href: "/docs/stud/2022-2023-PhDstud-Surveys.pdf" },
    ],
  },
  {
    year: "2022–2023",
    documents: [
      {
        title: {
          uk: "Результати опитування здобувачів вищої освіти у період з 12.06.2023 по 30.06.2023",
          en: "Student survey results, 12–30 June 2023",
        },
        href: "/docs/stud/2023_stud_ankety.pdf",
      },
      { title: integrity(bachelors, "2022–2023"), href: "/docs/stud/2022-2023-Bachelor-Report-Unicheck.pdf" },
    ],
  },
  {
    year: "2021–2022",
    documents: [
      { title: integrity(bachelors, "2021–2022"), href: "/docs/stud/2021-2022-Bachelor-Report-Unicheck.pdf" },
      { title: integrity(masters, "2021–2022"), href: "/docs/stud/2021-2022-Masters-Report-Unicheck.pdf" },
    ],
  },
  {
    year: "2020–2021",
    documents: [
      { title: integrity(bachelors, "2020–2021"), href: "/docs/stud/2020-2021-Bachelor-Report-Unicheck.pdf" },
      { title: integrity(masters, "2020–2021"), href: "/docs/stud/2020-2021-Masters-Report-Unicheck.pdf" },
    ],
  },
];
