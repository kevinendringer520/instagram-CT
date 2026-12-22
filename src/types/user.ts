import type { z } from "zod";
import type { profileSchema } from "@/schemas/profile";

export type UserDTO = z.infer<typeof profileSchema>;

/** Formato usado pela interface. */
export type User = {
  id: string;
  name: string;
  posts: UserDTO["posts"];
  avatarUrl: string | null;
};
