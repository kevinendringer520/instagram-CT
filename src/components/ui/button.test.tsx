import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, ButtonLink } from "./button";

describe("Button", () => {
  it("mantém laranja com texto branco no botão primário", () => {
    render(<Button>Publicar</Button>);
    expect(screen.getByRole("button", { name: "Publicar" })).toHaveClass("bg-ct-orange", "text-white");
  });

  it("mantém contraste no botão secundário e no link de ação primária", () => {
    render(<>
      <Button variant="secondary">Editar perfil</Button>
      <ButtonLink href="/feed">Criar publicação</ButtonLink>
    </>);
    expect(screen.getByRole("button", { name: "Editar perfil" })).toHaveClass("text-ct-black", "border-slate-400");
    expect(screen.getByRole("link", { name: "Criar publicação" })).toHaveClass("bg-ct-orange", "text-white");
  });
});
