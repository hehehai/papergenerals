import z from "zod";
import {
  ALL_MIME_TYPES,
  IMAGE_MIME_TYPES,
  MAX_SIZE_ADMIN,
  MAX_SIZE_USER,
} from "../constants/file";

export const userUploadSchema = z.object({
  file: z
    .file()
    .max(MAX_SIZE_USER, "文件不能超过 5MB")
    .mime(IMAGE_MIME_TYPES, "只能上传图片"),
});

export const adminUploadSchema = z.object({
  file: z
    .file()
    .max(MAX_SIZE_ADMIN, "文件不能超过 20MB")
    .mime(ALL_MIME_TYPES, "只能上传图片或视频"),
});

export type AdminUploadSchema = z.infer<typeof adminUploadSchema>;
