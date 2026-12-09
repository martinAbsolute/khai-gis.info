import type { AlbumKind } from "@/convex/model";
import type { UploadFolder } from "@/lib/uploads";

export type AlbumLabels = {
  list: string;
  listDescription: string;
  newTitle: string;
  untitled: string;
  item: string;
  items: string;
  itemsHint: string;
  empty: string;
  deleted: string;
  folder: UploadFolder;
  basePath: string;
  publicPath: string;
};

export const albumLabels: Record<AlbumKind, AlbumLabels> = {
  gallery: {
    list: "Галереї",
    listDescription: "Фотоальбоми з подій кафедри. Галереї можна згрупувати за категоріями.",
    newTitle: "Нова галерея",
    untitled: "Галерея без назви",
    item: "фото",
    items: "Фотографії",
    itemsHint: "Перетягніть сюди фотографії з події. Великі фото зменшуються автоматично.",
    empty: "Галерей ще немає",
    deleted: "Галерею видалено",
    folder: "galleries",
    basePath: "/admin/galleries",
    publicPath: "/gallery",
  },
  museum: {
    list: "Музей",
    listDescription: "Колекції музею кафедри: прилади й експонати з описами.",
    newTitle: "Нова колекція",
    untitled: "Колекція без назви",
    item: "експонат",
    items: "Експонати",
    itemsHint: "Додайте фото експонатів, потім підпишіть кожен: назва й опис.",
    empty: "Колекцій ще немає",
    deleted: "Колекцію видалено",
    folder: "museums",
    basePath: "/admin/museum",
    publicPath: "/museum",
  },
};

/** "12 фото", "1 експонат", "5 експонатів". */
export function countLabel(kind: AlbumKind, n: number) {
  if (kind === "gallery") return `${n} фото`;
  const mod10 = n % 10;
  const mod100 = n % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "експонат"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? "експонати"
        : "експонатів";
  return `${n} ${word}`;
}
