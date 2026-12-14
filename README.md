# SLIDECORE | By Bruno Belote

Plataforma de criação e edição de apresentações acadêmicas. O primeiro recorte de produto atende estudantes de Direito, com arquitetura visual preparada para expansão a outras áreas.

## Executar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Recursos já implementados

- Landing page responsiva com identidade visual Fusion.
- Fluxo de criação por área, tema e modo de trabalho.
- Editor de slides com edição de título, texto e identificação.
- Adicionar, excluir, navegar e reordenar slides.
- Três composições iniciais: capa, conteúdo e destaque.
- Personalização da cor de destaque.
- Salvamento automático de um rascunho no armazenamento local do navegador.
- Retomada do rascunho salvo no mesmo dispositivo e navegador.
- Exportação de PowerPoint editável (.pptx).
- Exportação de PDF (.pdf).
- Pipeline GitHub Actions para instalar dependências e validar o build de produção.

## Limites atuais

- A criação assistida ainda usa uma estrutura inicial editável. Não há integração de IA ativa.
- O salvamento atual é local ao navegador. Não sincroniza entre dispositivos e não é um backup em nuvem.
- Não há cadastro/login, banco de dados ou sincronização de projetos.
- A biblioteca de temas é uma base inicial e ainda não constitui conteúdo jurídico revisado.
- As exportações devem ser conferidas visualmente em PowerPoint e leitores de PDF antes de uso acadêmico.

## Próximas entregas de produto

1. Motor de layouts mais amplo e composição adaptativa.
2. Biblioteca de modelos e elementos gráficos.
3. Importação e gerenciamento de arquivos e imagens.
4. Backend, autenticação opcional e PostgreSQL para projetos em nuvem.
5. Assistência de IA com fontes jurídicas verificáveis e proteção contra referências inventadas.
6. Revisão de acessibilidade, testes automatizados e publicação.

## Identidade

**SLIDECORE | By Bruno Belote**

Paleta Fusion: azul-marinho profundo, azul elétrico, ciano luminoso, branco e tons neutros.
