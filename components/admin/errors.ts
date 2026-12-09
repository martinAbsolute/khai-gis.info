import { ConvexError } from "convex/values";

/* Ukrainian messages for the error codes the backend and Convex Auth return. */

type AuthUserError =
  | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
  | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
  | { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" }
  | { error: "PASSWORD_TOO_COMMON" }
  | { error: "INVALID_CREDENTIALS" }
  | { error: "RATE_LIMITED"; retryAfterMs: number }
  | { error: "USER_NOT_FOUND" }
  | { error: "USERNAME_TOO_SHORT"; minimumLength: number }
  | { error: "USERNAME_TOO_LONG"; maximumLength: number }
  | { error: "USERNAME_HAS_SURROUNDING_WHITESPACE" }
  | { error: "USERNAME_HAS_INVALID_CHARACTERS" }
  | { error: "USERNAME_TAKEN" }
  | { error: "NOT_LOGGED_IN" }
  | { error: "OTHER_ERROR"; cause?: unknown };

export function authErrorMessage(e: AuthUserError): string {
  switch (e.error) {
    case "PASSWORD_TOO_SHORT":
      return `Пароль занадто короткий: щонайменше ${e.minimumLength} символів.`;
    case "PASSWORD_TOO_LONG":
      return `Пароль занадто довгий: не більше ${e.maximumLength} символів.`;
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Пароль не може починатися чи закінчуватися пробілом.";
    case "PASSWORD_TOO_COMMON":
      return "Цей пароль надто поширений. Оберіть інший.";
    case "INVALID_CREDENTIALS":
    case "USER_NOT_FOUND":
      return "Неправильне імʼя користувача або пароль.";
    case "RATE_LIMITED":
      return `Забагато спроб. Спробуйте ще раз за ${Math.max(1, Math.ceil(e.retryAfterMs / 60000))} хв.`;
    case "USERNAME_TOO_SHORT":
      return "Імʼя користувача не може бути порожнім.";
    case "USERNAME_TOO_LONG":
      return `Імʼя користувача задовге: не більше ${e.maximumLength} символів.`;
    case "USERNAME_HAS_SURROUNDING_WHITESPACE":
      return "Імʼя користувача не може починатися чи закінчуватися пробілом.";
    case "USERNAME_HAS_INVALID_CHARACTERS":
      return "Імʼя користувача містить недопустимі символи.";
    case "USERNAME_TAKEN":
      return "Таке імʼя користувача вже зайняте.";
    case "NOT_LOGGED_IN":
      return "Сесія завершилася. Увійдіть знову.";
    case "OTHER_ERROR":
      return "Не вдалося звʼязатися з сервером. Перевірте зʼєднання і спробуйте ще раз.";
    default:
      e satisfies never;
      return "Щось пішло не так.";
  }
}

export const signInErrorMessage = authErrorMessage;

const appMessages: Record<string, string> = {
  UNAUTHENTICATED: "Сесія завершилася. Увійдіть знову.",
  FORBIDDEN: "Ця дія доступна лише адміністраторам.",
  NOT_FOUND: "Запис не знайдено: можливо, його вже видалили.",
  NOT_SELF: "Цю дію не можна виконати над власним обліковим записом.",
  ADMIN_TARGET: "Адміністраторів змінюють лише з консолі Convex.",
  TITLE_REQUIRED: "Заповніть назву українською.",
  BAD_DATE: "Вкажіть дату.",
  BAD_SLUG: "Адреса може містити лише латинські літери, цифри та дефіси.",
  SLUG_TAKEN: "Така адреса вже зайнята.",
  TOO_MANY_ATTACHMENTS: "Забагато вкладень.",
  TOO_MANY_ITEMS: "В альбомі забагато фотографій.",
};

/** A message for anything a mutation throws. */
export function errorMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    const data = error.data as { code?: string; error?: string } & Record<string, unknown>;
    if ((data.code === "USERNAME" || data.code === "PASSWORD") && typeof data.error === "string") {
      return authErrorMessage(data as unknown as AuthUserError);
    }
    if (data.code && appMessages[data.code]) return appMessages[data.code];
  }
  return "Не вдалося зберегти. Перевірте зʼєднання і спробуйте ще раз.";
}
