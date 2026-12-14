import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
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
app.set('trust proxy', 1);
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
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use('/api', apiLimiter);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().transform(value => value.toLowerCase()),
  password: z.string().min(10).max(128),
  acceptedTerms: z.literal(true)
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


function issueToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d', issuer: 'slidecore' });
}
function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}
function requireAuth(req, res, next) {
  const value = req.headers.authorization || '';
  const token = value.startsWith('Bearer ') ? value.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Faça login para acessar sua conta.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET, { issuer: 'slidecore' });
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: 'Sessão expirada. Entre novamente.' });
  }
}

const researchLimiter = rateLimit({ windowMs: 60 * 1000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false });
const researchSchema = z.object({
  course: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(200)
});

function cleanText(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function openAlexAbstract(invertedIndex) {
  if (!invertedIndex) return '';
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const position of positions) words[position] = word;
  }
  return words.filter(Boolean).join(' ').slice(0, 900);
}

app.post('/api/research/search', researchLimiter, async (req, res) => {
  const parsed = researchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Informe uma área e um tema válidos para pesquisar.' });
  const { course, topic } = parsed.data;
  const query = (topic + ' ' + course).slice(0, 260);
  const encoded = encodeURIComponent(query);
  const requests = [
    fetch('https://api.openalex.org/works?search=' + encoded + '&per-page=6&sort=relevance_score:desc', { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'SlideCore/1.0 (academic research)' } }),
    fetch('https://api.crossref.org/works?query=' + encoded + '&rows=6&select=title,author,published,URL,abstract,type,container-title', { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'SlideCore/1.0 (academic research)' } }),
    fetch('https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(topic) + '&srlimit=5&format=json&origin=*', { signal: AbortSignal.timeout(10000) })
  ];
  const settled = await Promise.allSettled(requests);
  const results = [];
  const errors = [];
  if (settled[0].status === 'fulfilled' && settled[0].value.ok) {
    const data = await settled[0].value.json();
    for (const item of data.results || []) {
      const title = item.title || 'Publicação acadêmica';
      results.push({
        title, snippet: openAlexAbstract(item.abstract_inverted_index) || 'Registro acadêmico localizado. Consulte a publicação original para acessar o resumo e os detalhes.',
        url: item.doi ? 'https://doi.org/' + item.doi.replace(/^https?:\/\/doi\.org\//, '') : item.primary_location?.landing_page_url || item.id,
        source: 'OpenAlex', year: item.publication_year || null, kind: 'academic'
      });
    }
  } else errors.push('OpenAlex indisponível');
  if (settled[1].status === 'fulfilled' && settled[1].value.ok) {
    const data = await settled[1].value.json();
    for (const item of data.message?.items || []) {
      const title = item.title?.[0];
      if (!title) continue;
      const author = (item.author || []).slice(0, 3).map(person => [person.given, person.family].filter(Boolean).join(' ')).join(', ');
      const year = item.published?.['date-parts']?.[0]?.[0] || null;
      results.push({
        title, snippet: cleanText(item.abstract || '') || [author ? 'Autores: ' + author : '', item['container-title']?.[0] || '', year ? 'Ano: ' + year : ''].filter(Boolean).join(' · ') || 'Registro bibliográfico. Consulte a publicação original.',
        url: item.URL || '', source: 'Crossref', year, kind: 'academic'
      });
    }
  } else errors.push('Crossref indisponível');
  if (settled[2].status === 'fulfilled' && settled[2].value.ok) {
    const data = await settled[2].value.json();
    for (const item of data.query?.search || []) {
      results.push({
        title: item.title, snippet: cleanText(item.snippet), url: 'https://pt.wikipedia.org/wiki/' + encodeURIComponent(item.title.replace(/ /g, '_')),
        source: 'Wikipédia', year: null, kind: 'encyclopedia'
      });
    }
  } else errors.push('Wikipédia indisponível');

  const unique = [...new Map(results.filter(item => item.url).map(item => [item.url, item])).values()].slice(0, 12);
  const officialSearches = /direito|jurídic|processo|penal|constitucional|civil|administrativo/i.test(course + ' ' + topic)
    ? [
      { title: 'Legislação federal · Portal Planalto', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:planalto.gov.br ' + topic), source: 'Busca oficial sugerida' },
      { title: 'Supremo Tribunal Federal', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:portal.stf.jus.br ' + topic), source: 'Busca oficial sugerida' },
      { title: 'Superior Tribunal de Justiça', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:stj.jus.br ' + topic), source: 'Busca oficial sugerida' },
      { title: 'Câmara dos Deputados', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:camara.leg.br ' + topic), source: 'Busca oficial sugerida' },
      { title: 'Senado Federal', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:senado.leg.br ' + topic), source: 'Busca oficial sugerida' }
    ] : [
      { title: 'Busca em fontes governamentais', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:gov.br ' + topic), source: 'Busca oficial sugerida' },
      { title: 'Busca em SciELO', url: 'https://www.google.com/search?q=' + encodeURIComponent('site:scielo.br ' + topic), source: 'Busca acadêmica sugerida' }
    ];
  res.json({
    query, results: unique, suggestedSearches: officialSearches,
    providers: ['OpenAlex', 'Crossref', 'Wikipédia'],
    notice: unique.length ? 'Resultados localizados em bases públicas. Abra e confira cada fonte antes de utilizar.' : 'As bases consultadas não retornaram resultados. Use as buscas sugeridas para ampliar a pesquisa.',
    partial: errors.length > 0, unavailable: errors
  });
});

app.get('/api/research/images', researchLimiter, async (req, res) => {
  const query = String(req.query.q || '').trim().slice(0, 180);
  if (query.length < 2) return res.status(400).json({ error: 'Informe um termo de pesquisa com pelo menos 2 caracteres.' });
  try {
    const params = new URLSearchParams({
      action: 'query', generator: 'search', gsrsearch: query + ' filetype:bitmap',
      gsrnamespace: '6', gsrlimit: '18', prop: 'imageinfo',
      iiprop: 'url|extmetadata', iiurlwidth: '640',
      iiextmetadatafilter: 'LicenseShortName|Artist|Credit|LicenseUrl',
      format: 'json', origin: '*'
    });
    const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params, {
      signal: AbortSignal.timeout(12000),
      headers: { 'User-Agent': 'SlideCore/1.0 (free academic image search)' }
    });
    if (!response.ok) throw new Error('Wikimedia Commons indisponível.');
    const data = await response.json();
    const results = Object.values(data.query?.pages || {}).map(page => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const license = cleanText(meta.LicenseShortName?.value || '');
      const allowed = /public domain|cc0|cc by(?:-sa)?(?:\\s|$)/i.test(license);
      if (!info?.thumburl || !info?.descriptionurl || !allowed) return null;
      return {
        title: page.title.replace(/^File:/, ''),
        thumb: info.thumburl,
        page: info.descriptionurl,
        license,
        licenseUrl: meta.LicenseUrl?.value || '',
        artist: cleanText(meta.Artist?.value || meta.Credit?.value || '').slice(0, 220)
      };
    }).filter(Boolean);
    res.json({ results, provider: 'Wikimedia Commons', notice: 'Confira os termos específicos na página de cada arquivo.' });
  } catch (error) {
    console.error('SlideCore image search:', error?.message || error);
    res.status(502).json({ error: 'A pesquisa de imagens está temporariamente indisponível.' });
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
    const user = await prisma.user.create({ data: { name: parsed.data.name, email: parsed.data.email, passwordHash, termsAcceptedAt: new Date(), termsVersion: '2026-12-14' } });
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

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));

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
