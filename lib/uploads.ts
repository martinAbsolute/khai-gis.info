/** What each upload slot accepts. Shared by the upload route and the admin UI. */
export const uploadKinds = {
  image: {
    contentTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"],
    maxBytes: 20 * 1024 * 1024,
    accept: "image/jpeg,image/png,image/webp,image/avif,image/gif",
  },
  file: {
    contentTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/zip",
      "text/plain",
      "image/jpeg",
      "image/png",
    ],
    maxBytes: 50 * 1024 * 1024,
    accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.jpeg,.png",
  },
} as const satisfies Record<string, { contentTypes: string[]; maxBytes: number; accept: string }>;

export type UploadKind = keyof typeof uploadKinds;

/** Blob folders, so the store stays browsable. */
export type UploadFolder = "posts" | "galleries" | "museums" | "staff" | "files";
