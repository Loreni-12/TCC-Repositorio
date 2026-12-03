import type { PerfilUsuario, UsuarioAuth } from "../../types/usuario";

/** Situação da conta para liberar áreas que exigem login (como a pré-triagem). */
export type AcessoConta = "carregando" | "sem-login" | "sem-perfil" | "liberado";

/**
 * Decide se a pessoa pode usar uma área que exige conta.
 * Só libera com login **e** perfil (users/{uid}) completo, ou seja, depois do consentimento LGPD.
 */
export function acessoConta(conta: {
  usuario: UsuarioAuth | null;
  perfil: PerfilUsuario | null;
  carregando: boolean;
}): AcessoConta {
  if (conta.usuario && conta.perfil) return "liberado";
  if (conta.carregando) return "carregando";
  if (!conta.usuario) return "sem-login";
  return "sem-perfil";
}
