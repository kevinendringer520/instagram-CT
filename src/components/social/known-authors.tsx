"use client";

import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import type { User } from "@/types/user";

export type Author = Pick<User, "id" | "name" | "avatarUrl">;
const Authors = createContext<ReadonlyMap<string, Author>>(new Map());
const Remember = createContext<((author: Author) => void) | null>(null);

// Só mantém perfis públicos consultados enquanto o layout privado está montado.
export function KnownAuthorsProvider({ children }: { children: ReactNode }) {
  const [authors, remember] = useReducer((previous: Map<string, Author>, author: Author) => {
    const current = previous.get(author.id);
    if (current?.name === author.name && current.avatarUrl === author.avatarUrl) return previous;
    return new Map(previous).set(author.id, author);
  }, new Map<string, Author>());

  return (
    <Remember.Provider value={remember}>
      <Authors.Provider value={authors}>{children}</Authors.Provider>
    </Remember.Provider>
  );
}

export function RememberAuthor({ author }: { author: Author }) {
  const remember = useContext(Remember);
  useEffect(() => { remember?.(author); }, [remember, author]);
  return null;
}

export function useKnownAuthors() {
  return useContext(Authors);
}
