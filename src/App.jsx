import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Sparkles, Layers3, Presentation, ShieldCheck, WandSparkles, FileDown, Plus, X, Check, ChevronRight, Scale, BookOpen, Gavel, Landmark, Search, Menu, Download, LayoutTemplate, Clock3, Zap, Trash2, Copy, Bold, Italic, Underline, Palette, Type, GraduationCap, Atom, BriefcaseBusiness, Cpu, Globe2, HeartPulse } from 'lucide-react';

const subjects = [
  { name: 'Direito Penal', detail: 'Teoria do crime, dolo, culpa e muito mais', icon: Gavel, color: 'violet', topics: ['Teoria do Crime','Dolo e Culpa','Concurso de Pessoas','Iter Criminis','Erro de Tipo e de Proibição'] },
  { name: 'Direito Constitucional', detail: 'Constituição, direitos e garantias', icon: Landmark, color: 'blue', topics: ['Direitos Fundamentais','Controle de Constitucionalidade','Organização do Estado','Poder Constituinte'] },
  { name: 'Processo Penal', detail: 'Investigação, ação penal e provas', icon: Scale, color: 'cyan', topics: ['Inquérito Policial','Ação Penal','Prisões Cautelares','Teoria Geral das Provas'] },
  { name: 'Direito Civil', detail: 'Pessoas, bens, obrigações e contratos', icon: BookOpen, color: 'pink', topics: ['Bens','Negócios Jurídicos','Obrigações','Responsabilidade Civil','Direitos Reais'] },
  { name: 'Direito Administrativo', detail: 'Administração pública e seus poderes', icon: ShieldCheck, color: 'blue', topics: ['Atos Administrativos','Poder de Polícia','Licitações e Contratos','Responsabilidade do Estado'] },
  { name: 'Teoria Geral do Direito', detail: 'Conceitos e fundamentos jurídicos', icon: Scale, color: 'cyan', topics: ['Fontes do Direito','Norma Jurídica','Hermenêutica','Relação Jurídica'] },
  { name: 'Biomedicina', detail: 'Biologia humana, diagnóstico e pesquisa laboratorial', icon: HeartPulse, color: 'green', topics: ['Respiração Celular','Hematologia','Imunologia','Biologia Molecular','Microbiologia','Análises Clínicas','Genética Humana'] },
  { name: 'Farmácia', detail: 'Medicamentos, farmacologia e cuidado em saúde', icon: HeartPulse, color: 'green', topics: ['Farmacocinética','Farmacodinâmica','Interações Medicamentosas','Tecnologia Farmacêutica','Assistência Farmacêutica','Farmacovigilância','Controle de Qualidade'] },
  { name: 'TI e Ciência da Computação', detail: 'Software, redes, dados e segurança digital', icon: Cpu, color: 'violet', topics: ['Algoritmos e Estruturas de Dados','Engenharia de Software','Banco de Dados','Redes de Computadores','Cibersegurança','Inteligência Artificial','Computação em Nuvem'] },
  { name: 'Contabilidade', detail: 'Contabilidade societária, custos, auditoria e tributos', icon: BriefcaseBusiness, color: 'gold', topics: ['Balanço Patrimonial','Demonstração do Resultado','Contabilidade de Custos','Auditoria Contábil','Perícia Contábil','Contabilidade Tributária','NBC e Pronunciamentos CPC'] },
  { name: 'Administração', detail: 'Gestão, estratégia, pessoas e operações', icon: BriefcaseBusiness, color: 'gold', topics: ['Planejamento Estratégico','Gestão de Pessoas','Gestão Financeira','Marketing','Logística','Empreendedorismo'] },
  { name: 'Enfermagem', detail: 'Assistência, saúde coletiva e práticas clínicas', icon: HeartPulse, color: 'green', topics: ['Processo de Enfermagem','Farmacologia Aplicada','Segurança do Paciente','Saúde Coletiva','Semiologia'] },
  { name: 'Nutrição', detail: 'Alimentação, metabolismo e saúde', icon: HeartPulse, color: 'green', topics: ['Metabolismo Energético','Avaliação Nutricional','Dietoterapia','Microbiota Intestinal','Nutrição Clínica'] },
  { name: 'Psicologia', detail: 'Comportamento, cognição e saúde mental', icon: BookOpen, color: 'pink', topics: ['Psicologia do Desenvolvimento','Neuropsicologia','Psicopatologia','Psicologia Social','Terapias Cognitivas'] },
  { name: 'Engenharias', detail: 'Sistemas, projetos e tecnologias aplicadas', icon: Atom, color: 'cyan', topics: ['Resistência dos Materiais','Termodinâmica','Circuitos Elétricos','Gestão de Projetos','Sistemas de Controle'] },
];

const designProfiles = {
  law: { label: 'Jurídico', accent: 'D6B36A', icon: Gavel },
  history: { label: 'História', accent: 'D49A63', icon: Landmark },
  science: { label: 'Ciência', accent: '65D9D0', icon: Atom },
  technology: { label: 'Tecnologia', accent: '9B8CFF', icon: Cpu },
  business: { label: 'Negócios', accent: 'E6B96A', icon: BriefcaseBusiness },
  health: { label: 'Saúde', accent: '70D6A0', icon: HeartPulse },
  geography: { label: 'Geografia', accent: '66BCEB', icon: Globe2 },
  humanities: { label: 'Humanidades', accent: 'D89CCB', icon: BookOpen },
  general: { label: 'Acadêmico', accent: '62CDEB', icon: GraduationCap }
};
function detectDesignProfile(course, topic) {
  const text = (String(course || '') + ' ' + String(topic || '')).toLowerCase();
  if (/direito|juríd|jurid|crime|penal|constitui|processo|lei|justiça|justica|tribunal|estado|contrato/.test(text)) return 'law';
  if (/histór|histor|guerra|revolução|revolucao|império|imperio|antiguidade|idade média|idade media/.test(text)) return 'history';
  if (/tecnolog|\bti\b|informática|informatica|inteligência artificial|inteligencia artificial|comput|programa|software|internet|robót|robot|cibernét|cibernet|dados|redes de computadores/.test(text)) return 'technology';
  if (/empresa|negócio|negocio|marketing|administra|econom|finanças|financas|empreendedor|gestão|gestao|contabil|contábil|auditoria|tribut|custos/.test(text)) return 'business';
  if (/saúde|saude|medicina|anatom|fisiolog|enferm|biomed|farmac|biolog|célula|celula|genét|genet|corpo humano|microbiolog|imunolog/.test(text)) return 'health';
  if (/física|fisica|química|quimica|matem|ciência|ciencia|pesquisa|laborat|astronom|átomo|atomo/.test(text)) return 'science';
  if (/geograf|clima|território|territorio|mapa|geopolít|geopolit|meio ambiente|ecolog/.test(text)) return 'geography';
  if (/filosof|sociolog|psicolog|literat|arte|cultura|comunica|educa|ética|etica/.test(text)) return 'humanities';
  return 'general';
}
function compactResearchText(value, max = 88) {
  const clean = String(value || '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, '').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim();
  const sentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;
  return sentence.length > max ? sentence.slice(0, max - 1).trim().replace(/[,;:]$/, '') + '…' : sentence;
}

const initialSlides = [
  { label: 'Capa', title: 'TEORIA DO CRIME', body: 'Uma análise dos elementos estruturais do conceito analítico de crime.', type: 'cover' },
  { label: 'Conceito', title: 'O que é crime?', body: 'Fato típico, ilícito e culpável. A estrutura tripartida organiza a análise jurídica da infração penal.', type: 'content' },
  { label: 'Estrutura', title: 'Os três elementos', body: 'Tipicidade • Ilicitude • Culpabilidade. Cada etapa possui requisitos próprios e conduz à próxima análise.', type: 'cards' },
];

async function extractOutlineFile(file) {
  const ext=file.name.toLowerCase().split('.').pop();
  if(['txt','md','csv'].includes(ext))return await file.text();
  if(ext==='pdf'){
    const pdfjs=await import(/* @vite-ignore */ 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
    const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;
    const pages=[];
    for(let pageNo=1;pageNo<=pdf.numPages;pageNo++){const page=await pdf.getPage(pageNo);const text=await page.getTextContent();pages.push(text.items.map(item=>item.str).join(' '));}
    return pages.join('\n');
  }
  if(ext==='docx'){
    if(!window.mammoth)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.9.0/mammoth.browser.min.js';script.onload=resolve;script.onerror=()=>reject(new Error('Não foi possível carregar o leitor DOCX.'));document.head.appendChild(script);});
    return (await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value;
  }
  throw new Error('Formato não suportado. Use PDF, DOCX, TXT ou Markdown.');
}

function App() {
  const [screen, setScreen] = useState('home');
  const [mode, setMode] = useState('pesquisa');
  const [topic, setTopic] = useState('');
  const [course, setCourse] = useState('Direito Penal');
  const [slides, setSlides] = useState(initialSlides);
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [content, setContent] = useState('');
  const [projectName, setProjectName] = useState('Minha apresentação');
  const [accent, setAccent] = useState('42D9F5');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('slidecore-token') || '');
  const [authUser, setAuthUser] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState('Preparando sua apresentação…');
  const [showBackupPrompt, setShowBackupPrompt] = useState(false);
  const [acknowledgedDataLoss, setAcknowledgedDataLoss] = useState(false);
  const [imageQuery, setImageQuery] = useState('');
  const [imageResults, setImageResults] = useState([]);
  const [imageSearching, setImageSearching] = useState(false);
  const [fontFamily, setFontFamily] = useState('Aptos');
  const selectionRange = useRef(null);
  const selectionEditorRef = useRef(null);
  const titleBoxRef = useRef(null);
  const [textColor, setTextColor] = useState('#EAF3FF');
  const [fontSize, setFontSize] = useState(15);
  const [designTheme, setDesignTheme] = useState('general');
  const [topicImages, setTopicImages] = useState([]);
  const [selectedTopicImages, setSelectedTopicImages] = useState([]);
  const [topicImageLoading, setTopicImageLoading] = useState(false);
  const [topicImageGenerating, setTopicImageGenerating] = useState(false);
  const [topicImageQuery, setTopicImageQuery] = useState('');
  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiImageLoading, setAiImageLoading] = useState(false);
  const [aiImagePrompt, setAiImagePrompt] = useState('');
  const [paletteChoice, setPaletteChoice] = useState('oceano');
  const [artStyleChoice, setArtStyleChoice] = useState('academico');
  const [workshopTopics, setWorkshopTopics] = useState([]);
  const [workshopIndex, setWorkshopIndex] = useState(0);
  const [workshopVariants, setWorkshopVariants] = useState([]);
  const [workshopSlides, setWorkshopSlides] = useState([]);
  const [workshopNotes, setWorkshopNotes] = useState('');
  const [workshopLoading, setWorkshopLoading] = useState(false);
  const palettes = {
    oceano: { name:'Oceano', background:'0B2038', accent:'42D9F5', text:'F4F7FC' },
    lavanda: { name:'Lavanda', background:'211A3A', accent:'B7A0FF', text:'F7F3FF' },
    floresta: { name:'Floresta', background:'102D29', accent:'79D7A5', text:'F1FFF7' },
    areia: { name:'Areia', background:'F1E8D8', accent:'B66A3C', text:'20242B' },
    rubi: { name:'Rubi', background:'321B29', accent:'F08AA5', text:'FFF4F6' },
    monocromatica: { name:'Monocromática', background:'17191D', accent:'D8DEE8', text:'F7F8FA' },
    solar: { name:'Solar', background:'2B2416', accent:'F4C45E', text:'FFF9E9' }
  };

  useEffect(() => { fetch('/api/ai/status').then(r => r.json()).then(data => setAiAvailable(Boolean(data.available))).catch(() => setAiAvailable(false)); }, []);

  useEffect(() => {
    if (!authToken) { setAuthUser(null); return; }
    localStorage.setItem('slidecore-token', authToken);
    fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + authToken } })
      .then(async response => { if (!response.ok) throw new Error('Sessão inválida'); return response.json(); })
      .then(data => setAuthUser(data.user))
      .catch(() => { localStorage.removeItem('slidecore-token'); setAuthToken(''); setAuthUser(null); });
  }, [authToken]);

  useEffect(() => { localStorage.removeItem('slidecore-project-v1'); }, []);

  useEffect(() => {
    const query = topic.trim();
    const imageSearchQuery = [query, course].filter(Boolean).join(' ');
    if (query.length < 2 || screen !== 'create') {
      setTopicImages([]);
      setTopicImageQuery('');
      return;
    }
    const timer = setTimeout(async () => {
      setTopicImageLoading(true);
      setTopicImageQuery(query);
      setSelectedTopicImages([]);
      try {
        const response = await fetch('/api/research/images?q=' + encodeURIComponent(imageSearchQuery));
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Falha na busca de imagens.');
        setTopicImages(data.results || []);
      } catch {
        setTopicImages([]);
      } finally {
        setTopicImageLoading(false);
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [topic, course, screen]);

  useEffect(() => {
    const discardOnExit = () => {
      setSlides([]); setContent(''); setTopic(''); setProjectName('Minha apresentação');
      localStorage.removeItem('slidecore-project-v1');
    };
    const discardOnRestore = event => { if (event.persisted) discardPresentation(); };
    window.addEventListener('pagehide', discardOnExit);
    window.addEventListener('pageshow', discardOnRestore);
    return () => {
      window.removeEventListener('pagehide', discardOnExit);
      window.removeEventListener('pageshow', discardOnRestore);
    };
  }, []);

  const current = slides[active] || slides[0];
  // Keep the live text selection while the user interacts with toolbar controls.
  useEffect(() => {
    const capture = () => {
      const selection = window.getSelection();
      if (!selection || !selection.rangeCount || selection.isCollapsed) return;
      const range = selection.getRangeAt(0);
      const node = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
      const editor = node?.closest?.('[contenteditable="true"]');
      if (!editor || !editor.closest('.slide-canvas')) return;
      selectionEditorRef.current = editor;
      selectionRange.current = { range: range.cloneRange(), slideIndex: active };
    };
    document.addEventListener('selectionchange', capture);
    return () => document.removeEventListener('selectionchange', capture);
  }, [active]);
  useEffect(() => {
    const box=titleBoxRef.current; if(!box) return;
    const canvas=box.closest('.slide-canvas'); if(!canvas) return;
    const ctx=document.createElement('canvas').getContext('2d');
    const style=getComputedStyle(box); const family=style.fontFamily; const weight=style.fontWeight;
    const available=Math.max(80,box.clientWidth*0.96);
    let size=Math.min(58,canvas.clientWidth*0.075);
    const value=(current?.title||'').replace(/[\r\n]+/g,' ').trim();
    while(size>16){ctx.font=weight+' '+size+'px '+family;if(ctx.measureText(value).width<=available)break;size-=1;}
    box.style.setProperty('font-size',size+'px','important');
  },[current?.title,active,slides.length]);
  const progress = useMemo(() => Math.round(((active + 1) / Math.max(slides.length, 1)) * 100), [active, slides.length]);
  const suggestedTopics = subjects.find(item => item.name === course)?.topics || [];
  const ThemeIcon = designProfiles[designTheme]?.icon || GraduationCap;
  const activeDesign = designProfiles[designTheme] || designProfiles.general;

  function startBuilder(selectedCourse = course) {
    setCourse(selectedCourse);
    setDesignTheme(detectDesignProfile(selectedCourse, topic));
    setScreen('create');
    setMenuOpen(false);
  }
  async function generate() {
    const title = topic.trim() || 'Fundamentos do Direito';
    if (mode === 'roteiro' && !content.trim()) { setNotice('Importe ou cole seu roteiro de tópicos antes de continuar.'); return; }
    if (!aiAvailable) { setNotice('A inteligência artificial está indisponível no momento. Tente novamente mais tarde.'); return; }
    setIsGenerating(true);
    setGenerationStage('Organizando os tópicos para a criação colaborativa…');
    setProjectName(title);
    const detectedTheme = detectDesignProfile(course, title);
    const visualProfile = designProfiles[detectedTheme];
    try {
      let prepared = [];
      if (mode === 'roteiro') {
        const lines = content.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
        const headingPattern=/^(?:\d+(?:\.\d+)*[.)]?\s*)?(INTRODUÇÃO|JUSTIFICATIVA|PROBLEMA(?: DE PESQUISA)?|HIPÓTESE(?:S)?|OBJETIVO(?:S)?(?: GERAL| ESPECÍFICOS)?|METODOLOGIA|MATERIAIS E MÉTODOS|REFERENCIAL TEÓRICO|FUNDAMENTAÇÃO TEÓRICA|REVISÃO(?: DA LITERATURA)?|RESULTADOS(?: E DISCUSSÃO)?|DISCUSSÃO|ANÁLISE(?: DOS DADOS)?|CONCLUSÃO|CONSIDERAÇÕES FINAIS|REFERÊNCIAS|CRONOGRAMA|[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9][A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 /()_-]{3,})$/i;
        let section=null;
        for(const line of lines){
          const clean=line.replace(/^[-•*▪◦]+\s*/,'').replace(/^\d+[.)]\s*/,'').trim();
          if(headingPattern.test(clean)&&!/^[-•*]/.test(line)){section={heading:clean.replace(/^\d+(?:\.\d+)*[.)]?\s*/,''),points:[]};prepared.push(section);}
          else if(section)section.points.push(clean.replace(/[.;:]$/,''));
          else {section={heading:'TÓPICOS-CHAVE',points:[clean]};prepared.push(section);}
        }
        prepared=prepared.filter(item=>item.heading&&item.points.length).slice(0,18);
      } else {
        setGenerationStage('A IA está organizando os eixos do tema…');
        const response=await fetch('/api/research/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course,topic:title})});
        const researchData=await response.json();
        if(!response.ok) throw new Error(researchData.error||'Não foi possível pesquisar o tema.');
        const responseAI=await fetch('/api/ai/compose',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
          course,topic:title,sections:[],research:[...(researchData.results||[]).slice(0,8).map(item=>({title:item.title,source:item.source,year:item.year,snippet:String(item.snippet||'').slice(0,500),url:item.url})),...(researchData.legalReferenceLibrary||[]).slice(0,4).map(item=>({title:item.title,source:'Legislação oficial · '+item.authority,snippet:item.subject+' | Referência normativa oficial. Consultar o texto integral e a redação vigente antes de utilizar dispositivos.',url:item.url,subject:item.subject}))]
        })});
        const aiData=await responseAI.json();
        if(!responseAI.ok) throw new Error(aiData.error||'Não foi possível organizar os tópicos.');
        prepared=(aiData.slides||[]).slice(0,9).map(item=>({heading:item.heading,points:item.keywords||[],composition:item.composition,visualStyle:item.visualStyle,visualPrompt:item.visualPrompt}));
        if(prepared.length<3) throw new Error('A IA retornou poucos tópicos. Tente detalhar mais o tema.');
      }
      if(!prepared.length) throw new Error('Não encontrei tópicos no roteiro. Confira o arquivo e tente novamente.');
      setWorkshopTopics(prepared);
      setWorkshopIndex(0);
      setWorkshopSlides([{label:'Capa',title:title.toUpperCase(),body:'',type:'cover',visualStyle:'cinematic',palette:{...palettes.oceano}}]);
      setWorkshopNotes('');
      setDesignTheme(detectedTheme);
      setAccent(visualProfile.accent);
      setPaletteChoice('oceano');
      setArtStyleChoice('academico');
      setGenerationStage('Preparando as três primeiras propostas…');
      setScreen('workshop');
      await requestWorkshopVariants(prepared[0],0,'', 'academico', palettes.oceano);
    } catch(error) {
      setNotice(error.message||'Não foi possível iniciar a criação colaborativa.');
    } finally {
      setIsGenerating(false);
      setGenerationStage('Preparando sua apresentação…');
    }
  }

  async function requestWorkshopVariants(item,index,notes=workshopNotes,style=artStyleChoice,palette=palettes[paletteChoice]) {
    setWorkshopLoading(true);
    try {
      const response=await fetch('/api/ai/variants',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        course,topic,heading:item.heading,points:item.points||[],style,palette,notes
      })});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'Não foi possível criar as três opções.');
      setWorkshopVariants(data.variants||[]);
      setWorkshopIndex(index);
    } catch(error) {
      setNotice(error.message||'Falha ao criar as opções. Você pode tentar novamente.');
    } finally { setWorkshopLoading(false); }
  }

  async function chooseWorkshopVariant(variant) {
    const item=workshopTopics[workshopIndex];
    if(!item||!variant) return;
    const palette=palettes[paletteChoice]||palettes.oceano;
    const slide={
      label:item.heading.slice(0,28),
      title:(variant.title||item.heading).toUpperCase(),
      body:(variant.keywords||item.points||[]).join('\n'),
      type:variant.composition||'editorial',
      visualStyle:variant.visualStyle||'editorial',
      palette:{...palette},
      designRationale:variant.designRationale||''
    };
    const next=[...workshopSlides,slide];
    setWorkshopSlides(next);
    setWorkshopNotes('');
    if(workshopIndex+1<workshopTopics.length) {
      await requestWorkshopVariants(workshopTopics[workshopIndex+1],workshopIndex+1,'',artStyleChoice,palette);
    } else {
      setSlides(next.map((s,i)=>({...s,palette:s.palette||palette})));
      setActive(0);
      setScreen('editor');
      setNotice('Apresentação construída com suas escolhas. Você pode editar os slides e acrescentar informações a qualquer momento.');
    }
  }

  function addWorkshopInformation() {
    const value=workshopNotes.trim();
    if(!value) { setNotice('Escreva a informação que deseja acrescentar antes de atualizar as propostas.'); return; }
    const item=workshopTopics[workshopIndex];
    const updated={...item,points:[...(item.points||[]),value]};
    setWorkshopTopics(items=>items.map((entry,i)=>i===workshopIndex?updated:entry));
    requestWorkshopVariants(updated,workshopIndex,value);
  }

  function finishWorkshopEarly() {
    if(workshopSlides.length<=1) { setNotice('Escolha pelo menos uma proposta antes de finalizar.'); return; }
    setSlides(workshopSlides);
    setActive(0);
    setScreen('editor');
    setNotice('Apresentação finalizada com os tópicos escolhidos até aqui. Você pode continuar adicionando slides no editor.');
  }

  async function applyChosenTopicImages(deck) {
    if (!selectedTopicImages.length) return deck;
    const illustrated = [...deck];
    const targets = deck.map((slide, index) => ({ slide, index }))
      .filter(({ slide, index }) => index > 0 && slide.type !== 'quote' && slide.type !== 'mindmap' && !slide.image)
      .slice(0, selectedTopicImages.length);
    await Promise.all(targets.map(async ({ slide, index }, position) => {
      const item = topicImages.find(image => image.page === selectedTopicImages[position]);
      if (!item || !item.thumb) return;
      try {
        const response = await fetch(item.thumb);
        if (!response.ok) return;
        const blob = await response.blob();
        if (!blob.type.startsWith('image/') || blob.size > 5000000) return;
        const image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        illustrated[index] = { ...slide, image, imageCredit: {
          title: item.title, artist: item.artist || 'Autor não identificado',
          license: item.license, page: item.page, licenseUrl: item.licenseUrl
        } };
      } catch { /* A falha ao baixar uma imagem não impede a criação dos slides. */ }
    }));
    return illustrated;
  }
  async function generateConceptualTopicImage() {
    if (!aiAvailable || topic.trim().length < 2) return;
    setTopicImageGenerating(true);
    try {
      const visualPrompt = 'Create a high-quality fictional conceptual visual for an academic presentation about "' + topic.trim() + '" in the field of ' + course + '. Show a clear visual metaphor, not a literal textbook page: dramatic cinematic still-life or editorial illustration combining relevant legal/criminal-law symbolism such as balanced scales of justice, courthouse architecture, evidence markers, restrained handcuffs, a judge gavel, silhouettes, a split visual contrast between intentional action and negligence when relevant. Sophisticated realistic editorial photography, strong composition, atmospheric directional lighting, deep navy and cool neutral tones, no text, no letters, no typography, no logos, no watermarks, no identifiable real persons, no gore, no graphic violence, horizontal 16:9.';
      const response = await fetch('/api/ai/image', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ topic:topic.trim(), prompt:visualPrompt }) });
      const data = await response.json();
      if (!response.ok || !data.image) throw new Error(data.error || 'Não foi possível gerar a imagem conceitual.');
      const item = { title:'Imagem conceitual criada por IA · '+topic.trim(), thumb:data.image, page:'generated:'+Date.now(), license:'Imagem original gerada por IA', licenseUrl:'', artist:'SLIDECORE AI', kind:'generated' };
      setTopicImages(current=>[item,...current.filter(x=>x.kind!=='generated')]);
      setSelectedTopicImages(current=>[...current.filter(x=>!String(x).startsWith('generated:')),item.page]);
    } catch(error) {
      setNotice(error.message || 'Falha ao gerar imagem conceitual.');
    } finally { setTopicImageGenerating(false); }
  }

  function toggleTopicImage(page) {
    setSelectedTopicImages(current => current.includes(page)
      ? current.filter(item => item !== page)
      : [...current, page]);
  }

  async function attachAutomaticVisuals(deck, subject) {
    const candidates = deck.map((slide, index) => ({ slide, index }))
      .filter(({ slide, index }) => index > 1 && slide.type !== 'quote' && slide.type !== 'mindmap' && !slide.image)
      .slice(0, 3);
    if (!candidates.length) return deck;
    const illustrated = [...deck];
    await Promise.all(candidates.map(async ({ slide, index }) => {
      try {
        const query = [subject, slide.title].filter(Boolean).join(' ');
        const response = await fetch('/api/research/images?q=' + encodeURIComponent(query));
        if (!response.ok) return;
        const data = await response.json();
        const item = data.results?.[0];
        if (!item?.thumb) return;
        const imageResponse = await fetch(item.thumb);
        if (!imageResponse.ok) return;
        const blob = await imageResponse.blob();
        if (!blob.type.startsWith('image/') || blob.size > 5 * 1024 * 1024) return;
        const imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        illustrated[index] = {
          ...slide, image: imageData,
          imageCredit: { title: item.title, artist: item.artist || 'Autor não identificado', license: item.license, page: item.page, licenseUrl: item.licenseUrl }
        };
      } catch { /* Ilustração é complementar; a apresentação continua sem ela. */ }
    }));
    return illustrated;
  }
  function updateSlide(key, value) {
    setSlides(items => items.map((s, i) => i === active ? { ...s, [key]: value } : s));
  }
  function startTextBoxMove(event, offsetKey) {
    if(event.button!==0) return;
    const box=event.currentTarget, rect=box.getBoundingClientRect();
    if(event.clientY-rect.top>18 || rect.right-event.clientX>34) return;
    const canvas=box.closest('.slide-canvas'); if(!canvas) return;
    const canvasRect=canvas.getBoundingClientRect(), startX=event.clientX,startY=event.clientY;
    const base=current?.[offsetKey]||{x:0,y:0};
    event.preventDefault();event.stopPropagation();
    box.setPointerCapture(event.pointerId);
    const move=ev=>{box.style.transform='translate('+((base.x+(ev.clientX-startX)/canvasRect.width*100))+'%, '+((base.y+(ev.clientY-startY)/canvasRect.height*100))+'%)';};
    const end=ev=>{
      const next={x:base.x+(ev.clientX-startX)/canvasRect.width*100,y:base.y+(ev.clientY-startY)/canvasRect.height*100};
      box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',end);box.removeEventListener('pointercancel',end);
      updateSlide(offsetKey,next);
    };
    box.addEventListener('pointermove',move);box.addEventListener('pointerup',end,{once:true});box.addEventListener('pointercancel',end,{once:true});
  }
  function addSlide() {
    const next = [...slides, { label: 'Novo slide', title: 'Novo tópico', body: 'Desenvolva sua ideia neste espaço.', type: 'content' }];
    setSlides(next); setActive(next.length - 1);
  }
  function duplicateSlide() {
    const copy = { ...slides[active], label: (slides[active]?.label || 'Slide') + ' (cópia)' };
    const next = [...slides.slice(0, active + 1), copy, ...slides.slice(active + 1)];
    setSlides(next); setActive(active + 1);
  }
  function removeSlide() {
    if (slides.length <= 1) return;
    const next = slides.filter((_, i) => i !== active);
    setSlides(next); setActive(Math.max(0, active - 1));
  }
  async function submitAuth(event) {
    event.preventDefault();
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const acceptedTerms = authMode !== 'register' || Boolean(event.currentTarget.elements.namedItem('acceptTerms')?.checked);
      if (!acceptedTerms) throw new Error('É necessário aceitar os Termos de Uso e a Política de Privacidade.');
      const payload = authMode === 'register' ? { name: authName, email: authEmail, password: authPassword, acceptedTerms } : { email: authEmail, password: authPassword };
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível autenticar.');
      setAuthToken(data.token); setAuthUser(data.user); setAuthPassword('');
      setNotice(authMode === 'register' ? 'Conta criada. Bem-vindo ao SlideCore!' : 'Login realizado com sucesso.');
    } catch (error) { setNotice(error.message || 'Falha ao conectar com a conta.'); }
  }
  async function deleteAccount() {
    if (!window.confirm('Excluir permanentemente sua conta e seus dados cadastrais? Esta ação não pode ser desfeita.')) return;
    try {
      const response = await fetch('/api/auth/me', { method: 'DELETE', headers: { Authorization: 'Bearer ' + authToken } });
      if (!response.ok && response.status !== 204) throw new Error('Não foi possível excluir a conta.');
      signOut();
      setNotice('Conta e dados cadastrais excluídos.');
    } catch (error) { setNotice(error.message); }
  }
  function signOut() {
    localStorage.removeItem('slidecore-token'); setAuthToken(''); setAuthUser(null);
    setAuthOpen(false);
    discardPresentation();
    setNotice('Você saiu da sua conta. A apresentação temporária foi descartada.');
  }

  function uploadSlideImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setNotice('Escolha uma imagem válida de até 8 MB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 1200 / image.width, 800 / image.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        updateSlide('image', canvas.toDataURL('image/jpeg', 0.74));
        setNotice('Imagem adicionada ao slide.');
        event.target.value = '';
      };
      image.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }
  async function searchFreeImages() {
    const query = imageQuery.trim() || topic.trim() || current?.title || course;
    if (!query) { setNotice('Digite o que deseja encontrar.'); return; }
    setImageSearching(true); setImageResults([]);
    try {
      const response = await fetch('/api/research/images?q=' + encodeURIComponent(query));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível pesquisar imagens.');
      setImageResults(data.results || []);
      setNotice(data.results?.length ? 'Imagens encontradas no Wikimedia Commons. Confira a licença e a atribuição antes de usar.' : 'Nenhuma imagem com licença identificada foi encontrada.');
    } catch (error) { setNotice(error.message); }
    finally { setImageSearching(false); }
  }
  async function selectFreeImage(item) {
    try {
      const response = await fetch(item.thumb);
      if (!response.ok) throw new Error('Não foi possível baixar a imagem.');
      const blob = await response.blob();
      if (!blob.type.startsWith('image/') || blob.size > 8 * 1024 * 1024) throw new Error('Imagem incompatível ou maior que 8 MB.');
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      updateSlide('image', dataUrl);
      const credit = 'Imagem: ' + item.title + '. Autor: ' + (item.artist || 'não identificado') + '. Licença: ' + item.license + '. Fonte: ' + item.page;
      updateSlide('body', [current?.body || '', credit].filter(Boolean).join('\n\n'));
      setNotice('Imagem adicionada. A atribuição e a licença foram registradas no texto do slide.');
    } catch (error) { setNotice(error.message || 'Não foi possível usar esta imagem.'); }
  }

  async function generateAIImageForCurrentSlide() {
    const prompt = aiImagePrompt.trim() || [course, topic, current?.title, (current?.body || '').split('\n').slice(0, 3).join(', ')].filter(Boolean).join(', ');
    if (prompt.length < 12) { setNotice('Descreva a imagem que deseja criar.'); return; }
    setAiImageLoading(true);
    try {
      const response = await fetch('/api/ai/image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, topic: [course, topic].filter(Boolean).join(' · ') })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível gerar a imagem.');
      updateSlide('image', data.image);
      updateSlide('imageCredit', { title: 'Imagem gerada por IA', artist: 'Cloudflare Workers AI · FLUX.1 schnell', license: 'Imagem gerada artificialmente', page: 'https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/' });
      setNotice('Ilustração criada por IA e adicionada ao slide. Revise a adequação científica antes de apresentar.');
    } catch (error) { setNotice(error.message || 'Falha na geração da imagem.'); }
    finally { setAiImageLoading(false); }
  }

  function removeSlideImage() { updateSlide('image', ''); }

  function discardPresentation() {
    setSlides([]); setActive(0); setContent(''); setTopic(''); setProjectName('Minha apresentação');
    setAccent('42D9F5'); setShowBackupPrompt(false); setAcknowledgedDataLoss(false); setScreen('home');
  }

  function exportProjectBackup(discardAfterDownload = true) {
    const data = { format: 'slidecore-project', version: 1, projectName, course, topic, accent, designTheme, slides, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'slidecore-backup-emergencia.json'; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (discardAfterDownload) {
      discardPresentation();
      setNotice('Backup exportado. A apresentação temporária foi descartada desta sessão.');
    } else {
      setNotice('Backup baixado. A apresentação continua apenas nesta sessão até a confirmação de descarte ou o encerramento.');
    }
  }
  function importProjectBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (data.format !== 'slidecore-project' || !Array.isArray(data.slides) || !data.slides.length) throw new Error('Formato inválido');
        setSlides(data.slides); setProjectName(data.projectName || 'Projeto importado'); setDesignTheme(detectDesignProfile(data.course || course, data.topic || ''));
        setCourse(data.course || 'Direito Penal'); setTopic(data.topic || '');
        setAccent(data.accent || '42D9F5'); setDesignTheme(data.designTheme || detectDesignProfile(data.course || course, data.topic || '')); setActive(0);
        setNotice('Projeto importado para esta sessão. Exporte um backup para mantê-lo.');
      } catch { setNotice('Não foi possível importar. Selecione um backup SlideCore válido.'); }
      event.target.value = '';
    };
    reader.readAsText(file);
  }

  function auditDeckBeforeExport() {
    const issues=[];
    slides.forEach((slide,index)=>{
      const title=String(slide.title||'').trim();
      const points=String(slide.body||'').split('\n').filter(Boolean);
      if(!title) issues.push('Slide '+(index+1)+': título vazio.');
      if(title.length>76) issues.push('Slide '+(index+1)+': título longo, pode comprometer a hierarquia.');
      if(points.length>6) issues.push('Slide '+(index+1)+': mais de seis linhas de conteúdo.');
      if(points.some(point=>point.length>48)) issues.push('Slide '+(index+1)+': tópico extenso, risco de corte ou fonte pequena.');
      if(slide.image && slide.type==='chart') issues.push('Slide '+(index+1)+': gráfico e imagem disputam a mesma área.');
      if(slide.type==='chart' && (!Array.isArray(slide.chartData)||slide.chartData.length<2)) issues.push('Slide '+(index+1)+': gráfico sem pelo menos dois dados verificáveis.');
    });
    const canvas=document.querySelector('.slide-canvas');
    if(canvas){
      const rect=canvas.getBoundingClientRect();
      for(const selector of ['.canvas-title','.canvas-body','.slide-image','.canvas-watermark','.canvas-footer']){
        const el=canvas.querySelector(selector); if(!el) continue;
        const box=el.getBoundingClientRect();
        if(box.width && (box.left<rect.left-1 || box.right>rect.right+1 || box.top<rect.top-1 || box.bottom>rect.bottom+1)){
          issues.push('Slide atual: elemento fora dos limites ('+selector+').');
        }
      }
    }
    return [...new Set(issues)];
  }
  function confirmDeckExport() {
    const issues=auditDeckBeforeExport();
    if(!issues.length) return true;
    return window.confirm('A revisão automática encontrou pontos que merecem conferência:\\n\\n• '+issues.slice(0,8).join('\\n• ')+'\\n\\nDeseja exportar mesmo assim?');
  }

  async function exportPDF() {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const pdfThemes = { law: '0B1C30', history: '2B2026', science: '092832', technology: '12132F', business: '18232C', health: '0D302B', geography: '0C2940', humanities: '2A1D32', general: '0B2038' };
    const pdfPalette = Array(slides.length).fill(pdfThemes[designTheme] || pdfThemes.general);
    const pdfAccent = activeDesign.accent;
    const pdfText = [244,247,252];
    slides.forEach((slide, index) => {
      const slideAccent = slide.palette?.accent || pdfAccent;
      const slideTextRgb = [0, 2, 4].map(i => parseInt((slide.palette?.text || 'F4F7FC').slice(i * 2, i * 2 + 2), 16));
      const accentRgb = [0, 2, 4].map(i => parseInt(slideAccent.slice(i * 2, i * 2 + 2), 16));
      if (index) pdf.addPage();
      const type = slide.type || 'content';
      const cover = type === 'cover';
      const pdfBg = slide.palette?.background || pdfPalette[index] || pdfThemes[designTheme] || pdfThemes.general;
      pdf.setFillColor(parseInt(pdfBg.slice(0,2),16), parseInt(pdfBg.slice(2,4),16), parseInt(pdfBg.slice(4,6),16)); pdf.rect(0, 0, pageW, pageH, 'F');
      pdf.setFillColor(...accentRgb); pdf.rect(0, 0, 10, pageH, 'F');
      pdf.setTextColor(...accentRgb); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
      pdf.text((cover ? '' : 'SLIDECORE') + '  /  ' + String(index + 1).padStart(2, '0'), 52, 54);
      pdf.setTextColor(...slideTextRgb);
      pdf.setFont(type === 'quote' ? 'times' : 'helvetica', type === 'quote' ? 'italic' : 'bold');
      pdf.setFontSize(cover ? 32 : type === 'quote' ? 21 : 19);
      const titleWidth = slide.image ? pageW - 330 : pageW - 110;
      pdf.text(pdf.splitTextToSize(slide.title || '', titleWidth), 52, cover ? 170 : 145);
      pdf.setDrawColor(...accentRgb); pdf.setLineWidth(2); pdf.line(52, 190, 104, 190);
      const bodyWidth = slide.image ? pageW - 330 : pageW - 120;
      if (type === 'cards') {
        pdf.setFillColor(14, 39, 69); pdf.roundedRect(42, 210, pageW - 84, 205, 10, 10, 'F');
      }
      if (type === 'quote') {
        pdf.setDrawColor(...accentRgb); pdf.setLineWidth(3); pdf.line(52, 218, 52, 385);
      }
      if (type === 'timeline') {
        pdf.setDrawColor(...accentRgb); pdf.setLineWidth(2); pdf.line(80, 218, pageW - 80, 218);
        [120, pageW / 2, pageW - 120].forEach(x => { pdf.setFillColor(...accentRgb); pdf.circle(x, 218, 6, 'F'); });
      }
      pdf.setTextColor(195, 209, 229);
      pdf.setFont(type === 'quote' ? 'times' : 'helvetica', type === 'quote' ? 'italic' : 'normal');
      pdf.setFontSize(type === 'timeline' ? 14 : type === 'quote' ? 19 : 15);
      const visualNodes=(slide.body||'').split('\n').filter(Boolean).slice(0,6);
      if(type==='process'||type==='agenda'){
        const gap=0.16, count=Math.max(1,visualNodes.length), w=(11.2-gap*(count-1))/count;
        visualNodes.forEach((node,i)=>{
          const x=.7+i*(w+gap), y=3.55+(i%2)*.18;
          page.addShape(pptx.ShapeType.rect,{x,y,w,h:2.05,line:{color:deckAccent,width:1.2},fill:{color:i%2?'10243B':'173957'}});
          page.addText(String(i+1).padStart(2,'0'),{x:x+.16,y:y+.15,w:w-.3,h:.48,fontFace:'Aptos Display',fontSize:25,bold:true,color:deckAccent,margin:0});
          page.addText(node,{x:x+.16,y:y+.82,w:w-.3,h:.92,fontFace:'Aptos',fontSize:13,bold:true,color:deckText,fit:'shrink',margin:.02,valign:'mid'});
          if(i<count-1)page.addText('→',{x:x+w-.02,y:y+.72,w:gap+.05,h:.3,fontSize:17,bold:true,color:deckAccent,margin:0,align:'center'});
        });
      } else if(type==='infographic'||type==='cards'){
        const cols=visualNodes.length===4?2:3, rows=Math.ceil(visualNodes.length/cols), gap=.18, w=(11.2-gap*(cols-1))/cols, h=(2.3-gap*(rows-1))/rows;
        visualNodes.forEach((node,i)=>{
          const col=i%cols,row=Math.floor(i/cols),x=.7+col*(w+gap),y=3.45+row*(h+gap);
          page.addShape(pptx.ShapeType.rect,{x,y,w,h,line:{color:deckAccent,width:i===0?2:1},fill:{color:i===0?'173957':'10243B'}});
          page.addText(String(i+1).padStart(2,'0'),{x:x+.14,y:y+.1,w:w-.28,h:.42,fontSize:22,bold:true,color:deckAccent,margin:0});
          page.addText(node,{x:x+.14,y:y+.68,w:w-.28,h:h-.8,fontSize:13,bold:true,color:deckText,fit:'shrink',margin:.02,valign:'mid'});
        });
      } else if(type==='radial'||type==='mindmap'){
        const cx=6.25,cy=4.65;
        page.addShape(pptx.ShapeType.ellipse,{x:cx-.82,y:cy-.55,w:1.64,h:1.1,line:{color:deckAccent,width:2},fill:{color:'173957'}});
        page.addText((slide.title||'TEMA').slice(0,38),{x:cx-.7,y:cy-.3,w:1.4,h:.6,fontSize:11,bold:true,color:deckText,fit:'shrink',align:'center',valign:'mid',margin:.02});
        visualNodes.forEach((node,i)=>{
          const angle=(Math.PI*2*i)/Math.max(visualNodes.length,1)-Math.PI/2;
          const x=cx+Math.cos(angle)*3.65-.92,y=cy+Math.sin(angle)*1.35-.42;
          page.addShape(pptx.ShapeType.line,{x:cx,y:cy,w:x+.92-cx,h:y+.42-cy,line:{color:deckAccent,width:1.1,transparency:15}});
          page.addShape(pptx.ShapeType.roundRect,{x,y,w:1.84,h:.84,line:{color:deckAccent,width:1},fill:{color:'10243B'}});
          page.addText(node,{x:x+.1,y:y+.1,w:1.64,h:.64,fontSize:11,bold:true,color:deckText,fit:'shrink',align:'center',valign:'mid',margin:.02});
        });
      } else if(type==='poster'||type==='editorial'){
        visualNodes.forEach((node,i)=>{
          page.addText(String(i+1).padStart(2,'0'),{x:.8,y:3.45+i*.52,w:.7,h:.42,fontSize:23,bold:true,color:deckAccent,margin:0});
          page.addText(node,{x:1.7,y:3.48+i*.52,w:9.8,h:.42,fontSize:18-i,bold:i===0,color:deckText,fit:'shrink',margin:0});
          if(i<visualNodes.length-1)page.addShape(pptx.ShapeType.line,{x:1.7,y:3.95+i*.52,w:9.4,h:0,line:{color:deckAccent,transparency:55,width:.7}});
        });
      } else if(type==='chart'&&slide.chartData?.length>=2){
        const max=Math.max(...slide.chartData.map(d=>d.value),1);
        slide.chartData.slice(0,6).forEach((d,i)=>{
          const y=3.48+i*.39,w=Math.max(.05,Math.min(6.4,Number(d.value)/max*6.4));
          page.addText(String(d.label),{x:.72,y,w:2.55,h:.25,fontSize:10,color:deckText,fit:'shrink',margin:0});
          page.addShape(pptx.ShapeType.rect,{x:3.4,y:y+.03,w:6.6,h:.18,line:{color:deckAccent,transparency:100},fill:{color:'173957'}});
          page.addShape(pptx.ShapeType.rect,{x:3.4,y:y+.03,w,h:.18,line:{color:deckAccent,transparency:100},fill:{color:deckAccent}});
          page.addText(String(d.value),{x:10.2,y,w:1.2,h:.25,fontSize:10,bold:true,color:deckText,margin:0});
        });
      } else if (type === 'mindmap') {
        const nodes = (slide.body || '').split('\n').filter(Boolean).slice(0,6);
        const cols = 3, gap = 12, boxW = (pageW - 120 - gap * 2) / cols, boxH = 76;
        nodes.forEach((node, i) => {
          const x = 52 + (i % cols) * (boxW + gap);
          const y = 230 + Math.floor(i / cols) * (boxH + 18);
          pdf.setFillColor(14, 43, 73); pdf.setDrawColor(...accentRgb);
          pdf.roundedRect(x, y, boxW, boxH, 8, 8, 'FD');
          pdf.setTextColor(230, 242, 255); pdf.setFontSize(12);
          pdf.text(pdf.splitTextToSize(node.replace(/^\d+\.\s*/, ''), boxW - 24), x + 12, y + 25);
        });
      } else if (type === 'comparison' && !slide.image) {
        const columns = (slide.body || '').split(/\n\s*\n/);
        if (columns.length > 1) {
          pdf.text(pdf.splitTextToSize(columns[0], (pageW - 150) / 2), 52, 235);
          pdf.text(pdf.splitTextToSize(columns.slice(1).join('\n\n'), (pageW - 150) / 2), pageW / 2 + 20, 235);
          pdf.setDrawColor(...accentRgb); pdf.setLineWidth(1); pdf.line(pageW / 2, 225, pageW / 2, 430);
        } else {
          pdf.text(pdf.splitTextToSize(slide.body || '', bodyWidth), 52, 235);
        }
      } else {
        pdf.text(pdf.splitTextToSize(slide.body || '', bodyWidth), 52, type === 'timeline' ? 255 : type === 'cover' ? 255 : 235);
      }
      if (slide.image) { pdf.addImage(slide.image, 'JPEG', pageW - 270, 145, 210, 160); if (slide.imageCredit) { pdf.setFontSize(6); pdf.setTextColor(150,165,184); pdf.text(pdf.splitTextToSize('Imagem: ' + slide.imageCredit.artist + ' · ' + slide.imageCredit.license, 210), pageW - 270, 315); } }
      pdf.setTextColor(129, 152, 184); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8);
      if (index === 0) { pdf.setTextColor(129,152,184); pdf.setFontSize(9); pdf.text('SLIDECORE', pageW - 125, pageH - 28); }
      pdf.text(String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0'), pageW - 95, pageH - 28);
    });
    pdf.save('slidecore-apresentacao.pdf');
    setAcknowledgedDataLoss(false);
    setShowBackupPrompt(true);
    setNotice('PDF exportado. Revise fontes e diagramação antes de apresentar.');
  }
  function chooseLayout(type) { updateSlide('type', type); }
  function rememberTextSelection() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
    const editor = container?.closest?.('[contenteditable="true"]');
    if (editor) {
      selectionEditorRef.current = editor;
      selectionRange.current = { range: range.cloneRange(), slideIndex: active };
    }
  }
  function restoreTextSelection() {
    const editor = selectionEditorRef.current;
    const selection = window.getSelection();
    const saved = selectionRange.current;
    if (!editor || !editor.isConnected || !selection || !saved || saved.slideIndex !== active || !saved.range) return false;
    try {
      editor.focus({ preventScroll: true });
      selection.removeAllRanges();
      selection.addRange(saved.range);
      return !selection.getRangeAt(0).collapsed;
    } catch {
      selectionRange.current = null;
      selectionEditorRef.current = null;
      return false;
    }
  }
  function commitContentEditable(editor, html) {
    const nodeIndex = editor?.dataset?.nodeIndex;
    if (nodeIndex !== undefined) {
      const index = Number(nodeIndex);
      const runs = [...(current?.bodyRuns || [])];
      runs[index] = html;
      const points = (current?.body || '').split('\n').filter(Boolean).map(value => value.replace(/^\d+\.\s*/, '').replace(/^[-•*]\s*/, ''));
      points[index] = editor.innerText;
      updateSlide('bodyRuns', runs);
      updateSlide('body', points.map((value,i) => (current?.type === 'mindmap' ? (i+1)+'. ' : '') + value).join('\n'));
      return;
    }
    changeBodyHtml(html);
  }
  function formatSelection(command, value = null) {
    const editor = selectionEditorRef.current;
    if (!editor || !restoreTextSelection()) { setNotice('Selecione um trecho do texto no slide antes de aplicar a formatação.'); return; }
    if (window.getSelection()?.getRangeAt(0)?.collapsed) { setNotice('Selecione um trecho do texto, não apenas o ponto de digitação.'); return; }
    document.execCommand(command, false, value);
    rememberTextSelection();
    persistFormattedEditor(editor);
  }
  function applyInlineStyle(property, value) {
    const editor = selectionEditorRef.current;
    if (!editor || !restoreTextSelection()) { setNotice('Selecione um trecho do texto no slide antes de alterar sua aparência.'); return; }
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || selection.getRangeAt(0).collapsed) { setNotice('Selecione um trecho do texto, não apenas o ponto de digitação.'); return; }
    const range = selection.getRangeAt(0);
    const wrapper = document.createElement('span');
    wrapper.style[property] = value;
    wrapper.appendChild(range.extractContents());
    range.insertNode(wrapper);
    const updated = document.createRange();
    updated.selectNodeContents(wrapper);
    selection.removeAllRanges();
    selection.addRange(updated);
    selectionRange.current = { range: updated.cloneRange(), slideIndex: active };
    persistFormattedEditor(editor);
  }
  function persistFormattedEditor(editor) {
    if (!editor) return;
    if (editor.classList.contains('canvas-title')) {
      updateSlide('titleHtml', editor.innerHTML);
      updateSlide('title', editor.innerText.replace(/[\\r\\n]+/g,' ').trim());
    } else if (editor.id === 'slide-rich-body') changeBodyHtml(editor.innerHTML);
    else if (editor.dataset.nodeIndex !== undefined) commitContentEditable(editor,editor.innerHTML);
  }
  function changeSelectedFontSize(delta) {
    const editor=selectionEditorRef.current;
    if(!editor || !restoreTextSelection()){setNotice('Selecione um trecho do texto primeiro.');return;}
    const sel=window.getSelection();
    if(!sel?.rangeCount || sel.getRangeAt(0).collapsed){setNotice('Selecione as palavras que deseja redimensionar.');return;}
    const range=sel.getRangeAt(0), wrapper=document.createElement('span');
    const parent=range.startContainer.parentElement?.closest('span');
    const size=Math.max(8,Math.min(96,(parseFloat(parent?.style.fontSize)||fontSize)+delta));
    wrapper.style.fontSize=size+'px';wrapper.appendChild(range.extractContents());range.insertNode(wrapper);
    const next=document.createRange();next.selectNodeContents(wrapper);sel.removeAllRanges();sel.addRange(next);
    selectionRange.current={range:next.cloneRange(),slideIndex:active};setFontSize(size);persistFormattedEditor(editor);
  }
  function changeBodyHtml(html) { updateSlide('bodyHtml',html); updateSlide('body',new DOMParser().parseFromString(html,'text/html').body.innerText); }

  async function exportPowerPoint() {
    const { default: pptxgen } = await import('pptxgenjs-plus');
    const pptx = new pptxgen();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'SlideCore';
    pptx.subject = topic || 'Apresentação acadêmica';
    pptx.title = projectName || topic || 'Apresentação SlideCore';
    pptx.company = 'SlideCore';
    pptx.lang = 'pt-BR';
    pptx.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos', lang: 'pt-BR' };
    const pptThemes = { law: '0B1C30', history: '2B2026', science: '092832', technology: '12132F', business: '18232C', health: '0D302B', geography: '0C2940', humanities: '2A1D32', general: '0B2038' };
    const pptPalette = Array(slides.length).fill(pptThemes[designTheme] || pptThemes.general);
    const deckAccent = activeDesign.accent;
    const deckText = 'F4F7FC';
    slides.forEach((slide, index) => {
      const slideAccent = slide.palette?.accent || deckAccent;
      const slideText = slide.palette?.text || deckText;
      const page = pptx.addSlide();
      const type = slide.type || 'content';
      const cover = type === 'cover';
      page.background = { color: slide.palette?.background || pptPalette[index] || pptThemes[designTheme] || pptThemes.general };
      page.addShape(pptx.ShapeType.rect, {
        x: 0, y: 0, w: 0.16, h: 7.5,
        line: { color: slideAccent, transparency: 100 }, fill: { color: slideAccent }
      });
      page.addText((cover ? '' : 'SLIDECORE') + '  /  ' + String(index + 1).padStart(2, '0'), {
        x: 0.65, y: 0.55, w: 11.4, h: 0.28,
        fontFace: 'Aptos', fontSize: 10, bold: true, charSpacing: 2, color: slideAccent, margin: 0
      });
      page.addText(slide.title || '', {
        x: 0.65, y: cover ? 1.65 : 1.35, w: slide.image ? 7.2 : 11.4, h: 1.65,
        fontFace: type === 'quote' ? 'Georgia' : 'Aptos',
        fontSize: cover ? 32 : type === 'quote' ? 21 : 19,
        bold: type !== 'quote', italic: type === 'quote',
        color: slideText, breakLine: false, valign: 'mid', margin: 0.02, fit: 'shrink'
      });
      page.addShape(pptx.ShapeType.line, {
        x: 0.68, y: 3.18, w: 0.72, h: 0, line: { color: slideAccent, width: 2.5 }
      });
      if (type === 'cards') {
        page.addShape(pptx.ShapeType.roundRect, {
          x: 0.55, y: 3.35, w: 11.3, h: 2.45,
          line: { color: '24496D', transparency: 25 },
          fill: { color: '0E2745', transparency: 4 }
        });
      }
      if (type === 'quote') {
        page.addShape(pptx.ShapeType.line, { x: 0.82, y: 3.45, w: 0, h: 1.85, line: { color: slideAccent, width: 3 } });
      }
      if (type === 'timeline') {
        page.addShape(pptx.ShapeType.line, { x: 0.9, y: 3.45, w: 10.5, h: 0, line: { color: slideAccent, width: 2 } });
        [2.0, 6.15, 10.3].forEach(x => page.addShape(pptx.ShapeType.ellipse, {
          x, y: 3.34, w: 0.22, h: 0.22,
          line: { color: slideAccent, transparency: 100 }, fill: { color: slideAccent }
        }));
      }
      if (slide.image) { page.addImage({ data: slide.image, x: 8.25, y: 1.55, w: 3.5, h: 3.5, transparency: 0 }); if (slide.imageCredit) page.addText('Imagem: ' + slide.imageCredit.artist + ' · ' + slide.imageCredit.license, { x: 8.25, y: 5.12, w: 3.5, h: 0.28, fontFace: 'Aptos', fontSize: 6, color: 'AAB8CA', margin: 0, fit: 'shrink' }); }
      const bodyOptions = {
        fontFace: type === 'quote' ? 'Georgia' : 'Aptos',
        fontSize: 15,
        italic: type === 'quote', color: slideText,
        breakLine: false, valign: 'top', margin: 0.02, fit: 'shrink', paraSpaceAfterPt: 10
      };
      const pdfNodes=(slide.body||'').split('\\n').filter(Boolean).slice(0,6);
      if(type==='process'||type==='agenda'){
        const gap=14,count=Math.max(1,pdfNodes.length),w=(pageW-104-gap*(count-1))/count;
        pdfNodes.forEach((node,i)=>{
          const x=52+i*(w+gap),y=230+(i%2)*12;
          pdf.setFillColor(i%2?16:23,i%2?36:57,i%2?59:87);pdf.setDrawColor(...accentRgb);pdf.setLineWidth(1.2);pdf.rect(x,y,w,175,'FD');
          pdf.setTextColor(...accentRgb);pdf.setFont('helvetica','bold');pdf.setFontSize(25);pdf.text(String(i+1).padStart(2,'0'),x+13,y+32);
          pdf.setTextColor(...pdfText);pdf.setFontSize(13);pdf.text(pdf.splitTextToSize(node,w-26),x+13,y+75);
          if(i<count-1){pdf.setFontSize(16);pdf.text('→',x+w-3,y+95);}
        });
      } else if(type==='infographic'||type==='cards'){
        const cols=pdfNodes.length===4?2:3,rows=Math.ceil(pdfNodes.length/cols),gap=12,w=(pageW-104-gap*(cols-1))/cols,h=(175-gap*(rows-1))/rows;
        pdfNodes.forEach((node,i)=>{
          const col=i%cols,row=Math.floor(i/cols),x=52+col*(w+gap),y=225+row*(h+gap);
          pdf.setFillColor(i===0?23:16,i===0?57:36,i===0?87:59);pdf.setDrawColor(...accentRgb);pdf.setLineWidth(i===0?2:1);pdf.rect(x,y,w,h,'FD');
          pdf.setTextColor(...accentRgb);pdf.setFont('helvetica','bold');pdf.setFontSize(20);pdf.text(String(i+1).padStart(2,'0'),x+12,y+27);
          pdf.setTextColor(...pdfText);pdf.setFontSize(12);pdf.text(pdf.splitTextToSize(node,w-24),x+12,y+52);
        });
      } else if(type==='radial'||type==='mindmap'){
        const cx=pageW/2,cy=330;
        pdf.setFillColor(23,57,87);pdf.setDrawColor(...accentRgb);pdf.setLineWidth(2);pdf.circle(cx,cy,42,'FD');
        pdf.setTextColor(...pdfText);pdf.setFontSize(9);pdf.text(pdf.splitTextToSize((slide.title||'TEMA').slice(0,32),65),cx,cy,{align:'center'});
        pdfNodes.forEach((node,i)=>{
          const angle=2*Math.PI*i/Math.max(pdfNodes.length,1)-Math.PI/2,x=cx+Math.cos(angle)*220,y=cy+Math.sin(angle)*100;
          pdf.setDrawColor(...accentRgb);pdf.setLineWidth(1);pdf.line(cx,cy,x,y);
          pdf.setFillColor(16,36,59);pdf.roundedRect(x-62,y-25,124,50,5,5,'FD');
          pdf.setTextColor(...pdfText);pdf.setFontSize(9);pdf.text(pdf.splitTextToSize(node,108),x,y-2,{align:'center'});
        });
      } else if(type==='poster'||type==='editorial'){
        pdfNodes.forEach((node,i)=>{
          const y=235+i*34;pdf.setTextColor(...accentRgb);pdf.setFont('helvetica','bold');pdf.setFontSize(19);pdf.text(String(i+1).padStart(2,'0'),55,y);
          pdf.setTextColor(...pdfText);pdf.setFontSize(15-i);pdf.text(pdf.splitTextToSize(node,pageW-150),110,y);
          if(i<pdfNodes.length-1){pdf.setDrawColor(...accentRgb);pdf.setLineWidth(.5);pdf.line(110,y+10,pageW-55,y+10);}
        });
      } else if(type==='chart'&&slide.chartData?.length>=2){
        const max=Math.max(...slide.chartData.map(d=>d.value),1);
        slide.chartData.slice(0,6).forEach((d,i)=>{
          const y=230+i*34,w=Math.max(3,Math.min(330,Number(d.value)/max*330));
          pdf.setTextColor(...pdfText);pdf.setFontSize(10);pdf.text(pdf.splitTextToSize(String(d.label),160),52,y+10);
          pdf.setFillColor(23,57,87);pdf.rect(220,y,350,12,'F');pdf.setFillColor(...accentRgb);pdf.rect(220,y,w,12,'F');
          pdf.setTextColor(...pdfText);pdf.text(String(d.value),590,y+10);
        });
      } else if (type === 'mindmap') {
        const nodes = (slide.body || '').split('\n').filter(Boolean).slice(0,6);
        const gapX = 0.22, gapY = 0.2, boxW = 3.55, boxH = 1.05;
        nodes.forEach((node, i) => {
          const x = 0.7 + (i % 3) * (boxW + gapX);
          const y = 3.45 + Math.floor(i / 3) * (boxH + gapY);
          page.addShape(pptx.ShapeType.roundRect, {
            x, y, w: boxW, h: boxH,
            rectRadius: 0.08,
            line: { color: slideAccent, width: 1.2 },
            fill: { color: '102F50', transparency: 4 }
          });
          page.addText(node.replace(/^\d+\.\s*/, ''), {
            x: x + 0.12, y: y + 0.12, w: boxW - 0.24, h: boxH - 0.24,
            fontFace: 'Aptos', fontSize: 13, bold: true, color: slideText,
            align: 'center', valign: 'mid', margin: 0.03, fit: 'shrink'
          });
        });
      } else if (type === 'comparison' && !slide.image) {
        const columns = (slide.body || '').split(/\n\s*\n/);
        if (columns.length > 1) {
          page.addShape(pptx.ShapeType.line, { x: 6.65, y: 3.45, w: 0, h: 2.2, line: { color: slideAccent, transparency: 25, width: 1 } });
          page.addText(columns[0], { ...bodyOptions, x: 0.68, y: 3.55, w: 5.45, h: 2.1 });
          page.addText(columns.slice(1).join('\n\n'), { ...bodyOptions, x: 6.95, y: 3.55, w: 4.8, h: 2.1 });
        } else {
          page.addText(slide.body || '', { ...bodyOptions, x: 0.68, y: 3.55, w: 10.9, h: 2.25 });
        }
      } else {
        page.addText(slide.body || '', {
          ...bodyOptions, x: type === 'quote' ? 1.0 : 0.68,
          y: type === 'timeline' ? 3.9 : 3.55,
          w: slide.image ? 7.0 : 10.9, h: 2.25
        });
      }
      if (index === 0) page.addText('SLIDECORE', { x: 10.15, y: 6.95, w: 1.8, h: 0.22, fontFace: 'Aptos', fontSize: 9, bold: true, charSpacing: 2, color: '8198B8', transparency: 28, align: 'right', margin: 0 });
      page.addText(String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0'), {
        x: 10.8, y: 7.02, w: 1.5, h: 0.18,
        fontFace: 'Aptos', fontSize: 8, color: '8198B8', align: 'right', margin: 0
      });
    });
    try {
      await pptx.writeFile({ fileName: 'slidecore-apresentacao.pptx' });
      setAcknowledgedDataLoss(false);
      setShowBackupPrompt(true);
      setNotice('PowerPoint editável exportado. Confirme a ciência para encerrar esta apresentação temporária.');
    } catch (error) {
      console.error(error);
      setNotice('Não foi possível exportar agora. Tente novamente.');
    }
  }

  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <button className="brand" onClick={() => setScreen('home')} aria-label="Ir para início">
        <span className="brand-mark"><Layers3 size={21}/></span>
        <span className="brand-word">slidecore<span className="brand-dot">.</span><small>BY BRUNO BELOTE</small></span>
      </button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#como-funciona" onClick={() => setMenuOpen(false)}>Como funciona</a>
        <a href="#temas" onClick={() => setMenuOpen(false)}>Temas</a>
        <button className="ghost-btn account-nav" onClick={()=>setAuthOpen(true)}>{authUser ? authUser.name : 'Entrar'}</button><button className="nav-cta" onClick={() => startBuilder()}>Criar apresentação <ArrowRight size={15}/></button>
      </nav>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    {screen === 'home' && <>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="pulse-dot"/> SEU RACIOCÍNIO. UMA APRESENTAÇÃO EXTRAORDINÁRIA.</div>
            <h1>Ideias brilhantes<br/>merecem <span className="gradient-text">grandes slides.</span></h1>
            <p className="hero-lead">Transforme conteúdo acadêmico em apresentações claras, elegantes e prontas para impressionar. Você traz as ideias. O SlideCore dá forma a elas.</p>
            <div className="hero-actions">
              <button className="primary-btn" onClick={() => startBuilder()}>Criar minha apresentação <ArrowRight size={18}/></button>
              <a className="text-link" href="#como-funciona">Conhecer a plataforma <ChevronRight size={16}/></a>
            </div>
            <div className="hero-proof"><div className="proof-icon"><ShieldCheck size={17}/></div><span>Liberdade para criar. Controle sobre o conteúdo.</span></div>
          </div>
          <div className="hero-visual">
            <div className="orbit orbit-a"/><div className="orbit orbit-b"/>
            <div className="float-tag tag-top"><Sparkles size={14}/> Estrutura inteligente</div>
            <div className="presentation-window">
              <div className="window-bar"><div className="window-dots"><i/><i/><i/></div><span>SLIDECORE STUDIO</span><span className="window-status"><span/> EDITANDO</span></div>
              <div className="mock-slide">
                <div className="mock-kicker">DIREITO PENAL · 01</div>
                <div className="mock-title">TEORIA<br/><b>DO CRIME.</b></div>
                <div className="mock-rule"/>
                <div className="mock-foot"><span>ESTUDO ACADÊMICO</span><span>01 / 12</span></div>
                <div className="mock-glow"/>
              </div>
              <div className="window-bottom"><span><WandSparkles size={14}/> Composição adaptativa</span><span>16:9</span></div>
            </div>
            <div className="float-tag tag-bottom"><span className="tag-check"><Check size={12}/></span> Sua apresentação, seu estilo.</div>
            <div className="mini-card"><div className="mini-card-icon"><FileDown size={17}/></div><div><b>PowerPoint editável</b><small>PowerPoint · PDF</small></div></div>
          </div>
        </section>

        <section className="metrics">
          <div><b>01</b><span>Conteúdo com propósito</span></div><div><b>02</b><span>Design que comunica</span></div><div><b>03</b><span>Liberdade para editar</span></div><div><b>∞</b><span>Possibilidades de criação</span></div>
        </section>

        <section className="section" id="como-funciona">
          <div className="section-heading"><span className="eyebrow">DO CONTEÚDO AO PALCO</span><h2>Menos tempo formatando.<br/><span className="gradient-text">Mais tempo aprendendo.</span></h2><p>Uma experiência de criação pensada para a rotina universitária.</p></div>
          <div className="feature-grid">
            <article className="feature-card"><div className="feature-icon purple"><WandSparkles/></div><span className="feature-number">01 / PESQUISA</span><h3>Crie do seu jeito</h3><p>Pesquise em bases acadêmicas abertas e encontre referências para desenvolver sua apresentação.</p></article>
            <article className="feature-card"><div className="feature-icon cyan"><LayoutTemplate/></div><span className="feature-number">02 / DESIGN</span><h3>Visual com intenção</h3><p>Layouts que se adaptam ao conteúdo, mantendo unidade visual e hierarquia para facilitar a compreensão.</p></article>
            <article className="feature-card"><div className="feature-icon blue"><Presentation/></div><span className="feature-number">03 / AUTONOMIA</span><h3>Você no controle</h3><p>Edite textos, reorganize slides e ajuste a composição antes de levar sua apresentação para a sala.</p></article>
          </div>
        </section>

        <section className="section topics-section" id="temas">
          <div className="section-heading split-heading"><div><span className="eyebrow">COMECE PELO SEU UNIVERSO</span><h2>Conhecimento jurídico,<br/><span className="gradient-text">apresentado com clareza.</span></h2></div><p>Uma biblioteca inicial de temas acadêmicos, pronta para crescer com você.</p></div>
          <div className="topic-grid">{subjects.map(({name,detail,icon:Icon,color})=><button className="topic-card" key={name} onClick={()=>startBuilder(name)}><span className={'topic-icon '+color}><Icon size={21}/></span><span className="topic-copy"><b>{name}</b><small>{detail}</small></span><ArrowRight className="topic-arrow" size={17}/></button>)}</div>
        </section>

        <section className="closing-cta"><div className="closing-orb"/><span className="eyebrow">SUA PRÓXIMA APRESENTAÇÃO COMEÇA AQUI</span><h2>Uma boa ideia merece<br/>ser bem apresentada.</h2><button className="primary-btn" onClick={()=>startBuilder()}>Começar agora <ArrowRight size={18}/></button></section>
      </main>
      <footer><div className="footer-brand">SLIDECORE <span>| BY BRUNO BELOTE</span></div><span>Construído para transformar conhecimento em comunicação.</span><nav className="footer-legal"><a href="/privacidade.html">Privacidade</a><a href="/termos.html">Termos de uso</a></nav><span>© 2026 SlideCore</span></footer>
    </>}

    {screen === 'create' && <main className="workspace create-workspace">
      <button className="back-link" onClick={()=>setScreen('home')}>← Voltar ao início</button>
      <div className="workspace-heading"><span className="eyebrow">SLIDECORE STUDIO / NOVA APRESENTAÇÃO</span><h1>Vamos dar forma<br/>à sua <span className="gradient-text">ideia.</span></h1><p>Escolha como deseja começar. Você poderá editar tudo depois.</p></div>
      <div className="create-panel">
        <div className="field-label">01 <span>ÁREA DE CONHECIMENTO</span></div>
        <div className="select-wrap"><select value={course} onChange={e=>setCourse(e.target.value)}>{['Direito Penal','Processo Penal','Direito Constitucional','Direito Civil','Direito Administrativo','Teoria Geral do Direito','Biomedicina','Farmácia','TI e Ciência da Computação','Contabilidade','Administração','Enfermagem','Nutrição','Psicologia','Engenharias','Outro curso'].map(x=><option key={x}>{x}</option>)}</select><ChevronRight size={17}/></div>
        <div className="field-label field-spaced">02 <span>QUAL É O TEMA DA APRESENTAÇÃO?</span></div>
        <input className="topic-input" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Ex.: Dolo eventual e culpa consciente"/>{suggestedTopics.length > 0 && <div className="suggested-topics"><span>SUGESTÕES DE TEMA</span><div>{suggestedTopics.map(item=><button type="button" key={item} onClick={()=>setTopic(item)}>{item}</button>)}</div></div>}
        <section className="topic-image-picker">
          <div className="topic-image-heading"><div><div className="field-label">03 <span>IMAGENS RELACIONADAS AO TEMA</span></div><p>Buscamos imagens conceituais, fotografias e símbolos visuais. Não exibimos capas de livros ou páginas de trabalhos como referência principal.</p><button type="button" className="concept-image-button" onClick={generateConceptualTopicImage} disabled={!aiAvailable||topicImageGenerating||topic.trim().length<2}>{topicImageGenerating ? <><span className="mini-spinner"/> Criando imagem conceitual…</> : <><Sparkles size={15}/> Criar imagem exclusiva com IA</>}</button></div><span className="image-search-status">{topicImageLoading ? 'Buscando…' : topicImages.length ? topicImages.length + ' opções' : 'Aguardando tema'}</span></div>
          {topicImages.length > 0 && <div className="topic-image-grid">{topicImages.slice(0,8).map(item => <button type="button" key={item.page} className={'topic-image-card ' + (selectedTopicImages.includes(item.page) ? 'chosen' : '')} onClick={()=>toggleTopicImage(item.page)} aria-pressed={selectedTopicImages.includes(item.page)}><img src={item.thumb} alt={item.title} loading="lazy"/><span className="topic-image-check">{selectedTopicImages.includes(item.page) ? <Check size={15}/> : <Plus size={15}/>}</span><span className="topic-image-caption">{item.title}</span><small>{item.kind === 'generated' ? 'Imagem original gerada por IA' : item.license} · {item.artist || 'Autor não identificado'}</small></button>)}</div>}
          {topic.trim().length >= 2 && !topicImageLoading && topicImageQuery === topic.trim() && topicImages.length === 0 && <p className="selected-image-count">Nenhuma fotografia ou ilustração adequada foi encontrada. Você pode criar uma imagem conceitual exclusiva com IA.</p>}
          {topicImages.length > 0 && <p className="selected-image-count">{selectedTopicImages.length ? selectedTopicImages.length + ' imagem(ns) selecionada(s)' : 'Nenhuma imagem selecionada. A apresentação será criada sem imagens.'}</p>}
        </section>
        <section className="studio-preferences">
          <div className="field-label field-spaced">04 <span>IDENTIDADE VISUAL DA APRESENTAÇÃO</span></div>
          <label className="preference-label">Paleta de cores</label>
          <div className="palette-picker">{Object.entries(palettes).map(([key,p])=><button type="button" key={key} className={paletteChoice===key?"palette-option active":"palette-option"} onClick={()=>setPaletteChoice(key)}><i style={{background:"#"+p.background}}/><i style={{background:"#"+p.accent}}/><i style={{background:"#"+p.text}}/><span>{p.name}</span></button>)}</div>
          <label className="preference-label">Estilo artístico</label>
          <div className="style-picker">{[["academico","Acadêmico"],["formal","Formal"],["realista","Realista"],["cinematografico","Cinematográfico"],["editorial","Editorial"],["animacao","Animação 3D familiar"]].map(([value,label])=><button type="button" key={value} className={artStyleChoice===value?"style-option active":"style-option"} onClick={()=>setArtStyleChoice(value)}>{label}</button>)}</div>
          <small className="preference-hint">Essas escolhas orientarão todas as propostas. Você poderá mudar a direção de arte durante a criação.</small>
        </section>        <div className="field-label field-spaced">05 <span>COMO VAMOS TRABALHAR O CONTEÚDO?</span></div>
        <div className="mode-options">
          <button className={mode==='pesquisa'?'mode-card selected':'mode-card'} onClick={()=>setMode('pesquisa')}><span className="mode-icon"><Sparkles/></span><b>Pesquisa na internet</b><small>Busque publicações acadêmicas e encontre caminhos para aprofundar o tema.</small><span className="radio-dot"/></button>
          <button className={mode==='roteiro'?'mode-card selected':'mode-card'} onClick={()=>setMode('roteiro')}><span className="mode-icon"><BookOpen/></span><b>Arquivo de tópicos</b><small>Envie um roteiro com INTRODUÇÃO, OBJETIVOS, METODOLOGIA, RESULTADOS e palavras-chave. O site transforma cada seção em slides visuais.</small><span className="radio-dot"/></button>
        </div>
        {mode==='roteiro' && <div className="outline-import">
          <label className="outline-upload"><input type="file" accept=".txt,.md,.csv,.pdf,.docx" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{setContent(await extractOutlineFile(file));setNotice('Arquivo carregado. Revise os tópicos antes de gerar.')}catch(error){setNotice(error.message)}}}/><span><BookOpen size={19}/> Importar roteiro PDF, DOCX, TXT ou Markdown</span><small>O arquivo é processado no navegador. Não precisa enviar o TCC completo.</small></label>
          <textarea className="content-input" value={content} onChange={e=>setContent(e.target.value)} placeholder={'INTRODUÇÃO\n• Contextualização\n• Problema de pesquisa\n\nOBJETIVOS\n• Objetivo geral\n• Objetivos específicos\n\nMETODOLOGIA\n• Tipo de pesquisa\n• Amostra\n• Procedimentos\n\nRESULTADOS\n• Principais achados\n• Gráficos e tabelas necessários'}/>
        </div>}
        <button className="primary-btn full-btn" onClick={generate} disabled={isGenerating}>{isGenerating ? 'Criando apresentação…' : 'Gerar apresentação visual'} <ArrowRight size={18}/></button>
        <p className="privacy-note"><ShieldCheck size={14}/> Você mantém o controle e poderá revisar cada informação.</p><p className="legal-note">A pesquisa consulta bases públicas (OpenAlex, Crossref e Wikipédia) e sugere buscas em portais oficiais. Os resultados não substituem a leitura das fontes originais.</p>
      </div>
    </main>}

    {isGenerating && <div className="generation-overlay" role="status" aria-live="polite"><div className="generation-dialog"><div className="generation-spinner"/><span className="eyebrow">SLIDECORE INTELLIGENCE</span><h2>Construindo sua apresentação</h2><p>{generationStage}</p><div className="generation-progress"><i/></div><small>Pesquisa · estrutura · direção de arte · recursos visuais</small></div></div>}
    {screen === 'workshop' && <main className="workshop-shell">
      <header className="workshop-header"><button className="back-link" onClick={()=>setScreen('create')}>← Configurações</button><div><span className="eyebrow">SLIDECORE STUDIO / CRIAÇÃO COLABORATIVA</span><h1>Vamos construir <span className="gradient-text">juntos.</span></h1><p>Escolha uma proposta para este tópico. Depois, a IA prepara três novas opções para o próximo.</p></div><div className="workshop-progress"><b>TÓPICO {Math.min(workshopIndex+1,workshopTopics.length)} DE {workshopTopics.length}</b><div><i style={{width:((workshopIndex+1)/Math.max(workshopTopics.length,1)*100)+'%'}}/></div></div></header>
      <section className="workshop-controls"><label>Paleta<select value={paletteChoice} onChange={e=>{setPaletteChoice(e.target.value);requestWorkshopVariants(workshopTopics[workshopIndex],workshopIndex,workshopNotes,artStyleChoice,palettes[e.target.value]);}}>{Object.entries(palettes).map(([key,p])=><option key={key} value={key}>{p.name}</option>)}</select></label><label>Direção de arte<select value={artStyleChoice} onChange={e=>{setArtStyleChoice(e.target.value);requestWorkshopVariants(workshopTopics[workshopIndex],workshopIndex,workshopNotes,e.target.value,palettes[paletteChoice]);}}>{[['academico','Acadêmico'],['formal','Formal'],['realista','Realista'],['cinematografico','Cinematográfico'],['editorial','Editorial'],['animacao','Animação 3D familiar']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></section>
      <section className="workshop-topic-heading"><span className="eyebrow">TÓPICO EM CONSTRUÇÃO</span><h2>{workshopTopics[workshopIndex]?.heading}</h2><p>{(workshopTopics[workshopIndex]?.points||[]).join(' · ')}</p></section>
      {workshopLoading ? <div className="workshop-loading"><div className="generation-spinner"/><b>A IA está criando três propostas diferentes…</b><span>Composição, hierarquia, recursos visuais e paleta escolhida.</span></div> : <div className="variant-grid">{workshopVariants.map((variant,i)=><article className={'variant-card variant-'+i} key={variant.id||i}><div className={'variant-preview preview-'+i} style={{'--preview-bg':'#'+palettes[paletteChoice].background,'--preview-accent':'#'+palettes[paletteChoice].accent,'--preview-text':'#'+palettes[paletteChoice].text}}><span className="preview-kicker">SLIDECORE / {String(workshopIndex+1).padStart(2,'0')}</span><b className="preview-title">{variant.title||workshopTopics[workshopIndex]?.heading}</b><div className="preview-art" aria-hidden="true"><i/><i/><i/><i/></div><div className="preview-keywords">{(variant.keywords||[]).slice(0,5).map((word,j)=><span key={j}>{word}</span>)}</div></div><div className="variant-info"><span className="variant-number">PROPOSTA 0{i+1}</span><h3>{variant.title}</h3><p>{variant.designRationale||'Composição visual criada para representar este tópico.'}</p><button className="primary-btn full-btn" onClick={()=>chooseWorkshopVariant(variant)}>Escolher esta proposta <Check size={16}/></button></div></article>)}</div>}
      <section className="workshop-add-info"><div><b>Quer acrescentar alguma informação?</b><p>Inclua uma observação, conceito ou dado do seu material. A IA atualizará as três propostas sem perder o contexto.</p></div><textarea value={workshopNotes} onChange={e=>setWorkshopNotes(e.target.value)} placeholder="Ex.: destaque a diferença entre dolo direto e eventual..."/><button className="ghost-btn" disabled={workshopLoading||!workshopNotes.trim()} onClick={addWorkshopInformation}><Sparkles size={15}/> Atualizar propostas</button></section>
      <footer className="workshop-footer"><span>{workshopSlides.length-1} tópico(s) já escolhido(s)</span><button className="ghost-btn" onClick={finishWorkshopEarly}>Finalizar com os tópicos escolhidos</button></footer>
    </main>}
    {screen === 'editor' && <main className="editor-shell">
      <div className="editor-top"><button className="brand compact" onClick={()=>setScreen('home')}><span className="brand-mark"><Layers3 size={18}/></span><span className="brand-word">slidecore<span className="brand-dot">.</span><small>BY BRUNO BELOTE</small></span></button><div className="editor-doc"><span className="save-indicator"/> {projectName} <small>Projeto temporário · não salvo automaticamente</small></div><div className="editor-actions"><input id="project-import" type="file" accept="application/json,.json" hidden onChange={importProjectBackup}/><button className="ghost-btn" onClick={()=>document.getElementById('project-import')?.click()}>Abrir backup</button><button className="ghost-btn" onClick={()=>exportProjectBackup(false)}>Backup</button><button className="ghost-btn" onClick={()=>setScreen('create')}>Configurações</button><button className="ghost-btn" onClick={exportPDF}><FileDown size={15}/> PDF</button><button className="primary-btn small-btn" onClick={exportPowerPoint}><Download size={15}/> PowerPoint</button></div></div>
      <div className="mobile-export-bar" aria-label="Baixar apresentação">
        <button type="button" onClick={exportPDF}><FileDown size={17}/> Baixar PDF</button>
        <button type="button" onClick={exportPowerPoint}><Download size={17}/> Baixar PowerPoint</button>
      </div>
      <div className="editor-layout">
        <aside className="slide-sidebar"><div className="sidebar-title">SLIDES <span>{slides.length}</span></div>{slides.map((s,i)=><button key={i} onClick={()=>setActive(i)} className={active===i?'slide-thumb active':'slide-thumb'}><span className="thumb-number">{String(i+1).padStart(2,'0')}</span><div className="thumb-preview"><b>{s.title}</b><i/><i/></div><small>{s.label}</small></button>)}<button className="add-slide" onClick={addSlide}><Plus size={15}/> Adicionar slide</button><button className="add-slide duplicate-slide" onClick={duplicateSlide}><Layers3 size={14}/> Duplicar atual</button></aside>
        <section className="canvas-area"><div className="canvas-toolbar"><span><span className="live-dot"/> EDITOR DE APRESENTAÇÃO</span><span>FORMATO 16:9 · {progress}% DA SEQUÊNCIA</span></div>
          <div className={'slide-canvas theme-' + designTheme + ' layout-' + (current?.type || 'content') + ' skin-0 art-' + (current?.visualStyle || ['editorial','swiss','cinematic','botanical','blueprint','brutalist','minimal'][active % 7]) + (current?.image ? ' has-image' : '')} style={{ '--slide-accent': '#' + (current?.palette?.accent || activeDesign.accent), backgroundColor: current?.palette?.background ? '#' + current.palette.background : undefined, color: current?.palette?.text ? '#' + current.palette.text : undefined }}><div className="canvas-decoration"/><div className="slide-orbit"/>{current?.image && <img className="slide-image" src={current.image} alt={'Ilustração: ' + current.title}/>} {current?.imageCredit && <a className="image-attribution" href={current.imageCredit.page} target="_blank" rel="noreferrer">{current.imageCredit.license} · créditos</a>}<div className="canvas-content"><div className="canvas-kicker">{active === 0 ? '' : 'SLIDECORE'} <span>•</span> {String(active+1).padStart(2,'0')}</div><div ref={titleBoxRef} role="textbox" aria-label="Título do slide" aria-multiline="false" tabIndex={0} contentEditable suppressContentEditableWarning className="canvas-title text-box title-text-box" onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onPointerDown={e=>startTextBoxMove(e,'titleOffset')} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault();}} onBlur={e=>{const text=e.currentTarget.innerText.replace(/[\r\n]+/g,' ').trim();updateSlide('title',text);updateSlide('titleHtml',e.currentTarget.innerHTML);}} style={{transform:current?.titleOffset?`translate(${current.titleOffset.x}%,${current.titleOffset.y}%)`:undefined}} dangerouslySetInnerHTML={{__html:current?.titleHtml || (current?.title||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}}/><div className="canvas-line"/>{(() => { const points=(current?.body||'').split('\n').filter(Boolean).map(v=>v.replace(/^\d+\.\s*/,'').replace(/^[-•*]\s*/,'')); const rich=<div id="slide-rich-body" className="canvas-body rich-body" contentEditable suppressContentEditableWarning onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onPointerDown={e=>startTextBoxMove(e,'bodyOffset')} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))changeBodyHtml(e.currentTarget.innerHTML)}} style={{transform:current?.bodyOffset?`translate(${current.bodyOffset.x}%,${current.bodyOffset.y}%)`:undefined}} dangerouslySetInnerHTML={{__html: current?.bodyHtml || (current?.body || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br/>')}}/>; if(current?.type==='timeline') return <div className="timeline-board">{points.slice(0,7).map((node,i)=><div className="timeline-entry" key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html:current?.bodyRuns?.[i]||node}}/></div>)}</div>; if(current?.type==='comparison') return <div className="comparison-board">{points.slice(0,6).map((node,i)=><div className={'comparison-side side-'+(i%2)} key={i}><span className="comparison-index">{String(i+1).padStart(2,'0')}</span><b contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html:current?.bodyRuns?.[i]||node}}/></div>)}</div>; if(current?.type==='cards') return <div className="concept-collage">{points.slice(0,5).map((node,i)=><div className={'concept-fragment fragment-'+i} key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html:current?.bodyRuns?.[i]||node}}/></div>)}</div>; if(current?.type==='chart' && current?.chartData?.length) return <div className="data-chart-board">{current.chartData.map((item,i)=>{const max=Math.max(...current.chartData.map(row=>row.value));return <div className="data-chart-row" key={i}><span>{item.label}</span><div className="data-chart-track"><i style={{width:Math.max(4,item.value/max*100)+'%'}}/></div><b>{item.value}</b></div>})}</div>; if(current?.type==='mindmap') return <div className="mindmap-board" aria-label="Mapa mental">{points.map((node,i)=><div className={'mindmap-node node-'+i} key={i}><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html: current?.bodyRuns?.[i] || node}}/></div>)}</div>; if(current?.type==='process') return <div className="process-board">{points.slice(0,6).map((node,i)=><div className="process-step" key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html: current?.bodyRuns?.[i] || node}}/></div>)}</div>; if(current?.type==='agenda') return <div className="agenda-board">{points.slice(0,8).map((node,i)=><div className="agenda-entry" key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html: current?.bodyRuns?.[i] || node.replace(/^\d+\.\s*/, '')}}/></div>)}</div>; if(current?.type==='infographic') return <div className="infographic-board">{points.slice(0,5).map((node,i)=><div className={'info-block info-'+i} key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html: current?.bodyRuns?.[i] || node}}/></div>)}</div>; if(current?.type==='radial') return <div className="radial-board"><div className="radial-core">{current?.title || 'TEMA CENTRAL'}</div>{points.slice(0,6).map((node,i)=><div className={'radial-item radial-'+i} key={i}><b>{String(i+1).padStart(2,'0')}</b><span contentEditable suppressContentEditableWarning data-node-index={i} onMouseUp={rememberTextSelection} onKeyUp={rememberTextSelection} onBlur={e=>{if(!e.relatedTarget?.closest?.('.slide-editor-tools'))commitContentEditable(e.currentTarget,e.currentTarget.innerHTML)}} dangerouslySetInnerHTML={{__html: current?.bodyRuns?.[i] || node}}/></div>)}</div>; if(current?.type==='editorial') return <div className="editorial-board"><div className="editorial-number">{String(active+1).padStart(2,'0')}</div><div className="editorial-copy">{rich}</div></div>; if(current?.type==='poster') return <div className="poster-board"><div className="poster-accent-word">{(current?.label||'IDEIA').toUpperCase()}</div>{rich}</div>; return rich; })()}<div className="canvas-watermark">SLIDECORE</div><div className="canvas-footer"><span className="slide-counter">{String(active+1).padStart(2,'0')} / {String(slides.length).padStart(2,'0')}</span></div></div></div>
          <div className="canvas-nav"><button className="ghost-btn" disabled={active===0} onClick={()=>setActive(active-1)}>Anterior</button><span>{active+1} de {slides.length}</span><button className="ghost-btn" disabled={active===slides.length-1} onClick={()=>setActive(active+1)}>Próximo <ArrowRight size={14}/></button></div>
          <section className="slide-editor-tools" aria-label="Ferramentas de edição de texto">
            <div className="slide-tools-heading"><Type size={15}/> <b>Editar texto e elementos</b><small>Selecione um trecho do texto para aplicar a formatação.</small></div>
            <div className="format-toolbar">
              <select aria-label="Fonte do texto" value={fontFamily} onMouseDown={rememberTextSelection} onChange={e=>{setFontFamily(e.target.value);applyInlineStyle('fontFamily',e.target.value)}}>
                {['Aptos','Arial','Georgia','Times New Roman','Verdana','Trebuchet MS','Courier New'].map(font=><option key={font} value={font}>{font}</option>)}
              </select>
              <button type="button" title="Diminuir tamanho" aria-label="Diminuir tamanho" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>changeSelectedFontSize(-2)}>A−</button>
              <select aria-label="Tamanho do texto" value={fontSize} onMouseDown={rememberTextSelection} onChange={e=>{setFontSize(Number(e.target.value));applyInlineStyle('fontSize',e.target.value+'px')}}>
                {[8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,36,40,48,56,64,72,80,96].map(size=><option key={size} value={size}>{size}px</option>)}
              </select>
              <button type="button" title="Aumentar tamanho" aria-label="Aumentar tamanho" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>changeSelectedFontSize(2)}>A+</button>
              <button type="button" title="Negrito" aria-label="Negrito" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>formatSelection('bold')}><Bold size={15}/></button>
              <button type="button" title="Itálico" aria-label="Itálico" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>formatSelection('italic')}><Italic size={15}/></button>
              <button type="button" title="Sublinhado" aria-label="Sublinhado" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>formatSelection('underline')}><Underline size={15}/></button>
              <label title="Cor do texto" aria-label="Cor do texto"><Palette size={15}/><input type="color" value={textColor} onMouseDown={rememberTextSelection} onChange={e=>{setTextColor(e.target.value);applyInlineStyle('color',e.target.value)}}/></label>
              <button type="button" title="Lista com marcadores" aria-label="Lista com marcadores" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>formatSelection('insertUnorderedList')}><span>•≡</span></button>
              <button type="button" title="Lista numerada" aria-label="Lista numerada" onMouseDown={e=>{rememberTextSelection();e.preventDefault()}} onClick={()=>formatSelection('insertOrderedList')}><span>1≡</span></button>
            </div>
            <div className="visual-library"><span className="visual-library-title">Ícones e elementos rápidos</span><div className="visual-library-items">
              {['⚖️','📚','🔍','⚖','🏛️','📌','💡','⭐','✓','✦','➜','→','●','◆','▲','⬟','🧬','🫀','🧠','🔬','🦠','⚛️','🌍','📊','📈','🧪','💻','🤖','🏢','👥','🗓️','⏳'].map((symbol,i)=><button type="button" key={i} title={'Inserir '+symbol} onMouseDown={e=>e.preventDefault()} onClick={()=>{const editor=selectionEditorRef.current||document.getElementById('slide-rich-body');if(!editor||!restoreTextSelection()){setNotice('Selecione um ponto ou trecho do texto no slide para inserir o elemento.');return;}document.execCommand('insertText',false,symbol+' ');rememberTextSelection()}}>{symbol}</button>)}
            </div><small>Toque em um elemento para inseri-lo no texto do slide. Você também pode copiar e colar imagens no editor.</small></div>
          </section>
        </section>
        <aside className="properties-panel"><div className="sidebar-title">PROPRIEDADES</div><div className="property-group"><label>Nome do projeto</label><input value={projectName} onChange={e=>setProjectName(e.target.value)}/></div><div className="property-group"><label>Identificação do slide</label><input value={current?.label || ''} onChange={e=>updateSlide('label',e.target.value)}/></div><div className="property-group image-tools"><label>Imagem do slide</label><input id="slide-image-input" type="file" accept="image/*" hidden onChange={uploadSlideImage}/><button className="ghost-btn" onClick={()=>document.getElementById('slide-image-input')?.click()}><FileDown size={13}/> Enviar imagem</button><div className="ai-image-generator"><input aria-label="Descrição da imagem com IA" placeholder={aiAvailable?'Descreva a ilustração científica ou visual...':'Configure a IA no Render para gerar imagens'} value={aiImagePrompt} onChange={e=>setAiImagePrompt(e.target.value)} disabled={!aiAvailable}/><button className="ghost-btn" onClick={generateAIImageForCurrentSlide} disabled={!aiAvailable||aiImageLoading}><Sparkles size={13}/>{aiImageLoading?'Gerando...':'Gerar imagem com IA'}</button></div><div className="free-image-search"><input aria-label="Pesquisar imagens livres" placeholder="Pesquisar imagem..." value={imageQuery} onChange={e=>setImageQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&searchFreeImages()}/><button className="ghost-btn" disabled={imageSearching} onClick={searchFreeImages}><Search size={13}/>{imageSearching?'Buscando...':'Buscar imagens livres'}</button></div>{imageResults.length>0&&<div className="free-image-results">{imageResults.map(item=><button key={item.page} title={item.title} onClick={()=>selectFreeImage(item)}><img src={item.thumb} alt={item.title}/><span>{item.title}</span><small>{item.license} · {item.artist||'Autor não identificado'}</small></button>)}</div>}{current?.image && <button className="remove-image-btn" onClick={removeSlideImage}>Remover imagem</button>}<small>Pesquisa no Wikimedia Commons, com licença identificada. Algumas imagens exigem atribuição ou compartilhamento pela mesma licença. Consulte a página original.</small></div><div className="property-group"><label>Cor de destaque</label><div className="accent-options">{['42D9F5','6D8CFF','C084FC','F59E0B','4ADE80'].map(c=><button key={c} aria-label={'Cor '+c} title={'#'+c} style={{background:'#'+c}} className={accent===c?'accent-selected':''} onClick={()=>setAccent(c)}/>)}</div></div><div className="property-group"><label>Ordem do slide</label><div className="order-control"><button disabled={active===0} onClick={()=>{const n=[...slides];[n[active-1],n[active]]=[n[active],n[active-1]];setSlides(n);setActive(active-1)}}>↑</button><span>{active+1}</span><button disabled={active===slides.length-1} onClick={()=>{const n=[...slides];[n[active+1],n[active]]=[n[active],n[active+1]];setSlides(n);setActive(active+1)}}>↓</button></div></div><button className="delete-slide" onClick={removeSlide}><X size={14}/> Excluir slide</button></aside>
      </div>
    </main>}
    {showBackupPrompt && <div className="modal-backdrop">
      <section className="account-modal backup-modal" role="dialog" aria-modal="true" aria-labelledby="backup-title">
        <span className="eyebrow">CONFIRMAÇÃO OBRIGATÓRIA</span>
        <h2 id="backup-title">Seu projeto será apagado.</h2>
        <p className="account-welcome">O download dos slides foi concluído. Esta apresentação existe apenas durante a sessão e não será salva automaticamente. Ao encerrar a sessão ou fechar o site, os slides e as alterações não salvas serão perdidos. Para reutilizar ou editar o projeto depois, baixe agora uma cópia de segurança (.json).</p>
        <label className="backup-acknowledgement">
          <input type="checkbox" checked={acknowledgedDataLoss} onChange={e=>setAcknowledgedDataLoss(e.target.checked)} />
          <span>Confirmo que li e estou ciente de que meus slides e alterações não salvas serão apagados quando eu encerrar a sessão ou fechar o site.</span>
        </label>
        <button className="primary-btn full-btn" disabled={!acknowledgedDataLoss} onClick={exportProjectBackup}><Download size={16}/> Confirmar ciência e baixar backup</button>
        <button className="account-switch" disabled={!acknowledgedDataLoss} onClick={()=>{discardPresentation();setNotice('Ciência confirmada. A apresentação temporária foi descartada.')}}>Confirmar ciência e continuar sem backup</button>
        <p className="account-footnote">O backup preserva textos, layouts, cores e imagens. Guarde o arquivo em local seguro.</p>
      </section>
    </div>}
    {authOpen && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false);}}>
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="modal-close" onClick={()=>setAuthOpen(false)} aria-label="Fechar"><X size={18}/></button>
        <span className="eyebrow">SLIDECORE ACCOUNT</span>
        <h2 id="account-title">{authUser ? 'Sua conta' : authMode==='register' ? 'Crie sua conta' : 'Entre no SlideCore'}</h2>
        {authUser ? <>
          <p className="account-welcome">Olá, {authUser.name}. Sua conta mantém apenas seus dados cadastrais. As apresentações são temporárias e não ficam armazenadas na plataforma.</p>
          <div className="account-danger-actions"><button className="ghost-btn signout-btn" onClick={signOut}>Sair da conta</button><button className="delete-account-btn" onClick={deleteAccount}>Excluir conta</button></div>
        </> : <>
          <form className="account-form" onSubmit={submitAuth}>
            {authMode==='register' && <label>Seu nome<input required minLength="2" maxLength="80" value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Como podemos chamar você?"/></label>}
            <label>E-mail<input required type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="voce@email.com"/></label>
            <label>Senha<input required type="password" minLength={authMode==='register'?10:1} maxLength="128" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder={authMode==='register'?'Mínimo de 10 caracteres':'Sua senha'}/></label>
            {authMode==='register' && <label className="terms-acceptance"><input type="checkbox" name="acceptTerms" required/> <span>Li e aceito os <a href="/termos.html" target="_blank" rel="noreferrer">Termos de Uso</a> e a <a href="/privacidade.html" target="_blank" rel="noreferrer">Política de Privacidade</a>.</span></label>}
            <button className="primary-btn full-btn" type="submit">{authMode==='register'?'Criar conta':'Entrar'} <ArrowRight size={16}/></button>
          </form>
          <button className="account-switch" onClick={()=>setAuthMode(authMode==='register'?'login':'register')}>{authMode==='register'?'Já tenho uma conta. Entrar':'Ainda não tem conta? Criar gratuitamente'}</button>
          <p className="account-footnote">A conta é opcional e serve apenas para identificação e acesso. Nenhum slide ou apresentação é salvo na sua conta. O ambiente inicial usa banco gratuito temporário: os dados cadastrais podem ficar indisponíveis após 30 dias se não houver migração.</p>
        </>}
      </section>
    </div>}
    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
  </div>;
}

export default App;