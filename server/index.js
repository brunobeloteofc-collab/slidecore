import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const app = express();
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET precisa existir e ter pelo menos 32 caracteres.');
}

const allowedOrigins = (process.env.APP_ORIGIN || 'http://localhost:5173')
  .split(',').map(value => value.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origem não autorizada pelo CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '6mb' }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false });
app.use('/api', apiLimiter);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().transform(value => value.toLowerCase()),
  password: z.string().min(10).max(128)
});
const loginSchema = z.object({
  email: z.email().transform(value => value.toLowerCase()),
  password: z.string().min(1).max(128)
});
const slideSchema = z.object({
  label: z.string().max(80).default('Slide'),
  title: z.string().max(300).default(''),
  body: z.string().max(12000).default(''),
  type: z.enum(['cover', 'content', 'cards', 'quote', 'timeline', 'comparison']).default('content'),
  image: z.string().max(3500000).optional().default('')
});
const projectSchema = z.object({
  title: z.string().trim().min(1).max(140),
  course: z.string().max(100).default('Direito'),
  topic: z.string().max(200).optional().nullable(),
  accent: z.string().regex(/^[0-9a-fA-F]{6}$/).default('42D9F5'),
  slides: z.array(slideSchema).min(1).max(80)
});

function issueToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d', issuer: 'slidecore' });
}
function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}
async function consumeAiQuota(kind, limit) {
  const day = new Date().toISOString().slice(0, 10);
  const usage = await prisma.aiUsage.upsert({
    where: { key_day: { key: 'global:' + kind, day } },
    create: { key: 'global:' + kind, day, count: 1 },
    update: { count: { increment: 1 } }
  });
  return usage.count <= limit;
}

function requireAuth(req, res, next) {
  const value = req.headers.authorization || '';
  const token = value.startsWith('Bearer ') ? value.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Faça login para acessar seus projetos.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET, { issuer: 'slidecore' });
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
  }
}

const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 4, standardHeaders: 'draft-8', legacyHeaders: false });
const aiRequestSchema = z.object({
  course: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(200),
  mode: z.enum(['assistida', 'meu-conteudo']),
  content: z.string().max(20000).optional().default(''),
  slideCount: z.number().int().min(4).max(12).default(7)
});
const aiOutputSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    slides: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          title: { type: 'string' },
          body: { type: 'string' },
          type: { type: 'string', enum: ['cover', 'content', 'cards', 'quote', 'timeline', 'comparison'] }
        },
        required: ['label', 'title', 'body', 'type'],
        additionalProperties: false
      }
    },
    sources: {
      type: 'array',
      items: {
        type: 'object',
        properties: { title: { type: 'string' }, url: { type: 'string' } },
        required: ['title', 'url'],
        additionalProperties: false
      }
    }
  },
  required: ['title', 'slides', 'sources'],
  additionalProperties: false
};

app.post('/api/ai/structure', aiLimiter, async (req, res) => {
  const parsed = aiRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Informe curso, tema e conteúdo dentro dos limites permitidos.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'A assistência por IA ainda não foi configurada neste ambiente.' });
  const { course, topic, mode, content, slideCount } = parsed.data;
  if (mode === 'meu-conteudo' && !content.trim()) return res.status(400).json({ error: 'Cole seu conteúdo antes de solicitar a organização.' });

  const instructions = `Você é o assistente acadêmico do SlideCore. Responda em português brasileiro.
Crie uma apresentação com exatamente ${slideCount} slides, incluindo capa e conclusão.
Área: ${course}. Tema: ${topic}. Modo: ${mode}.
Se modo=meu-conteudo: reorganize e resuma somente o material enviado, sem acrescentar fatos externos; sources deve ser um array vazio.
Se modo=assistida: pesquise antes de redigir. Use prioritariamente legislação e páginas oficiais brasileiras, tribunais e órgãos públicos. Só cite fontes realmente consultadas pela ferramenta de busca. Inclua no array sources apenas título e URL exatos retornados pela busca. Use marcadores [1], [2] nos slides quando uma afirmação depender da fonte correspondente. Se não encontrar fonte oficial adequada, não invente: escreva que a referência precisa ser conferida e deixe sources vazio.
REGRA JURÍDICA: jamais invente artigos, súmulas, julgados, números de processos, doutrina, citações ou referências bibliográficas. Não atribua entendimento a tribunais sem fonte. Distinga lei vigente, entendimento jurisprudencial e explicação didática.
Cada slide deve ter título objetivo e corpo com no máximo 65 palavras. Varie os layouts quando fizer sentido. Se escolher comparison, separe os dois lados por uma linha em branco; se escolher timeline, apresente três marcos curtos em linhas separadas. Não inclua markdown nem texto fora do JSON.`;

  const legalArea = /direito|processo|jurídic/i.test(course);
  const allowedDomains = legalArea
    ? ['planalto.gov.br', 'gov.br', 'jus.br', 'camara.leg.br', 'senado.leg.br']
    : ['gov.br', 'edu.br', 'scielo.br', 'scielo.org', 'nature.com', 'who.int', 'unesco.org', 'oecd.org'];

  try {
    const withinQuota = await consumeAiQuota('text', Number(process.env.AI_DAILY_TEXT_LIMIT || 50));
    if (!withinQuota) return res.status(429).json({ error: 'O limite diário de geração de texto foi atingido. Tente novamente amanhã.' });
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6-luna',
        store: false,
        instructions,
        input: mode === 'meu-conteudo'
          ? content
          : 'Pesquise e desenvolva uma apresentação acadêmica sobre ' + topic + ' na área de ' + course + '.',
        ...(mode === 'assistida' ? {
          tools: [{
            type: 'web_search',
            search_context_size: 'medium',
            filters: { allowed_domains: allowedDomains }
          }],
          tool_choice: 'auto',
          include: ['web_search_call.action.sources']
        } : {}),
        text: { format: { type: 'json_schema', name: 'slidecore_presentation', strict: true, schema: aiOutputSchema } },
        max_output_tokens: 3500
      })
    });
    const result = await response.json();
    if (!response.ok) {
      console.error('OpenAI response error:', result?.error?.type || response.status);
      return res.status(502).json({ error: 'O serviço de IA não conseguiu concluir a apresentação. Tente novamente.' });
    }
    const outputItem = (result.output || []).flatMap(item => item.content || []).find(item => item.type === 'output_text');
    const outputText = outputItem?.text;
    if (!outputText) return res.status(502).json({ error: 'A IA retornou uma resposta vazia.' });
    const presentation = JSON.parse(outputText);
    const output = z.object({
      title: z.string().min(1).max(200),
      slides: z.array(slideSchema).min(4).max(12),
      sources: z.array(z.object({ title: z.string().min(1).max(240), url: z.string().url() })).max(10)
    }).safeParse(presentation);
    if (!output.success) return res.status(502).json({ error: 'A estrutura gerada não passou pela validação.' });

    const searchSources = (result.output || []).filter(item => item.type === 'web_search_call').flatMap(item => item.action?.sources || []);
    const annotationSources = (outputItem.annotations || []).filter(item => item.type === 'url_citation');
    const retrieved = [...searchSources, ...annotationSources.map(item => ({ url: item.url || item.url_citation?.url, title: item.title || item.url_citation?.title }))];
    const normalizeSourceUrl = value => { try { const normalized = new URL(value).href; return normalized.endsWith('/') ? normalized.slice(0, -1) : normalized; } catch { return ''; } };
    const retrievedByUrl = new Map(retrieved.filter(item => item.url && item.title).map(item => [normalizeSourceUrl(item.url), { title: item.title, url: item.url }]));
    const verifiedSources = output.data.sources.map((source, index) => ({ ...retrievedByUrl.get(normalizeSourceUrl(source.url)), index })).filter(source => source.title && source.url);
    const slides = [...output.data.slides];
    if (verifiedSources.length) {
      slides.push({
        label: 'Referências',
        title: 'Fontes oficiais consultadas',
        body: verifiedSources.map(source => '[' + (source.index + 1) + '] ' + source.title + '\n' + source.url).join('\n\n'),
        type: 'content',
        image: ''
      });
    } else if (mode === 'assistida') {
      for (const slide of slides) slide.body = slide.body.replace(/\s\[\d+\]/g, '');
    }
    return res.json({
      presentation: { title: output.data.title, slides },
      sources: verifiedSources.map(({ index, ...source }) => source),
      model: result.model || process.env.OPENAI_MODEL || 'gpt-6-luna'
    });
  } catch (error) {
    console.error('AI generation failed:', error?.name || 'unknown');
    return res.status(504).json({ error: 'A geração demorou mais que o esperado. Tente novamente.' });
  }
});

const imageLimiter = rateLimit({ windowMs: 60 * 1000, limit: 2, standardHeaders: 'draft-8', legacyHeaders: false });
const imageRequestSchema = z.object({ prompt: z.string().trim().min(8).max(600) });
app.post('/api/ai/image', imageLimiter, async (req, res) => {
  const parsed = imageRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Descreva a imagem em até 600 caracteres.' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'A geração de imagens ainda não foi configurada neste ambiente.' });
  try {
    const withinQuota = await consumeAiQuota('image', Number(process.env.AI_DAILY_IMAGE_LIMIT || 10));
    if (!withinQuota) return res.status(429).json({ error: 'O limite diário de geração de imagens foi atingido. Tente novamente amanhã.' });
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(90000),
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2',
        prompt: 'Crie uma imagem editorial de alta qualidade para ilustrar um slide acadêmico. Tema: ' + parsed.data.prompt + '. Estética premium, composição limpa, iluminação cinematográfica sutil, paleta azul-marinho e ciano, sem palavras, sem letras, sem logotipos, sem marcas d’água. A imagem deve complementar o conteúdo e preservar áreas de respiro.',
        size: '1536x1024',
        quality: 'medium',
        output_format: 'jpeg',
        n: 1
      })
    });
    const result = await response.json();
    if (!response.ok) {
      console.error('OpenAI image error:', result?.error?.type || response.status);
      return res.status(502).json({ error: 'Não foi possível gerar a imagem. Tente novamente.' });
    }
    const encoded = result.data?.[0]?.b64_json;
    if (!encoded) return res.status(502).json({ error: 'O serviço de imagens retornou um resultado vazio.' });
    return res.json({ image: 'data:image/jpeg;base64,' + encoded, model: result.model || process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2' });
  } catch (error) {
    console.error('Image generation failed:', error?.name || 'unknown');
    return res.status(504).json({ error: 'A geração da imagem demorou mais que o esperado.' });
  }
});

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected', service: 'SlideCore API' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Confira nome, e-mail e senha. A senha deve ter ao menos 10 caracteres.' });
    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) return res.status(409).json({ error: 'Este e-mail já possui uma conta.' });
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({ data: { name: parsed.data.name, email: parsed.data.email, passwordHash } });
    return res.status(201).json({ token: issueToken(user), user: safeUser(user) });
  } catch (error) { return next(error); }
});

app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Informe um e-mail e uma senha válidos.' });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    const valid = user && await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    return res.json({ token: issueToken(user), user: safeUser(user) });
  } catch (error) { return next(error); }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(401).json({ error: 'Conta não encontrada.' });
    return res.json({ user: safeUser(user) });
  } catch (error) { return next(error); }
});

app.delete('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.userId } });
    return res.status(204).end();
  } catch (error) { return next(error); }
});

app.get('/api/projects', requireAuth, async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, course: true, topic: true, accent: true, createdAt: true, updatedAt: true }
    });
    return res.json({ projects });
  } catch (error) { return next(error); }
});

app.post('/api/projects', requireAuth, async (req, res, next) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Os dados do projeto são inválidos.' });
    const project = await prisma.project.create({ data: { ...parsed.data, userId: req.userId } });
    return res.status(201).json({ project });
  } catch (error) { return next(error); }
});

app.get('/api/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!project) return res.status(404).json({ error: 'Projeto não encontrado.' });
    return res.json({ project });
  } catch (error) { return next(error); }
});

app.put('/api/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Os dados do projeto são inválidos.' });
    const owned = await prisma.project.findFirst({ where: { id: req.params.id, userId: req.userId }, select: { id: true } });
    if (!owned) return res.status(404).json({ error: 'Projeto não encontrado.' });
    const project = await prisma.project.update({ where: { id: owned.id }, data: parsed.data });
    return res.json({ project });
  } catch (error) { return next(error); }
});

app.delete('/api/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await prisma.project.deleteMany({ where: { id: req.params.id, userId: req.userId } });
    if (!deleted.count) return res.status(404).json({ error: 'Projeto não encontrado.' });
    return res.status(204).end();
  } catch (error) { return next(error); }
});

if (fs.existsSync(path.join(distPath, 'index.html'))) {
  app.use(express.static(distPath, { index: false, maxAge: '1h' }));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
}
app.use((error, _req, res, _next) => {
  console.error('SlideCore API error:', error?.message || error);
  if (res.headersSent) return;
  const status = error?.status || 500;
  return res.status(status).json({ error: status < 500 ? error.message : 'Ocorreu um erro interno. Tente novamente.' });
});

const server = app.listen(PORT, () => console.log(`SlideCore API listening on port ${PORT}`));
async function shutdown() {
  server.close(async () => { await prisma.$disconnect(); process.exit(0); });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
