import { describe, expect, it } from "vitest";
import type { PerfilUsuario, UsuarioAuth } from "../../types/usuario";
import { acessoConta } from "./acesso";

const usuario: UsuarioAuth = { uid: "abc", email: "pessoa@exemplo.com", nome: "Pessoa Teste" };
const perfil: PerfilUsuario = {
  nome: "Pessoa Teste",
  email: "pessoa@exemplo.com",
  dataNascimento: "2000-01-01",
  telefone: null,
  dataCadastro: null,
  consentimentoLgpdEm: null,
};

describe("acessoConta", () => {
  it("espera enquanto o Firebase não respondeu", () => {
    expect(acessoConta({ usuario: null, perfil: null, carregando: true })).toBe("carregando");
  });

  it("bloqueia quem não entrou", () => {
    expect(acessoConta({ usuario: null, perfil: null, carregando: false })).toBe("sem-login");
  });

  it("espera o perfil de quem acabou de entrar", () => {
    expect(acessoConta({ usuario, perfil: null, carregando: true })).toBe("carregando");
  });

  it("pede para completar o cadastro quando falta o perfil (ex.: entrou com Google)", () => {
    expect(acessoConta({ usuario, perfil: null, carregando: false })).toBe("sem-perfil");
  });

  it("libera quem tem login e perfil", () => {
    expect(acessoConta({ usuario, perfil, carregando: false })).toBe("liberado");
  });

  it("não volta a bloquear quem já está liberado durante uma nova carga", () => {
    expect(acessoConta({ usuario, perfil, carregando: true })).toBe("liberado");
  });
});
