# SLIDECORE | By Bruno Belote

Plataforma web de criação de apresentações acadêmicas. O primeiro recorte atende estudantes de Direito e a arquitetura está preparada para expansão a outras áreas.

## Stack

- Frontend: React 18 + Vite.
- Editor e exportação: PptxGenJS (PowerPoint editável) e jsPDF.
- API: Node.js + Express.
- Persistência: PostgreSQL + Prisma, exclusivamente para contas e controle agregado de uso da IA. As apresentações não são persistidas.
- Segurança: Helmet, CORS, rate limiting, bcrypt e JWT.
- IA: OpenAI Responses API, configurável por variável de ambiente.
- Hospedagem planejada: Render Blueprint.

## Executar localmente

Requisitos: Node.js 22+ e PostgreSQL.

1. Copie o arquivo de ambiente antes da instalação:

```bash
cp .env.example .env
```

2. Ajuste `DATABASE_URL` e `JWT_SECRET` no arquivo local `.env`. Para geração por IA, configure também `OPENAI_API_KEY`.

3. Instale as dependências:

```bash
npm install
```

4. Aplique a migração:

```bash
npm run db:migrate
```

5. Inicie a API em um terminal e o frontend em outro:

```bash
npm start
```

```bash
npm run dev
```

O Vite encaminha as chamadas `/api` para a API local na porta 3000.

## Recursos implementados

- Landing page responsiva com identidade Fusion.
- Biblioteca inicial de áreas e temas jurídicos.
- Fluxo híbrido: criação assistida por IA ou organização de conteúdo próprio.
- API de IA com saída estruturada em JSON, busca restrita a fontes institucionais no modo assistido, slide final de referências e cotas diárias para controlar custos; regras para não inventar legislação, jurisprudência, doutrina ou referências.
- Editor com edição de título, corpo e rótulo; adicionar, duplicar, excluir, navegar e reordenar slides.
- Seis composições: capa, conteúdo, destaque, citação, cronologia e comparação.
- Personalização da cor de destaque.
- Upload de imagens com compressão no navegador e geração de ilustrações por IA sob demanda.
- Inclusão de imagens em PowerPoint e PDF.
- Edição temporária em memória durante a sessão, com backup/importação JSON manual. Nenhum conteúdo de apresentação é salvo no banco ou no armazenamento persistente do navegador.
- Exportação PowerPoint (.pptx) e PDF.
- Cadastro e login por e-mail/senha, aceite registrado dos Termos de Uso e exclusão de conta. As contas mantêm somente dados cadastrais e credenciais; não existe biblioteca nem sincronização de apresentações.
- Pipeline GitHub Actions com auditoria de dependências, migrações PostgreSQL, teste de integração da API e build de produção.

## Documentos legais em revisão

A Política de Privacidade e os Termos de Uso estão em preparação. Os dados de identificação e contato do controlador precisam ser preenchidos antes da publicação pública.\n\n## Configuração de produção

O arquivo `render.yaml` descreve um serviço web Node e um banco PostgreSQL. O serviço web e o PostgreSQL estão configurados no plano gratuito (`plan: free`). A sincronização inicial do Blueprint ainda não foi aplicada. Atenção: o serviço web gratuito entra em suspensão após 15 minutos sem tráfego e pode levar cerca de um minuto para voltar. O PostgreSQL gratuito tem limite de 1 GB, não oferece backups e expira 30 dias após a criação; portanto, é adequado para testes e validação, não para guardar dados permanentes.

Configure os segredos no Render Dashboard:
- `OPENAI_API_KEY`: chave da plataforma OpenAI, necessária para ativar a geração assistida.
- `JWT_SECRET`: gerado pelo próprio Render no Blueprint.
- `DATABASE_URL`: conectado automaticamente ao PostgreSQL pelo Blueprint.

Nunca coloque segredos em commits ou no frontend.

## Limites e itens de produção ainda pendentes

- O banco, a API e a autenticação estão implementados no código, mas dependem do deploy e da configuração de ambiente para funcionar em produção.
- A conta usa senha e token JWT; verificação de e-mail, recuperação de senha e login Google ainda não foram implementados.
- A IA de texto e imagem depende de uma chave API própria e de faturamento habilitado na plataforma correspondente. Manter o Render no plano gratuito não elimina eventuais custos de uso da API OpenAI nem excedentes de banda/pipeline.
- A geração de imagens por IA e a biblioteca completa de modelos visuais ainda estão em desenvolvimento.
- As apresentações existem apenas em memória durante a sessão. Ao confirmar a ciência após a exportação, o conteúdo é descartado; fechar a aba ou sair da conta também encerra o rascunho. O backup manual é a única forma de preservar o trabalho.
- Ainda são necessários testes funcionais de ponta a ponta e conferência visual dos arquivos exportados.

## Identidade

**SLIDECORE | By Bruno Belote**

Paleta Fusion: azul-marinho profundo, azul elétrico, ciano luminoso, branco e tons neutros.
