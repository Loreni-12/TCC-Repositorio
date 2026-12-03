# Progresso do projeto

> Atualize ao fim de cada tarefa/etapa (ver CLAUDE.md §8). Entradas mais recentes no topo.

## Pendências abertas

- [x] Decisões C1–C5 tomadas (ver `docs/monografia/rastreabilidade.md` §4).
- [ ] Salvar o PDF da monografia em `docs/monografia/` (recebido só pelo chat).
- [ ] Equipe ajustar o texto da monografia (`rastreabilidade.md` §5).
- [x] Identidade visual definida (CLAUDE.md §12).
- [ ] **Equipe revisar os critérios** em `src/config/criterios.ts` (comparar `trechoFonte` com a fonte; marcar `revisadoPelaEquipe: true`). Ponto de dúvida: primeira doação "até 60 anos" ou "antes dos 60".
- [ ] Equipe conferir manualmente a página de requisitos do HEMOSC e dizer se algum critério deve entrar.
- [ ] Testar num celular de verdade (o teste automatizado já emula 390 px e mostrou que nada estoura a largura).
- [x] Regras do Firestore publicadas e site no ar em https://doe-mais-vida.web.app (2026-10-12).
- [ ] Decidir se `/perfil` continua como página ou vira parte do pop-up.
- [x] GitHub: código em https://github.com/Loreni-12/TCC-Repositorio (ramo `main`).
- [x] Alterações de novembro (logo, 14 perguntas novas, fotos da equipe) publicadas no site e no GitHub em 2026-11-12.
- [ ] Zika e chikungunya: sem fonte oficial encontrada; equipe indicar a fonte se quiser incluir.
- [ ] Máscaras de entrada (telefone) e toast de feedback: citados na lista do professor e ainda não implementados.
- [ ] Projeto antigo `doemaisvidadb` não é mais usado — decidir se mantém ou exclui (pelo console; nada foi alterado nele).
- [x] Pré-triagem com login publicada no site e no GitHub em 2026-12-03.
- [ ] Refazer o PDF de documentação (as linhas citadas da `TriagemPage` mudaram).

## 2026-12-03 — Login por aba (publicado)

**Feito** (testado no ramo `login-por-aba`, aprovado e publicado; regras do Firestore inalteradas)
- `lib/firebase.ts` passou de `getAuth` (login compartilhado entre abas e guardado após fechar o navegador) para `initializeAuth` com `browserSessionPersistence` + `browserPopupRedirectResolver`. `services/auth.ts` (Quadro 1) não mudou.
- Efeito: o login vale só na aba onde a pessoa entrou, continua ao recarregar e some ao fechar a aba. Quem já estava logado no site vai precisar entrar de novo uma vez.

**Verificação:** lint ✔ · typecheck ✔ · test 71/71 ✔ · 6 verificações com duas abas no navegador (Edge + emuladores) + teste da pré-triagem sem falhas, sem erros no console. O "Continuar com Google" não foi testado automaticamente (o pop-up do Google não roda no teste).

## 2026-12-03 — Pré-triagem só com login (publicado)

**Feito** (testado no ramo `triagem-com-login`, aprovado e publicado; regras do Firestore inalteradas)
- `features/auth/acesso.ts` (`acessoConta`): libera o questionário só com login e perfil completo (6 testes).
- `components/triagem/TriagemBloqueada.tsx`: cartão no lugar do questionário com "Criar conta" e "Já tenho conta" (ou "Completar cadastro").
- `TriagemPage`: sem login, abre o pop-up de cadastro uma vez. As respostas ficam num bloco que só existe com login e são descartadas ao sair.
- Textos da inicial sem "sem cadastro": "Pré-triagem online e gratuita" e "É só entrar ou criar sua conta gratuita."

**Verificação:** lint ✔ · typecheck ✔ · build ✔ · test 71/71 ✔ · 18 verificações no navegador (Edge + emuladores, computador e 390 px), sem erros no console.

## 2026-11-12 — Logo, novas perguntas da pré-triagem e fotos da equipe (publicado)

**Feito** (feito no ramo `alteracoes-novembro`, aprovado pela equipe e publicado)
- Logo da abertura reduzido para 72% do círculo; medido: o canto mais distante fica a 211 px do centro, com raio de 224 px.
- Pré-triagem reorganizada nas 4 seções pedidas pela equipe, com 14 critérios novos da Portaria GM/MS nº 158/2016 (PRC nº 5/2017, Anexo IV): documento com foto, bem-estar, hidratação (orientação), álcool 12 h, gripe com febre (2 semanas), diarreia (1 semana), infecção tratada (2 semanas), HIV/HTLV/hepatites B e C/Chagas (definitivo), sífilis (12 meses), doença crônica grave (definitivo), epilepsia, câncer (definitivo, com exceções), dengue (4 semanas) e dengue hemorrágica (6 meses).
- Sono passou a ser perguntado em horas (mínimo 6, conforme a FAQ).
- Divergências entre a lista da equipe e a lei: a lei prevaleceu (dengue 4 semanas, sífilis temporária, epilepsia temporária). Zika e chikungunya ficaram de fora por falta de fonte.

- Fotos da equipe (Ana, Eduardo, Milena, Thaís) recortadas em 320 × 320 px em `src/assets/equipe/` e exibidas na seção "Sobre a equipe" no lugar das iniciais.

**Verificação:** lint ✔ · typecheck ✔ · build ✔ · test 65/65 ✔ · conferência visual da página inicial, da pré-triagem e da equipe (computador e celular) no build local.

## 2026-10-12 — Site no ar, rodapé e PDF

**Feito**
- Deploy do Hosting e das regras do Firestore: https://doe-mais-vida.web.app. Conferido no navegador: rotas respondem 200, o Auth real responde ao login e o rodapé mostra o aviso de direitos autorais.
- Erro "sem conexão" no cadastro: a causa era `VITE_USE_EMULATORS=true` sem os emuladores rodando. O padrão agora é `false`, e a mensagem explica o problema quando acontece.
- PDF `docs/apresentacao/conceitos-frontend.pdf` (2 páginas, 12 tópicos).

## 2026-10-12 — Página única, visual fluido e conta em pop-up

**Feito**
- O site virou página única: abertura, quem pode doar, faixa da pré-triagem, agendamento e equipe. Só a pré-triagem e o perfil têm página própria. As rotas `/equipe`, `/entrar` e `/agendamento` foram removidas.
- Visual fluido: seções rosa e branco emendadas por ondas, cartões sem borda e arredondados, botões em pílula, um bloco vermelho de destaque, largura `max-w-7xl`.
- Equipe com os dados do TAP (nomes, funções, professores, escola).
- Conta em pop-up (`<dialog>` nativo): entrar, criar conta, Google, "esqueci a senha", completar cadastro após o Google e consentimento LGPD com texto explicativo. Perfil salvo em `users/{uid}`.
- Regras do Firestore para `users/{uid}` com 11 testes. **Não publicadas.**
- Desempenho: Firebase carregado sob demanda e troca para o Firestore Lite (pedaço do Firebase: 557 → 195 kB; aviso de tamanho do build resolvido).

**Verificação:** lint ✔ · typecheck ✔ · build ✔ (sem avisos) · test 47/47 ✔ · test:rules 11/11 ✔ · teste de ponta a ponta no navegador (Edge + emuladores): página em 390 px sem estourar a largura, pré-triagem completa e cadastro → "Olá, Maria", sem erros no console.

**Próximo passo:** publicar as regras (com confirmação) → salvar o resultado da pré-triagem no perfil.

## 2026-10-12 — Identidade visual, layout global e pré-triagem

**Feito**
- Paleta (rosa pastel ~70%, branco ~30%, vermelho para destaque), Poppins auto-hospedada, ícones lucide, logo recortado + favicon. Referências em `docs/design/`.
- Navbar branca e sólida, com menu hambúrguer no celular. Rodapé com aviso de site não oficial, fontes e créditos. Link "pular para o conteúdo".
- Início com apresentação e atalhos para o HEMOSC (links conferidos).
- Pré-triagem completa: 15 critérios (13 impedimentos + 2 orientações) com trecho literal da FAQ do MS, validação, resultado em 3 níveis, orientações e data para refazer. Nada é salvo.
- Dependências novas: `@fontsource/poppins` (fonte sem requisição ao Google) e `lucide-react` (ícones).

**Verificação:** lint ✔ · typecheck ✔ · build ✔ · test 37/37 ✔ · capturas em 1280px e 600px conferidas.

**Próximo passo:** autenticação (login/cadastro) → salvar o resultado no perfil.

## 2026-10-12 — Etapa 1: monografia recebida (concluída)

**Feito**
- Firestore criado pela equipe em `southamerica-east1`, em modo de produção. Auth com e-mail/senha e Google ativos.
- Autor do Git corrigido para Eduardo Loreni Kfassniak (config global).
- Monografia transcrita em `docs/monografia/modelo-monografia.md` (diagramas em Mermaid, dicionário de dados, quadros de código).
- Rastreabilidade em `docs/monografia/rastreabilidade.md`: casos de uso e classes ligados a arquivos, 5 conflitos (C1–C5) e lista de afirmações do texto que não batem com o sistema.

**Decisões:** C1 planejar + link oficial · C2 só resultado · C3 critérios em arquivo · C4 comprovante + lembrete .ics · C5 manter telefone (opcional) e dataNascimento.

**Próximo passo:** implementar o layout global e as features na ordem do roteiro.

## 2026-10-12 — Etapa 0: preparação do ambiente (concluída)

**Feito**
- Instalados: JDK Temurin 21, Claude Code CLI, Firebase CLI, plugin `firebase@firebase` (marketplace `firebase/agent-skills`: MCP + Agent Skills).
- Criado projeto Firebase `doe-mais-vida` (Spark) e app web "Doe Mais Vida Web"; vinculado em `.firebaserc`; config web em `.env.local` (não versionado).
- Git iniciado (`main`). Estrutura Vite + React + TS + Tailwind v4 + React Router; rotas com título apenas.
- `firebase.json` (Hosting SPA, Firestore, emuladores Auth/Firestore/Hosting/UI), `firestore.rules` negando tudo, índices vazios.
- Testes: 2 de lógica (rotas) + 3 de regras (negação sem login e com login).
- ESLint bloqueia import de Firebase fora de `services/` e `lib/`.
- CLAUDE.md, README.md e este arquivo.

**Verificação:** lint ✔ · typecheck ✔ · build ✔ · test 2/2 ✔ · test:rules 3/3 ✔ · emuladores sobem ✔

**Próximo passo:** receber a monografia (Etapa 1).
