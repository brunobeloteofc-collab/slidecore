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

const LEGAL_REFERENCE_LIBRARY = [
  {
    id: 'civil-code-2002',
    title: 'Código Civil (Lei nº 10.406/2002)',
    subject: 'Direito Civil · parte geral, obrigações, contratos, responsabilidade civil, coisas, família e sucessões',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm',
    authority: 'Presidência da República · Portal Planalto'
  },
  {
    id: 'criminal-code-1940',
    title: 'Código Penal (Decreto-Lei nº 2.848/1940)',
    subject: 'Direito Penal · teoria do crime, imputabilidade, penas, crimes em espécie e legislação penal',
    url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm',
    authority: 'Presidência da República · Portal Planalto'
  },
  {
    id: 'criminal-procedure-code-1941',
    title: 'Código de Processo Penal (Decreto-Lei nº 3.689/1941)',
    subject: 'Processo Penal · investigação, ação penal, provas, procedimentos, prisões, recursos e execução no âmbito do CPP',
    url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689.htm',
    authority: 'Presidência da República · Portal Planalto'
  },
  {
    id: 'civil-procedure-code-2015',
    title: 'Código de Processo Civil (Lei nº 13.105/2015)',
    subject: 'Processo Civil · jurisdição, ação, competência, processo de conhecimento, execução, recursos e procedimentos',
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm',
    authority: 'Presidência da República · Portal Planalto'
  }
];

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


const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });
const aiComposeSchema = z.object({
  course: z.string().trim().min(2).max(100),
  topic: z.string().trim().min(2).max(180),
  sections: z.array(z.object({
    heading: z.string().trim().min(1).max(120),
    points: z.array(z.string().trim().min(1).max(260)).max(14)
  })).max(18),
  research: z.array(z.object({
    title: z.string().max(240).optional(),
    source: z.string().max(80).optional(),
    year: z.number().nullable().optional(),
    snippet: z.string().max(700).optional(),
    url: z.string().url().max(500).optional(),
    subject: z.string().max(500).optional()
  })).max(12).optional().default([])
});
const aiImageSchema = z.object({
  prompt: z.string().trim().min(12).max(1800),
  topic: z.string().trim().max(180).optional().default('')
});
const cloudflareConfigured = () => Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
async function runCloudflareAI(model, input, timeout = 90000) {
  if (!cloudflareConfigured()) throw Object.assign(new Error('A IA ainda não está configurada. Adicione CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN nas variáveis do Render.'), { status: 503 });
  const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(process.env.CLOUDFLARE_ACCOUNT_ID) + '/ai/run/' + model;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.CLOUDFLARE_API_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(timeout)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    console.error('Cloudflare Workers AI:', response.status, JSON.stringify(data.errors || []).slice(0, 500));
    throw Object.assign(new Error(response.status === 429 ? 'Limite gratuito diário da IA atingido. Tente novamente após a renovação da cota.' : 'O serviço de IA está temporariamente indisponível.'), { status: response.status === 429 ? 429 : 502 });
  }
  return data.result || data;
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
  const query = topic.slice(0, 200);
  const encoded = encodeURIComponent(query);
  const disciplineText = (course + ' ' + topic).toLowerCase();
  const healthTrack = /biomed|farmac|medicina|enferm|saúde|saude|nutrição|nutricao|biolog|análises clínicas|analises clinicas/.test(disciplineText);
  const techTrack = /\bti\b|tecnologia|computação|computacao|informática|informatica|software|engenharia de software|cibersegurança/.test(disciplineText);
  const accountingTrack = /contabil|contábil|auditoria|custos|tribut|finanças|financas/.test(disciplineText);
  const requests = [
    fetch('https://api.openalex.org/works?search=' + encoded + '&per-page=8&sort=relevance_score:desc', { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'SlideCore/1.0 (academic research)' } }),
    fetch('https://api.crossref.org/works?query=' + encoded + '&rows=8&select=title,author,published,URL,abstract,type,container-title', { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'SlideCore/1.0 (academic research)' } }),
    fetch('https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(topic + ' ' + course) + '&maxResults=5&printType=books', { signal: AbortSignal.timeout(10000) }),
    ...(healthTrack ? [fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=' + encoded + '&retmax=8&retmode=json', { signal: AbortSignal.timeout(12000) })] : [])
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
    for (const item of data.items || []) {
      const volume = item.volumeInfo || {};
      const isbn = volume.industryIdentifiers?.[0]?.identifier;
      results.push({
        title: volume.title || 'Livro acadêmico',
        snippet: [volume.authors?.slice(0,3).join(', '), volume.publisher, volume.publishedDate, volume.description].filter(Boolean).join(' · ').slice(0,650) || 'Registro bibliográfico de livro. Confira edição e disponibilidade.',
        url: volume.infoLink || (isbn ? 'https://books.google.com/books?vid=ISBN' + isbn : ''),
        source: 'Google Books', year: Number(String(volume.publishedDate || '').slice(0,4)) || null, kind: 'book'
      });
    }
  } else errors.push('Google Books indisponível');
  if (healthTrack && settled[3]?.status === 'fulfilled' && settled[3].value.ok) {
    const data = await settled[3].value.json();
    const pubmedIds = (data.esearchresult?.idlist || []).slice(0, 8);
    if (pubmedIds.length) {
      try {
        const summaryResponse = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=' + pubmedIds.join(',') + '&retmode=json', { signal: AbortSignal.timeout(10000) });
        if (summaryResponse.ok) {
          const summary = await summaryResponse.json();
          for (const pmid of pubmedIds) {
            const item = summary.result?.[pmid];
            if (!item) continue;
            const authors = (item.authors || []).slice(0, 3).map(person => person.name).join(', ');
            const doi = item.articleids?.find(identifier => identifier.idtype === 'doi')?.value;
            results.push({
              title: item.title || 'Artigo indexado no PubMed',
              snippet: [authors, item.fulljournalname || item.source, item.pubdate, doi ? 'DOI: ' + doi : ''].filter(Boolean).join(' · ') || 'Artigo científico indexado no PubMed.',
              url: 'https://pubmed.ncbi.nlm.nih.gov/' + pmid + '/',
              source: 'PubMed / NCBI', year: Number(String(item.pubdate || '').match(/\d{4}/)?.[0]) || null, kind: 'academic'
            });
          }
        }
      } catch { errors.push('Metadados PubMed indisponíveis'); }
    }
  } else if (healthTrack) errors.push('PubMed indisponível');

  const uniqueItems = [...new Map(results.filter(item => item.url).map(item => [item.url, item])).values()];
  const academicItems = uniqueItems.filter(item => item.kind === 'academic');
  const unique = [...academicItems.filter(item => item.source !== 'PubMed / NCBI').slice(0, 5), ...academicItems.filter(item => item.source === 'PubMed / NCBI').slice(0, 4), ...uniqueItems.filter(item => item.kind === 'book').slice(0, 4), ...uniqueItems.filter(item => item.kind !== 'academic' && item.kind !== 'book')].slice(0, 16);
  const siteSearch = (title, domain, label = 'Fonte institucional') => ({
    title, url: 'https://www.google.com/search?q=' + encodeURIComponent('site:' + domain + ' ' + topic),
    source: label, kind: 'official'
  });
  let officialSearches;
  if (/direito|jurídic|processo|penal|constitucional|civil|administrativo/i.test(disciplineText)) {
    const legalSources = LEGAL_REFERENCE_LIBRARY.map(item => ({
      title: item.title, url: item.url, source: 'Legislação oficial · Planalto',
      kind: 'legislation', subject: item.subject, authority: item.authority, id: item.id
    }));
    officialSearches = [
      ...legalSources,
      siteSearch('Legislação federal · Portal Planalto','planalto.gov.br'),
      siteSearch('Supremo Tribunal Federal','portal.stf.jus.br'),
      siteSearch('Superior Tribunal de Justiça','stj.jus.br'),
      siteSearch('Câmara dos Deputados','camara.leg.br'),
      siteSearch('Senado Federal','senado.leg.br')
    ];
  } else if (healthTrack) {
    const professionalCouncil = /biomed/.test(disciplineText)
      ? [siteSearch('Conselho Federal de Biomedicina · normas e habilitações','cfbm.gov.br')]
      : /farmac/.test(disciplineText)
        ? [siteSearch('Conselho Federal de Farmácia · normas e publicações','site.cff.org.br')]
        : [];
    officialSearches = [
      siteSearch('ANVISA · legislação, medicamentos e alertas','gov.br/anvisa'),
      siteSearch('Ministério da Saúde · protocolos e publicações','gov.br/saude'),
      siteSearch('Fiocruz · pesquisa e publicações','fiocruz.br'),
      ...professionalCouncil,
      siteSearch('PubMed · literatura biomédica','pubmed.ncbi.nlm.nih.gov','Base científica'),
      siteSearch('SciELO · periódicos científicos','scielo.br','Base científica'),
      siteSearch('Farmacopeia Brasileira · ANVISA','gov.br/anvisa','Referência técnica')
    ];
  } else if (techTrack) {
    officialSearches = [
      siteSearch('NIST · padrões e publicações técnicas','nist.gov'),
      siteSearch('OWASP · segurança de aplicações','owasp.org'),
      siteSearch('MDN · documentação web','developer.mozilla.org'),
      siteSearch('W3C · padrões da web','w3.org'),
      siteSearch('RFC Editor · padrões de internet','rfc-editor.org'),
      siteSearch('Cetic.br · indicadores de TIC','cetic.br')
    ];
  } else if (accountingTrack) {
    officialSearches = [
      siteSearch('Conselho Federal de Contabilidade · NBC','cfc.org.br'),
      siteSearch('Comitê de Pronunciamentos Contábeis','cpc.org.br'),
      siteSearch('CVM · normas contábeis','conteudo.cvm.gov.br'),
      siteSearch('Receita Federal · legislação e orientações','gov.br/receitafederal'),
      siteSearch('Banco Central · normas e estatísticas','bcb.gov.br'),
      siteSearch('Tesouro Nacional · contabilidade pública','gov.br/tesouronacional')
    ];
  } else {
    officialSearches = [
      siteSearch('Portal de publicações e dados governamentais','gov.br'),
      siteSearch('SciELO · periódicos científicos','scielo.br','Base científica'),
      siteSearch('OpenAlex · literatura acadêmica','openalex.org','Base científica'),
      siteSearch('Portal de Periódicos CAPES','periodicos.capes.gov.br','Base científica')
    ];
  }
  // Fontes complementares disponíveis para qualquer área do conhecimento.
  // O Google Acadêmico é oferecido como busca externa, pois não disponibiliza API pública oficial de pesquisa.
  const complementarySearches = [
    {
      title: 'Google Acadêmico · literatura científica',
      url: 'https://scholar.google.com/scholar?q=' + encoded,
      source: 'Base científica', kind: 'academic_search'
    },
    siteSearch('Planalto · legislação federal e textos normativos', 'planalto.gov.br', 'Fonte oficial')
  ];
  const allSuggestedSearches = [
    ...complementarySearches,
    ...officialSearches.filter(item => !/planalto\.gov\.br|scholar\.google\.com/i.test(item.url))
  ];

  res.json({
    query, results: unique, suggestedSearches: allSuggestedSearches,
    legalReferenceLibrary: /direito|jurídic|processo|penal|constitucional|civil|administrativo/i.test(disciplineText) ? LEGAL_REFERENCE_LIBRARY : [],
    providers: ['OpenAlex', 'Crossref', 'Google Books', 'Google Acadêmico (busca complementar)', 'Portal Planalto (busca legislativa)', ...(healthTrack ? ['PubMed / NCBI'] : [])],
    notice: unique.length ? 'Resultados localizados em bases públicas. Abra e confira cada fonte antes de utilizar.' : 'As bases consultadas não retornaram resultados. Use as buscas sugeridas para ampliar a pesquisa.',
    partial: errors.length > 0, unavailable: errors
  });
});

app.get('/api/research/images', researchLimiter, async (req, res) => {
  const query = String(req.query.q || '').trim().slice(0, 180);
  if (query.length < 2) return res.status(400).json({ error: 'Informe um termo de pesquisa com pelo menos 2 caracteres.' });
  const normalized = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const visualQueries = [];
  if (/dolo|culpa|crime|penal|criminal|injusto|ilicitude|tipicidade|reprovabilidade/.test(normalized)) {
    visualQueries.push('scales of justice courtroom', 'law enforcement handcuffs evidence', 'criminal law gavel justice');
    if (/dolo|culpa/.test(normalized)) visualQueries.unshift('intent negligence conceptual illustration');
  } else if (/tribunal|ju[ií]z|advocacia|direito|juridic|justica|processo/.test(normalized)) {
    visualQueries.push('scales of justice courthouse', 'courtroom judge gavel', 'law books justice statue');
  } else {
    visualQueries.push(query + ' conceptual illustration', query + ' scientific concept illustration', query + ' visual metaphor');
  }
  const blocked = /\b(pdf|book|ebook|thesis|dissertation|document|manuscript|cover|report|constitution|essay|journal|article|scan|page|poster|presentation|slide|text|newspaper|screenshot)\b/i;
  try {
    const batches = await Promise.all(visualQueries.slice(0, 4).map(async term => {
      const params = new URLSearchParams({
        action: 'query', generator: 'search', gsrsearch: term,
        gsrnamespace: '6', gsrlimit: '18', prop: 'imageinfo',
        iiprop: 'url|extmetadata', iiurlwidth: '720',
        iiextmetadatafilter: 'LicenseShortName|Artist|Credit|LicenseUrl|ObjectName|ImageDescription',
        format: 'json', origin: '*'
      });
      const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params, {
        signal: AbortSignal.timeout(12000),
        headers: { 'User-Agent': 'SlideCore/1.0 (conceptual academic image search)' }
      });
      if (!response.ok) return [];
      const data = await response.json();
      return Object.values(data.query?.pages || {});
    }));
    const seen = new Set();
    const results = batches.flat().map(page => {
      if (seen.has(page.pageid)) return null;
      seen.add(page.pageid);
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const license = cleanText(meta.LicenseShortName?.value || '');
      const allowed = /public domain|cc0|cc by(?:-sa)?(?:\s|$)/i.test(license);
      const title = cleanText(page.title.replace(/^File:/, ''));
      const description = cleanText(meta.ImageDescription?.value || '');
      if (!info?.thumburl || !info?.descriptionurl || !allowed || blocked.test(title) || blocked.test(description)) return null;
      return {
        title, thumb: info.thumburl, page: info.descriptionurl, license,
        licenseUrl: meta.LicenseUrl?.value || '',
        artist: cleanText(meta.Artist?.value || meta.Credit?.value || '').slice(0, 220),
        kind: 'reference', visualQuery: 'Imagem conceitual / referência visual'
      };
    }).filter(Boolean).slice(0, 30);
    res.json({
      results, provider: 'Wikimedia Commons',
      notice: 'Priorize fotografias, ilustrações e símbolos visuais. Capas, documentos e páginas de texto são filtrados. Confira a licença de cada arquivo.'
    });
  } catch (error) {
    console.error('SlideCore image search:', error?.message || error);
    res.status(502).json({ error: 'A pesquisa de imagens está temporariamente indisponível.' });
  }
});

app.get('/api/ai/status', (_req, res) => {
  res.json({
    available: cloudflareConfigured(),
    provider: 'Cloudflare Workers AI',
    textModel: '@cf/google/gemma-4-26b-a4b-it',
    imageModel: '@cf/black-forest-labs/flux-1-schnell',
    freeQuota: '10.000 neurônios por dia no plano gratuito Workers AI; limites e disponibilidade sujeitos às regras da Cloudflare.'
  });
});

app.post('/api/ai/compose', aiLimiter, async (req, res) => {
  const parsed = aiComposeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Envie tema, curso e seções válidas para a composição inteligente.' });
  try {
    const { course, topic, sections, research } = parsed.data;
    const system = [
      'Você é o diretor acadêmico e diretor de arte do SLIDECORE.',
      'Transforme roteiros acadêmicos em estruturas de slides visuais, exclusivamente em português brasileiro.',
      'As fontes de pesquisa servem apenas para conferência interna de contexto. NUNCA copie, cite, transcreva ou parafraseie trechos, resumos, títulos de artigos ou frases das fontes para dentro dos slides. Nunca mantenha frases em inglês ou em outro idioma. Não inclua nomes de periódicos, autores ou referências no conteúdo visível dos slides.',
      'BIBLIOTECA JURÍDICA OFICIAL DO SLIDECORE: quando pertinentes ao tema, considere como referências normativas primárias os textos compilados do Código Civil (Lei 10.406/2002), Código Penal (Decreto-Lei 2.848/1940), Código de Processo Penal (Decreto-Lei 3.689/1941) e Código de Processo Civil (Lei 13.105/2015), todos no Portal Planalto. Os registros recebidos podem conter apenas metadados e links, não o texto integral dos dispositivos. NUNCA atribua conteúdo específico a um artigo nem afirme que conferiu a redação vigente sem receber o texto do dispositivo ou consultar o documento. Não invente número de artigo, redação legal, alteração legislativa ou jurisprudência.');
      'REGRA ABSOLUTA: não escreva parágrafos, explicações, frases longas ou texto de apresentação. O apresentador explica oralmente.',
      'Cada slide deve ter um título curto e de 2 a 5 tópicos. Cada tópico deve conter no máximo 4 palavras, preferencialmente 1 a 3. Use apenas palavras-chave, termos técnicos, conceitos e expressões nominais. PROIBIDO: frases completas, explicações, definições, contextualizações, evidências em prosa, legendas longas ou parágrafos. O apresentador explica oralmente.',
      'Você deve DECIDIR a arquitetura narrativa de cada slide a partir do tema e das fontes. Não use roteiro genérico. Escolha entre process, infographic, radial, editorial, mindmap, poster, cards, comparison, timeline, chart e agenda. Evite repetir composição em slides consecutivos. Cada escolha precisa representar a relação real entre os conceitos.',
      'Você é um estúdio de design editorial de alto nível, não um gerador de templates. Cada slide deve parecer concebido por um diretor de arte humano para ESTE assunto. PROIBIDO repetir a mesma grade, cartões cinza, círculos centrais, fileiras de caixas, listas numeradas ou a mesma composição em slides diferentes. Não use ícones decorativos genéricos. Escolha uma linguagem visual própria por slide: fotografia conceitual em tela cheia com tipografia sobreposta; diagrama espacial com relações e conexões; mapa mental assimétrico; linha do tempo horizontal/vertical; comparação em duas metades com contraste visual; composição tipográfica monumental; infográfico editorial; gráfico apenas com dados fornecidos; processo com etapas visualmente conectadas; colagem de conceitos. Alterne densidade, escala, posição, proporção e ritmo. Cada slide deve ter uma composição radicalmente diferente, mas pertencer à mesma família estética. Use visualStyle como direção de arte e composition como estrutura, não como etiqueta. Priorize a representação visual da ideia central, não enfeites. Títulos curtos, palavras-chave concisas. Se uma imagem explicar melhor que formas, gere uma imagem específica e deixe-a dominar a composição. Não invente dados.',
      'Não invente estatísticas, percentuais, resultados, citações, autores ou dados. Só use dados quantitativos que estejam explicitamente nos pontos ou nas fontes recebidas.',

      'REVISÃO VISUAL OBRIGATÓRIA: toda palavra deve ter contraste alto com o fundo. Nunca use texto branco ou amarelo-claro sobre fundo creme, branco ou dourado claro. Nunca use texto escuro sobre fundo escuro. Evite sobreposição entre título, conteúdo, imagens e formas. Nenhum elemento pode ultrapassar a área 16:9.',
      'Prefira composições com áreas livres, hierarquia evidente e no máximo 5 elementos textuais independentes. Se o conteúdo não couber, divida em outro slide em vez de reduzir a fonte ou comprimir.',
      'Imagens geradas devem ser retangulares, horizontais 16:9, sem molduras ovais, sem texto embutido, sem rostos deformados e sem elementos que cubram o conteúdo. Use imagem de fundo somente quando houver contraste e área de leitura reservada.',
      'Não misture cores de texto incompatíveis. Defina uma paleta com fundo e texto de contraste explícito; preserve leitura em projetor e exportação PDF/PPTX.',
      'Não trate ausência de dados como resultado. Se não houver números verificáveis, não crie slide chart.',
      'Quando sections estiver vazio, crie uma sequência didática original de 4 a 8 slides de desenvolvimento com base no tema e nos metadados/snippets das fontes fornecidas. Use somente afirmações sustentadas pelo tema ou pelas fontes. Quando sections existir, preserve integralmente a quantidade, a ordem, os títulos e o sentido das seções fornecidas. Cada slide de desenvolvimento deve corresponder a uma seção recebida, sem criar seções extras, sem introduzir assuntos laterais e sem trocar títulos por temas que não constem no roteiro. A IA pode propor apenas composição, hierarquia e direção visual. Os tópicos devem ser extraídos dos pontos fornecidos, não inventados. Não invente fatos. Se as fontes não sustentarem um detalhe, não o inclua. Em caso de dúvida, omita o detalhe e mantenha o conteúdo original.',
      'Para cada slide, indique também visualPrompt apenas quando uma imagem ilustrativa realmente ajudar a explicar o conceito. visualPrompt deve descrever uma imagem acadêmica específica, sem texto. Responda SOMENTE com JSON válido no formato {"slides":[{"heading":"...","keywords":["..."],"composition":"process|infographic|radial|editorial|mindmap|poster|cards|comparison|timeline|chart|agenda","visualStyle":"editorial|swiss|brutalist|cinematic|botanical|blueprint|minimal","visualPrompt":"...","chartData":[{"label":"...","value":1}]}]}. Escolha um visualStyle por slide e varie os estilos, mantendo a mesma paleta cromática e família tipográfica ao longo de toda a apresentação. chartData deve ser omitido quando não houver números explícitos.'
    ].join(' ');
    const user = JSON.stringify({ course, topic, sections, research });
    const result = await runCloudflareAI('@cf/google/gemma-4-26b-a4b-it', {
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      max_tokens: 3600,
      temperature: 0.25
    });
    const raw = String(result.response || result.choices?.[0]?.message?.content || '');
    const jsonText = raw.match(/\{[\s\S]*\}/)?.[0];
    if (!jsonText) throw new Error('A IA não retornou uma estrutura válida.');
    const parsedOutput = JSON.parse(jsonText);
    const allowed = new Set(['process','infographic','radial','editorial','mindmap','poster','cards','comparison','timeline','chart','agenda']);
    const slides = (Array.isArray(parsedOutput.slides) ? parsedOutput.slides : []).slice(0, 18).map((slide, index) => ({
      heading: cleanText(slide.heading || sections[index]?.heading || 'Tópico').slice(0, 120),
      keywords: (Array.isArray(slide.keywords) ? slide.keywords : []).map(value => cleanText(value).split(/\\s+/).slice(0, 4).join(' ').slice(0, 38)).filter(Boolean).slice(0, 5),
      composition: allowed.has(slide.composition) ? slide.composition : 'infographic',
      visualStyle: ['editorial','swiss','brutalist','cinematic','botanical','blueprint','minimal'].includes(slide.visualStyle) ? slide.visualStyle : ['editorial','swiss','cinematic','botanical','blueprint','brutalist','minimal'][index % 7],
      visualPrompt: cleanText(slide.visualPrompt || '').slice(0, 900),
      chartData: Array.isArray(slide.chartData) ? slide.chartData.slice(0, 8).map(point => ({ label: cleanText(point.label).slice(0, 60), value: Number(point.value) })).filter(point => point.label && Number.isFinite(point.value)) : undefined
    })).filter(slide => slide.heading && slide.keywords.length);
    if (!slides.length) throw new Error('A IA não conseguiu estruturar os tópicos deste arquivo.');
    res.json({ slides, model: '@cf/google/gemma-4-26b-a4b-it', provider: 'Cloudflare Workers AI' });
  } catch (error) {
    console.error('SlideCore AI compose:', error?.message || error);
    res.status(error.status || 502).json({ error: error.message || 'Não foi possível compor os slides com IA.' });
  }
});

app.post('/api/ai/variants', aiLimiter, async (req, res) => {
  const schema = z.object({
    course: z.string().trim().min(2).max(100),
    topic: z.string().trim().min(2).max(180),
    heading: z.string().trim().min(1).max(120),
    points: z.array(z.string().trim().min(1).max(260)).max(14).default([]),
    style: z.enum(['realista','formal','academico','cinematografico','editorial','animacao']).default('academico'),
    palette: z.object({ name: z.string().max(50), background: z.string().regex(/^[0-9A-Fa-f]{6}$/), accent: z.string().regex(/^[0-9A-Fa-f]{6}$/), text: z.string().regex(/^[0-9A-Fa-f]{6}$/) }),
    notes: z.string().max(1800).optional().default('')
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dados insuficientes para criar as opções visuais.' });
  try {
    const { course, topic, heading, points, style, palette, notes } = parsed.data;
    const system = [
      'Você é um estúdio de direção de arte e design de apresentações acadêmicas do SLIDECORE.',
      'Crie EXATAMENTE três propostas de slide para o mesmo tópico. Elas precisam ser radicalmente diferentes em composição, hierarquia, metáfora visual e distribuição espacial, não apenas em cor ou orientação.',
      'Todo conteúdo visível deve estar em português brasileiro. Use somente o tópico, os pontos fornecidos e as notas do cliente. Não invente fatos, estatísticas, citações ou dados.',
      'Use de 2 a 5 expressões curtas, sem parágrafos. Cada proposta deve ter título, keywords, composição dentre editorial, process, infographic, radial, mindmap, poster, cards, comparison, timeline, agenda, e visualPrompt opcional.',
      'A direção de arte escolhida pelo cliente deve orientar a proposta. Respeite a paleta exata: fundo, destaque e texto. Mantenha contraste alto e composição 16:9.',
      'As três opções devem ser distintas: (1) composição tipográfica/editorial ousada; (2) diagrama/infográfico que represente relações do conteúdo; (3) composição visual narrativa, com imagem conceitual ou estrutura espacial original. Não repetir cartões genéricos.',
      'Não use personagens conhecidos, marcas ou personagens de franquias. Em animação, crie linguagem visual original.',
      'Responda somente JSON válido no formato {"variants":[{"title":"...","keywords":["..."],"composition":"...","visualStyle":"...","visualPrompt":"...","designRationale":"..."}]} com exatamente 3 itens.'
    ].join(' ');
    const user = JSON.stringify({ course, topic, heading, points, style, palette, notes });
    const result = await runCloudflareAI('@cf/google/gemma-4-26b-a4b-it', {
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      max_tokens: 2400, temperature: 0.75
    });
    const raw = String(result.response || result.choices?.[0]?.message?.content || '');
    const jsonText = raw.match(/\{[\s\S]*\}/)?.[0];
    if (!jsonText) throw new Error('A IA não retornou as três propostas.');
    const output = JSON.parse(jsonText);
    const allowed = new Set(['editorial','process','infographic','radial','mindmap','poster','cards','comparison','timeline','agenda']);
    const variants = (Array.isArray(output.variants) ? output.variants : []).slice(0,3).map((v,i)=>({
      id: i+1,
      title: cleanText(v.title || heading).slice(0,120),
      keywords: (Array.isArray(v.keywords) ? v.keywords : points).map(x=>cleanText(x).slice(0,70)).filter(Boolean).slice(0,5),
      composition: allowed.has(v.composition) ? v.composition : ['editorial','infographic','poster'][i],
      visualStyle: ['editorial','swiss','brutalist','cinematic','botanical','blueprint','minimal'].includes(v.visualStyle) ? v.visualStyle : ['editorial','blueprint','cinematic'][i],
      visualPrompt: cleanText(v.visualPrompt || '').slice(0,900),
      designRationale: cleanText(v.designRationale || '').slice(0,180)
    })).filter(v=>v.keywords.length);
    if (variants.length !== 3) throw new Error('A IA não conseguiu criar três propostas completas. Tente novamente.');
    res.json({ variants, provider: 'Cloudflare Workers AI', model: '@cf/google/gemma-4-26b-a4b-it' });
  } catch (error) {
    console.error('SlideCore AI variants:', error?.message || error);
    res.status(error.status || 502).json({ error: error.message || 'Não foi possível criar as opções visuais.' });
  }
});

app.post('/api/ai/image', aiLimiter, async (req, res) => {
  const parsed = aiImageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Descreva a ilustração com pelo menos 12 caracteres.' });
  try {
    const prompt = [
      'Create a high-quality academic presentation illustration, landscape 16:9 composition.',
      'Visual subject: ' + parsed.data.prompt,
      parsed.data.topic ? 'Academic context: ' + parsed.data.topic : '',
      'Art direction: sophisticated editorial scientific visualization, clear focal subject, precise visual hierarchy, elegant lighting, clean background, premium university presentation aesthetic.',
      'No text, no letters, no labels, no logos, no watermark, no charts with invented data.'
    ].filter(Boolean).join(' ');
    const result = await runCloudflareAI('@cf/black-forest-labs/flux-1-schnell', { prompt, steps: 4 }, 120000);
    if (!result.image) throw new Error('O gerador não retornou uma imagem.');
    res.json({ image: 'data:image/jpeg;base64,' + result.image, provider: 'Cloudflare Workers AI', model: '@cf/black-forest-labs/flux-1-schnell' });
  } catch (error) {
    console.error('SlideCore AI image:', error?.message || error);
    res.status(error.status || 502).json({ error: error.message || 'Não foi possível gerar a imagem.' });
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
