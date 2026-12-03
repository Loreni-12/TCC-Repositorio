import { CircleUser, LoaderCircle } from "lucide-react";
import type { AcessoConta } from "../../features/auth/acesso";
import type { ModoModalConta } from "../../features/auth/contexto";
import { Botao } from "../ui/Botao";
import { Cartao } from "../ui/Cartao";

interface Props {
  acesso: Exclude<AcessoConta, "liberado">;
  aoAbrirConta: (modo?: ModoModalConta) => void;
}

/** Ocupa o lugar do questionário enquanto a pessoa não entrou (ou não completou o cadastro). */
export function TriagemBloqueada({ acesso, aoAbrirConta }: Props) {
  if (acesso === "carregando") {
    return (
      <Cartao>
        <p role="status" className="flex items-center gap-2 py-6 text-cinza">
          <LoaderCircle aria-hidden className="size-5 animate-spin text-vermelho" /> Carregando sua conta...
        </p>
      </Cartao>
    );
  }

  const semPerfil = acesso === "sem-perfil";

  return (
    <Cartao className="space-y-6 text-center sm:py-12">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-rosa-claro text-vermelho">
        <CircleUser aria-hidden className="size-7" />
      </span>
      <div className="space-y-2">
        <h2 className="text-2xl">
          {semPerfil ? (
            "Complete seu cadastro para continuar"
          ) : (
            <>
              Entre para fazer a <span className="whitespace-nowrap">pré-triagem</span>
            </>
          )}
        </h2>
        <p className="mx-auto max-w-xl text-cinza">
          {semPerfil
            ? "Você já entrou, mas ainda falta confirmar seus dados e o consentimento de uso (LGPD)."
            : "A pré-triagem é gratuita e fica disponível para quem tem conta no Doe + Vida. Crie a sua ou entre com e-mail ou Google."}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {semPerfil ? (
          <Botao onClick={() => aoAbrirConta()}>Completar cadastro</Botao>
        ) : (
          <>
            <Botao onClick={() => aoAbrirConta("cadastrar")}>Criar conta</Botao>
            <Botao variante="secundario" onClick={() => aoAbrirConta("entrar")}>
              Já tenho conta
            </Botao>
          </>
        )}
      </div>
      <p className="text-sm text-cinza">Mesmo com login, suas respostas ficam só no seu navegador e nunca são salvas.</p>
    </Cartao>
  );
}
