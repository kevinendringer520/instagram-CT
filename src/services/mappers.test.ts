import { describe, expect, it } from "vitest";
import { toUser } from "./mappers";

describe("mappers", () => {
  it("converte o usuário da API", () => {
    expect(toUser({ id: "1", username: "Ana", posts: [], fotoDePerfilUrl: null })).toEqual({
      id: "1",
      name: "Ana",
      posts: [],
      avatarUrl: null,
    });
  });
});
