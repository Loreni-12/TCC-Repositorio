# CLAUDE.md — Manual de trabalho do Doe + Vida

> Leia este arquivo inteiro no início de cada sessão. Depois leia `docs/PROGRESSO.md` para saber onde paramos.

## 1. Identidade

- **Nome:** Doe + Vida (ID Firebase: `doe-mais-vida`; o "+" não é permitido em IDs).
- **Natureza:** TCC de curso técnico integrado ao ensino médio (Desenvolvimento de Sistemas).
- **O que é:** portal web informativo e motivacional sobre doação de sangue, com triagem online **não oficial** e área do usuário.
- **Idioma:** português do Brasil. **Região de referência:** Blumenau, SC.
- **Páginas planejadas:** Início/Informações · Triagem · Sobre a equipe · Entrar/Cadastro · Perfil (histórico de triagens) · Agendamento (encaminha a canais oficiais do HEMOSC) · layout global (navbar + rodapé).

## 2. Stack (não trocar sem consultar a equipe)

| Camada | Escolha | Motivo |
|---|---|---|
| Build | Vite | gera site estático, compatível com Hosting gratuito |
| UI | React + TypeScript | componentização e tipagem |
| Rotas | React Router | páginas separadas em SPA |
| Estilo | Tailwind CSS v4 | responsividade rápida; tokens em CSS |
| Backend | Firebase JS SDK (Auth + Firestore) | sem servidor próprio |
| Testes | Vitest (lógica) + `@firebase/rules-unit-testing` (regras) | |
| Qualidade | ESLint + `tsc` | |

TypeScript fixado em `~6.0` porque o `typescript-eslint` ainda não suporta o 7.
**Proibido:** Next.js/SSR, Cloud Functions, Cloud Storage, App Hosting, extensões pagas (exigem plano Blaze).

## 3. Arquitetura

Fluxo de dependência obrigatório: **pages → components → features → services → Firebase**.

- Cada camada só conhece a camada abaixo. Isso isola o Firebase (trocar/mocar fica fácil), mantém a lógica testável sem UI e evita que componentes visuais acessem dados.
- **Imposto pelo ESLint:** qualquer import de `firebase/*` ou `lib/firebase` fora de `src/services/` e `src/lib/` é erro.

## 4. Estrutura de pastas

| Pasta | Finalidade |
|---|---|
| `src/app/` | roteador (`router.tsx`), `App` (ProvedorConta), `LayoutPrincipal` |
| `src/pages/` | uma página por rota; só UI e composição |
| `src/components/` | componentes visuais sem Firebase: `ui/`, `layout/`, `formulario/`, `inicio/` (seções), `conta/` (pop-up), `triagem/` |
| `src/features/` | lógica por domínio: `triagem/` (datas, validação, verificarAptidao) e `auth/` (ProvedorConta, useConta, acesso, validação, erros) |
| `src/services/` | única camada que fala com Firebase: `auth.ts` (Quadro 1), `usuarios.ts` |
| `src/lib/firebase.ts` | inicialização do Firebase + emuladores em dev |
| `src/config/` | conteúdo configurável: `rotas` (+ seções), `links`, `fontes`, `criterios`, `informacoes`, `equipe` (com fotos) |
| `src/assets/` | logo e `equipe/` (fotos das integrantes) |
| `src/types/` | tipos compartilhados (`triagem.ts`, `usuario.ts`) |
| `src/styles/` | tokens de design e CSS global |
| `tests/` | testes das Security Rules (rodam no emulador) |
| `public/` | assets servidos sem processamento (`favicon.png`) |
| `docs/` | apoio ao TCC: progresso, decisões, monografia |

Não criar pastas/arquivos vazios só para "parecer organizado".

## 5. Firebase

- **Projeto:** `doe-mais-vida` · **Plano:** Spark (gratuito) — **nunca fazer upgrade**.
- **Auth:** provedores E-mail/Senha e Google (ativos).
- **Firestore:** edição Standard, região `southamerica-east1` (São Paulo). Modelo **aprovado** (decisões C1–C5 em `docs/monografia/rastreabilidade.md`):
  ```
  users/{uid}                                  # Usuario (Tabela 1)
    nome, email, dataNascimento, telefone?     # telefone opcional
    dataCadastro, consentimentoLgpdEm
  users/{uid}/triagens/{id}                    # ResultadoTriagem (Tabela 3 sem respostas brutas)
    resultado: "apto" | "inapto_temporario" | "inapto"
    motivos: string[]          # códigos de criterios.ts, NUNCA respostas brutas
    reavaliarAPartirDe: timestamp | null
    versaoCriterios: string
    dataResposta: timestamp
  users/{uid}/agendamentos/{id}                # AgendamentoDoacao (Tabela 4, C1)
    idHemocentro, data, horario?, status: "planejado" | "realizado" | "cancelado"
    dataCriacao: timestamp     # NÃO marca horário no hemocentro; UI sempre leva ao canal oficial
  ```
  Questionário/critérios/orientações ficam em `src/config/criterios.ts` (C3), não no Firestore.
- **Security Rules (`firestore.rules`):** `users/{uid}` liberado só para o dono, com validação de campos. Subcoleções e o resto continuam negados. Publicadas em 2026-10-12; qualquer mudança só vai ao ar com confirmação (`firebase deploy --only firestore:rules`). Proibido `if true` e regras com data de expiração.
- **SDK:** o app usa `firebase/firestore/lite` (sem tempo real, bem menor) e carrega os serviços sob demanda (`ProvedorConta`). Os testes de regras usam o SDK completo.
- **Hosting:** serve `dist/`, rewrite de tudo para `/index.html` (SPA). URL: `https://doe-mais-vida.web.app`.
- **Emuladores:** `npm run emulators` (Auth 9099, Firestore 8080, Hosting 5000, UI 4000). Com `VITE_USE_EMULATORS=true` no `.env.local`, `npm run dev` usa os emuladores. Testes de regras usam o projeto `demo-doe-mais-vida` (nunca toca recursos reais).

## 6. Regras de domínio

- Triagem **não oficial**, com aviso visível de que não substitui a triagem do hemocentro.
- Critérios clínicos **somente de fontes oficiais** (MS — Portaria de Consolidação nº 5/2017; ANVISA — RDC nº 34/2014; HEMOSC), em um único arquivo versionado em `src/config/`, com fonte e data de cada critério. **Nunca inventar critérios.**
  - Em uso (`src/config/fontes.ts`): FAQ do Ministério da Saúde e **Portaria GM/MS nº 158/2016** (consolidada na PRC nº 5/2017, Anexo IV; texto em bvsms.saude.gov.br). Cada critério cita o artigo ou a tabela da Portaria em `trechoFonte`.
  - FAQ e Portaria divergentes: usar o prazo **mais longo**. Pedido da equipe sem fonte oficial (ex.: zika, chikungunya) **não entra**: avisar e pedir a fonte.
  - Mudou critério ou parâmetro: incrementar `VERSAO_CRITERIOS` (atual: `2026-11-12.1`) e atualizar os testes de `verificarAptidao`.
- **Pré-triagem só com login** (pedido da equipe em 2026-12-03; ramo `triagem-com-login`, ainda não publicado): `acessoConta` libera o questionário só com login e perfil completo; sem conta, `/triagem` abre o pop-up de cadastro. Não escrever "sem cadastro" em textos do site.
- **Nunca salvar respostas brutas** da triagem (LGPD — dado de saúde). Salvar só resultado, códigos de motivo, datas e versão dos critérios.
- Links, telefones e endereços oficiais centralizados em `src/config/`, marcados "a verificar" até a equipe confirmar. **Nunca inventar URLs.**

## 7. Regras de desenvolvimento

1. Não remover funcionalidades sem autorização.
2. Não alterar dados de produção sem confirmação; nunca apagar dados.
3. Não tornar Security Rules permissivas; toda mudança de regra vem com teste.
4. Não colocar secrets no código.
5. Não duplicar componentes; preferir reutilizáveis.
6. Preservar responsividade e acessibilidade (HTML semântico, contraste, foco visível, labels em formulários).
7. Corrigir a causa dos bugs, não mascarar.
8. Não instalar dependências sem justificar.
9. Rodar `npm run lint`, `npm run typecheck` e testes após mudanças relevantes.
10. **Sempre atualizar o `README.md`** (seções "Estrutura do projeto", "Páginas do site" e "Histórico de alterações") quando a estrutura do site mudar: nova página/rota, pasta, componente compartilhado, serviço ou coleção. Atualizar também este CLAUDE.md se a regra/arquitetura mudar.
11. Commits pequenos e frequentes, em português, antes de grandes alterações.
12. Antes de deploy: build, testes e revisão das regras.
13. **Sempre salvar o progresso** ao fim de cada tarefa/etapa (ver §8).
14. **Nenhuma informação falsa no projeto final** (ver §11): todo placeholder deve estar marcado `A VERIFICAR`/`PLACEHOLDER` e ser resolvido antes da entrega.

## 8. Salvar progresso (obrigatório)

Ao concluir qualquer tarefa ou etapa:

1. Atualizar `docs/PROGRESSO.md`: data, o que foi feito, estado dos testes, pendências e próximo passo.
2. Atualizar `README.md` se a estrutura mudou (regra 10).
3. Rodar lint/typecheck/testes.
4. Fazer commit local em português (`git add` + `git commit`). **Push só com confirmação.**

Se a sessão for interrompida, a próxima começa lendo este arquivo e `docs/PROGRESSO.md`.

## 9. Política de alterações

- **Pequenas e seguras** (texto, estilo, componente novo, teste): executar direto.
- **Importantes** (banco, Security Rules, Auth, remoção de dados ou funcionalidades, mudança arquitetural, deploy, push): explicar impacto, listar arquivos afetados, apontar riscos e **pedir confirmação**.

## 10. Roteiro das próximas etapas

0. ~~Preparação do ambiente~~ (concluída)
1. ~~Receber a monografia e montar a rastreabilidade (§11)~~ (concluída)
2. ~~Layout global (navbar e rodapé)~~ (concluído)
3. Página de informações e tabela de compatibilidade ABO/Rh
4. ~~Triagem (lógica testada)~~ (formulário e lógica prontos; salvar no perfil depende da autenticação)
5. ~~Autenticação~~ (pop-up + perfil prontos; falta publicar as regras)
6. Perfil com histórico
7. Agendamento (links oficiais)
8. ~~Sobre a equipe~~ (seção na página única)
9. Revisão de segurança
10. Deploy

A ordem pode ser ajustada para seguir a monografia.

## 11. Monografia do TCC (fonte de requisitos)

A monografia será colocada em `docs/monografia/` e contém **diagrama de classes**, **diagrama de casos de uso** e **trechos de código ilustrativos** (que podem ser fictícios). Procedimento:

1. Ler a monografia e extrair requisitos, casos de uso e classes para `docs/monografia/rastreabilidade.md` (cada item → onde é implementado → status).
2. **Casos de uso** viram rotas/fluxos; **classes** viram tipos em `src/types/` + lógica em `src/features/` + persistência em `src/services/`, respeitando a arquitetura (§3) e a regra LGPD (§6). Se um diagrama conflitar com uma restrição obrigatória (custo zero, LGPD, critérios oficiais), **parar e perguntar** antes de implementar.
3. **Código ilustrativo da monografia deve virar código real e funcional** no projeto (com teste quando houver lógica). Registrar no arquivo de rastreabilidade qual trecho virou qual arquivo, para a equipe poder atualizar o texto da monografia com o código verdadeiro.
4. **Nada fictício permanece na versão final:** nenhum dado, link, telefone, critério, nome, depoimento ou código "de mentira". Informação ainda não confirmada fica marcada `A VERIFICAR` e entra numa lista de pendências em `docs/PROGRESSO.md`; antes da entrega, `grep` por `A VERIFICAR|PLACEHOLDER|TODO` deve retornar vazio.

## 12. Design (definido pela equipe em 2026-10-12)

Tokens ficam em `src/styles/index.css` (`@theme` do Tailwind v4): mude o visual ali, sem tocar na lógica. As referências estão em `docs/design/` (logo original, paleta, tipografia e ícones).

- **Princípio:** simples e acolhedor. **Proibido:** navbar translúcida/blur, brilhos, neon, gradientes chamativos, animações exageradas, sombras pesadas e qualquer coisa com cara de "gerado por IA".
- **Paleta:** `#E30613` vermelho (destaques, botões, títulos) · `#F7B3C1` rosa (bordas) · `#FFD6DE` rosa pastel (**fundo, ~70%**) · `#FFFFFF` branco (**navbar, rodapé, cartões, ~30%**) · `#000000` texto. Derivados: `vermelho-escuro` (só hover) e `cinza #4A4A4A` (texto secundário).
- **Contraste:** vermelho sobre rosa pastel = 3,7:1, então **só em títulos grandes**. Texto normal vermelho somente sobre branco (4,9:1).
- **Tipografia:** Poppins SemiBold (600) nos títulos, Regular (400) nos textos. Auto-hospedada via `@fontsource/poppins`, sem requisição ao Google (LGPD).
- **Ícones:** `lucide-react`, traço fino, sempre em vermelho e com `aria-hidden` quando decorativos.
- **Formas:** fluido e arredondado, nada quadrado. Botões, abas e opções em pílula (`rounded-full`), cartões `rounded-3xl`, campos `rounded-xl`. Cartões **sem borda**: branco sobre rosa, ou `rosa-claro/60` sobre branco. Nenhuma sombra.
- **Página única:** seções alternam `rosa-claro` e `branco`, emendadas pelo divisor `Onda`. No máximo um bloco vermelho de destaque por seção. Largura `max-w-7xl` (`Conteiner`), evitando colunas estreitas no meio da tela.
- **Componentes base:** `Conteiner`, `Onda`, `Cartao` (tom/espacamento), `Botao`/`LinkBotao`, `Aviso`, `LinkExterno`, `Dialogo`, `CampoTexto`, `CampoOpcoes`, `TituloPagina`, `CabecalhoSecao`, `Navbar`, `Rodape`.
- **Mobile:** mobile-first. Na navbar, o menu vira um botão hambúrguer abaixo de 1024px (`lg`). Em listas de cartões pequenos, usar 2 colunas já no celular.
- **Logo:** `src/assets/logo.png` (recortado do original), exibido a 72% do círculo da abertura para os cantos não saírem do círculo. Favicon em `public/favicon.png`.
- **Fotos da equipe:** `src/assets/equipe/*.jpg`, recortes quadrados de 320 × 320 px centrados no rosto, ligados em `src/config/equipe.ts`.

## 13. Comandos

```
npm run dev          # servidor de desenvolvimento (Vite)
npm run build        # typecheck + build em dist/
npm run preview      # serve o build localmente
npm run lint         # ESLint
npm run typecheck    # tsc -b
npm test             # testes de lógica (Vitest)
npm run test:rules   # testes das Security Rules no emulador
npm run emulators    # Auth, Firestore, Hosting + Emulator UI
firebase deploy      # SOMENTE com confirmação
```
