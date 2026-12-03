import { CircleUser, ClipboardList, Lock, MessageCircleHeart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormularioTriagemCampos } from "../components/triagem/FormularioTriagemCampos";
import { ResultadoTriagemCartao } from "../components/triagem/ResultadoTriagemCartao";
import { TriagemBloqueada } from "../components/triagem/TriagemBloqueada";
import { TituloPagina } from "../components/TituloPagina";
import { Aviso } from "../components/ui/Aviso";
import { Conteiner } from "../components/ui/Conteiner";
import { LinkExterno } from "../components/ui/LinkExterno";
import { CRITERIOS } from "../config/criterios";
import { FONTES } from "../config/fontes";
import { ROTAS } from "../config/rotas";
import { acessoConta } from "../features/auth/acesso";
import { useConta } from "../features/auth/contexto";
import { formatarDataBr, lerDataIso } from "../features/triagem/datas";
import {
  FORMULARIO_VAZIO,
  validarFormulario,
  type ErrosFormulario,
  type FormularioTriagem,
} from "../features/triagem/validarFormulario";
import { verificarAptidao } from "../features/triagem/verificarAptidao";
import type { ResultadoTriagem } from "../types/triagem";

const fonte = FONTES.faqMinisterioSaude;
const portaria = FONTES.portaria158;
const criteriosEmRevisao = Object.values(CRITERIOS).some((c) => !c.revisadoPelaEquipe);

const COMO_FUNCIONA = [
  { icone: CircleUser, texto: "Entre ou crie sua conta gratuita no Doe + Vida." },
  { icone: ClipboardList, texto: "Responda às perguntas. Algumas só aparecem quando fazem sentido para você." },
  { icone: MessageCircleHeart, texto: "Veja o resultado, o motivo de cada impedimento e quando pode tentar de novo." },
  { icone: Lock, texto: "Suas respostas ficam só no seu navegador e não são salvas." },
];

function dataBr(iso: string): string {
  const data = lerDataIso(iso);
  return data ? formatarDataBr(data) : iso;
}

export function TriagemPage() {
  const conta = useConta();
  const { usuario, abrirModal } = conta;
  const acesso = acessoConta(conta);
  const jaConvidou = useRef(false);

  // Quem chega sem conta vê o pop-up de cadastro uma única vez. Se fechar, o cartão no lugar do
  // questionário oferece os botões de novo. Quem já chegou logado não é convidado ao sair da conta.
  useEffect(() => {
    if (acesso === "carregando" || jaConvidou.current) return;
    jaConvidou.current = true;
    if (acesso === "sem-login") abrirModal("cadastrar");
    else if (acesso === "sem-perfil") abrirModal();
  }, [acesso, abrirModal]);

  return (
    <div className="bg-rosa-claro">
      <Conteiner className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:py-14">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <TituloPagina subtitulo="Responda algumas perguntas e descubra se você provavelmente pode doar sangue antes de ir ao hemocentro.">
            {ROTAS.triagem.titulo}
          </TituloPagina>

          <Aviso>
            <strong>Esta pré-triagem não é oficial</strong> e não substitui a triagem feita por profissionais no hemocentro.
          </Aviso>

          <ol className="space-y-4">
            {COMO_FUNCIONA.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex gap-3 text-sm">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-branco text-vermelho">
                  <Icone aria-hidden className="size-4" />
                </span>
                <span className="pt-2">{texto}</span>
              </li>
            ))}
          </ol>

          <p className="text-xs text-cinza">
            Critérios baseados em: <LinkExterno href={fonte.url}>{`${fonte.orgao}, ${fonte.titulo}`}</LinkExterno>{" "}
            (atualizada em {dataBr(fonte.atualizadaEm)}, consultada em {dataBr(fonte.acessoEm)}) e{" "}
            <LinkExterno href={portaria.url}>Portaria GM/MS nº 158/2016</LinkExterno> (consolidada na Portaria de Consolidação nº
            5/2017, consultada em {dataBr(portaria.acessoEm)}).
            {criteriosEmRevisao && " Critérios em revisão pela equipe."}
          </p>
        </aside>

        <div>
          {acesso === "liberado" ? (
            // A key descarta as respostas se outra conta entrar no mesmo navegador.
            <AreaTriagem key={usuario?.uid} />
          ) : (
            <TriagemBloqueada acesso={acesso} aoAbrirConta={abrirModal} />
          )}
        </div>
      </Conteiner>
    </div>
  );
}

/** Questionário e resultado. Só é montado com login, e as respostas somem ao sair da conta. */
function AreaTriagem() {
  const [valores, setValores] = useState<FormularioTriagem>(FORMULARIO_VAZIO);
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [resultado, setResultado] = useState<ResultadoTriagem | null>(null);

  function aoMudar<K extends keyof FormularioTriagem>(campo: K, valor: FormularioTriagem[K]) {
    setValores((atual) => ({ ...atual, [campo]: valor }));
    setErros((atuais) => {
      const restantes = { ...atuais };
      delete restantes[campo];
      return restantes;
    });
  }

  function aoEnviar() {
    const validacao = validarFormulario(valores);
    if (!validacao.valido) {
      setErros(validacao.erros);
      return;
    }
    setErros({});
    setResultado(verificarAptidao(validacao.respostas));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function aoRefazer() {
    setValores(FORMULARIO_VAZIO);
    setResultado(null);
  }

  return resultado ? (
    <ResultadoTriagemCartao resultado={resultado} aoRefazer={aoRefazer} />
  ) : (
    <FormularioTriagemCampos valores={valores} erros={erros} aoMudar={aoMudar} aoEnviar={aoEnviar} />
  );
}
