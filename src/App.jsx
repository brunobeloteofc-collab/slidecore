import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Sparkles, Layers3, Presentation, ShieldCheck, WandSparkles, FileDown, Plus, X, Check, ChevronRight, Scale, BookOpen, Gavel, Landmark, Search, Menu, Download, LayoutTemplate, Clock3, Zap, Trash2, Copy } from 'lucide-react';

const subjects = [
  { name: 'Direito Penal', detail: 'Teoria do crime, dolo, culpa e muito mais', icon: Gavel, color: 'violet', topics: ['Teoria do Crime','Dolo e Culpa','Concurso de Pessoas','Iter Criminis','Erro de Tipo e de Proibição'] },
  { name: 'Direito Constitucional', detail: 'Constituição, direitos e garantias', icon: Landmark, color: 'blue', topics: ['Direitos Fundamentais','Controle de Constitucionalidade','Organização do Estado','Poder Constituinte'] },
  { name: 'Processo Penal', detail: 'Investigação, ação penal e provas', icon: Scale, color: 'cyan', topics: ['Inquérito Policial','Ação Penal','Prisões Cautelares','Teoria Geral das Provas'] },
  { name: 'Direito Civil', detail: 'Pessoas, bens, obrigações e contratos', icon: BookOpen, color: 'pink', topics: ['Bens','Negócios Jurídicos','Obrigações','Responsabilidade Civil','Direitos Reais'] },
  { name: 'Direito Administrativo', detail: 'Administração pública e seus poderes', icon: ShieldCheck, color: 'blue', topics: ['Atos Administrativos','Poder de Polícia','Licitações e Contratos','Responsabilidade do Estado'] },
  { name: 'Teoria Geral do Direito', detail: 'Conceitos e fundamentos jurídicos', icon: Scale, color: 'cyan', topics: ['Fontes do Direito','Norma Jurídica','Hermenêutica','Relação Jurídica'] },
];
const initialSlides = [
  { label: 'Capa', title: 'TEORIA DO CRIME', body: 'Uma análise dos elementos estruturais do conceito analítico de crime.', type: 'cover' },
  { label: 'Conceito', title: 'O que é crime?', body: 'Fato típico, ilícito e culpável. A estrutura tripartida organiza a análise jurídica da infração penal.', type: 'content' },
  { label: 'Estrutura', title: 'Os três elementos', body: 'Tipicidade • Ilicitude • Culpabilidade. Cada etapa possui requisitos próprios e conduz à próxima análise.', type: 'cards' },
];

function App() {
  const [screen, setScreen] = useState('home');
  const [mode, setMode] = useState('assistida');
  const [topic, setTopic] = useState(() => { try { return JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}').topic || ''; } catch { return ''; } });
  const [course, setCourse] = useState(() => { try { return JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}').course || 'Direito Penal'; } catch { return 'Direito Penal'; } });
  const [slides, setSlides] = useState(() => { try { const saved = localStorage.getItem('slidecore-project-v1'); return saved ? JSON.parse(saved).slides || initialSlides : initialSlides; } catch { return initialSlides; } });
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [content, setContent] = useState('');
  const [projectName, setProjectName] = useState(() => { try { return JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}').projectName || 'Minha apresentação'; } catch { return 'Minha apresentação'; } });
  const [accent, setAccent] = useState(() => { try { return JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}').accent || '42D9F5'; } catch { return '42D9F5'; } });
  const [savedAt, setSavedAt] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('slidecore-token') || '');
  const [authUser, setAuthUser] = useState(null);
  const [cloudProjects, setCloudProjects] = useState([]);
  const [cloudProjectId, setCloudProjectId] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  useEffect(() => {
    if (!authToken) { setAuthUser(null); return; }
    localStorage.setItem('slidecore-token', authToken);
    fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + authToken } })
      .then(async response => { if (!response.ok) throw new Error('Sessão inválida'); return response.json(); })
      .then(data => setAuthUser(data.user))
      .catch(() => { localStorage.removeItem('slidecore-token'); setAuthToken(''); setAuthUser(null); });
  }, [authToken]);

  useEffect(() => {
    try {
      localStorage.setItem('slidecore-project-v1', JSON.stringify({ slides, course, topic, projectName, accent, active, updatedAt: new Date().toISOString() }));
      setSavedAt(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    } catch (error) { console.warn('Não foi possível salvar o rascunho local.', error); }
  }, [slides, course, topic, projectName, accent, active]);

  const current = slides[active] || slides[0];
  const progress = useMemo(() => Math.round(((active + 1) / Math.max(slides.length, 1)) * 100), [active, slides.length]);
  const suggestedTopics = subjects.find(item => item.name === course)?.topics || [];

  function resumeProject() {
    try {
      const saved = JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}');
      if (saved.slides?.length) {
        setSlides(saved.slides);
        setCloudProjectId('');
        setCourse(saved.course || 'Direito Penal');
        setTopic(saved.topic || '');
        setProjectName(saved.projectName || 'Minha apresentação');
        setAccent(saved.accent || '42D9F5');
        setActive(Math.min(saved.active || 0, saved.slides.length - 1));
        setScreen('editor');
        return;
      }
    } catch (error) { console.warn(error); }
    setNotice('Ainda não há um projeto salvo neste dispositivo.');
  }

  function startBuilder(selectedCourse = course) {
    setCloudProjectId('');
    setCourse(selectedCourse);
    setScreen('create');
    setMenuOpen(false);
  }
  async function generate() {
    const title = topic.trim() || 'Fundamentos do Direito';
    if (mode === 'meu-conteudo' && !content.trim()) {
      setNotice('Cole seu conteúdo antes de solicitar a organização.');
      return;
    }
    setIsGenerating(true);
    setCloudProjectId('');
    setProjectName(title);
    try {
      const response = await fetch('/api/ai/structure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, topic: title, mode, content, slideCount: 7 })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Assistência por IA indisponível.');
      setSlides(data.presentation.slides);
      setProjectName(data.presentation.title || title);
      setNotice('Estrutura criada com assistência de IA. Revise o conteúdo antes de apresentar.');
    } catch (error) {
      setSlides([
        { label: 'Capa', title: title.toUpperCase(), body: course + '  /  APRESENTAÇÃO ACADÊMICA', type: 'cover' },
        { label: 'Introdução', title: 'Contextualização', body: content.trim() || 'Apresente aqui o contexto, a relevância e os conceitos essenciais do tema. Desenvolva e revise este conteúdo.', type: 'content' },
        { label: 'Desenvolvimento', title: 'Pontos fundamentais', body: 'Organize os principais conceitos, fundamentos legais e posições doutrinárias em uma sequência lógica e objetiva. Verifique as referências em fontes confiáveis.', type: 'cards' },
        { label: 'Conclusão', title: 'Síntese e reflexão', body: 'Retome a questão central, destaque os aprendizados e apresente uma conclusão fundamentada.', type: 'content' },
      ]);
      setNotice(error.message + ' Foi criada uma estrutura inicial editável, sem geração por IA.');
    } finally {
      setActive(0);
      setScreen('editor');
      setIsGenerating(false);
    }
  }
  function updateSlide(key, value) {
    setSlides(items => items.map((s, i) => i === active ? { ...s, [key]: value } : s));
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
      const payload = authMode === 'register' ? { name: authName, email: authEmail, password: authPassword } : { email: authEmail, password: authPassword };
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível autenticar.');
      setAuthToken(data.token); setAuthUser(data.user); setAuthPassword('');
      setNotice(authMode === 'register' ? 'Conta criada. Bem-vindo ao SlideCore!' : 'Login realizado com sucesso.');
      loadCloudProjects(data.token);
    } catch (error) { setNotice(error.message || 'Falha ao conectar com a conta.'); }
  }
  async function loadCloudProjects(token = authToken) {
    if (!token) return;
    try {
      const response = await fetch('/api/projects', { headers: { Authorization: 'Bearer ' + token } });
      const data = await response.json();
      if (response.ok) setCloudProjects(data.projects || []);
    } catch { setNotice('Não foi possível carregar os projetos da nuvem.'); }
  }
  async function saveToCloud() {
    if (!authToken) { setAuthOpen(true); return; }
    try {
      const payload = { title: projectName || 'Minha apresentação', course, topic, accent, slides };
      const response = await fetch(cloudProjectId ? '/api/projects/' + cloudProjectId : '/api/projects', {
        method: cloudProjectId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + authToken },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Falha ao salvar.');
      setCloudProjectId(data.project.id);
      await loadCloudProjects();
      setNotice('Projeto sincronizado com sua conta.');
    } catch (error) { setNotice(error.message || 'Não foi possível sincronizar.'); }
  }
  async function openCloudProject(id) {
    try {
      const response = await fetch('/api/projects/' + id, { headers: { Authorization: 'Bearer ' + authToken } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Projeto indisponível.');
      const project = data.project;
      setSlides(project.slides); setProjectName(project.title); setCourse(project.course);
      setTopic(project.topic || ''); setAccent(project.accent || '42D9F5');
      setCloudProjectId(project.id); setActive(0); setScreen('editor'); setAuthOpen(false);
    } catch (error) { setNotice(error.message); }
  }
  async function duplicateCloudProject(id) {
    try {
      const currentResponse = await fetch('/api/projects/' + id, { headers: { Authorization: 'Bearer ' + authToken } });
      const currentData = await currentResponse.json();
      if (!currentResponse.ok) throw new Error(currentData.error || 'Projeto indisponível.');
      const original = currentData.project;
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + authToken },
        body: JSON.stringify({ title: original.title + ' (cópia)', course: original.course, topic: original.topic, accent: original.accent, slides: original.slides })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível duplicar.');
      await loadCloudProjects();
      setNotice('Cópia criada na sua biblioteca.');
    } catch (error) { setNotice(error.message); }
  }
  async function deleteCloudProject(id) {
    if (!window.confirm('Excluir este projeto da nuvem? Esta ação não pode ser desfeita.')) return;
    try {
      const response = await fetch('/api/projects/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + authToken } });
      if (!response.ok && response.status !== 204) throw new Error('Não foi possível excluir o projeto.');
      setCloudProjects(items => items.filter(project => project.id !== id));
      if (cloudProjectId === id) setCloudProjectId('');
      setNotice('Projeto excluído da nuvem.');
    } catch (error) { setNotice(error.message); }
  }
  async function deleteAccount() {
    if (!window.confirm('Excluir permanentemente sua conta e todos os projetos sincronizados? Esta ação não pode ser desfeita.')) return;
    try {
      const response = await fetch('/api/auth/me', { method: 'DELETE', headers: { Authorization: 'Bearer ' + authToken } });
      if (!response.ok && response.status !== 204) throw new Error('Não foi possível excluir a conta.');
      signOut();
      setNotice('Conta e projetos em nuvem excluídos.');
    } catch (error) { setNotice(error.message); }
  }
  function signOut() {
    localStorage.removeItem('slidecore-token'); setAuthToken(''); setAuthUser(null);
    setCloudProjects([]); setCloudProjectId(''); setAuthOpen(false);
    setNotice('Você saiu da sua conta. O rascunho local continua neste dispositivo.');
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
  async function generateSlideImage() {
    setIsGeneratingImage(true);
    try {
      const prompt = [course, topic, current?.title, current?.body].filter(Boolean).join('. ').slice(0, 580);
      const response = await fetch('/api/ai/image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível gerar a imagem.');
      updateSlide('image', data.image);
      setNotice('Ilustração criada e adicionada ao slide.');
    } catch (error) { setNotice(error.message || 'Falha na geração da imagem.'); }
    finally { setIsGeneratingImage(false); }
  }
  function removeSlideImage() { updateSlide('image', ''); }

  function exportProjectBackup() {
    const data = { format: 'slidecore-project', version: 1, projectName, course, topic, accent, slides, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'slidecore-projeto.json'; a.click();
    URL.revokeObjectURL(url);
    setNotice('Cópia de segurança do projeto exportada.');
  }
  function importProjectBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (data.format !== 'slidecore-project' || !Array.isArray(data.slides) || !data.slides.length) throw new Error('Formato inválido');
        setSlides(data.slides); setCloudProjectId(''); setProjectName(data.projectName || 'Projeto importado');
        setCourse(data.course || 'Direito Penal'); setTopic(data.topic || '');
        setAccent(data.accent || '42D9F5'); setActive(0);
        setNotice('Projeto importado e salvo neste dispositivo.');
      } catch { setNotice('Não foi possível importar. Selecione um backup SlideCore válido.'); }
      event.target.value = '';
    };
    reader.readAsText(file);
  }

  async function exportPDF() {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    slides.forEach((slide, index) => {
      if (index) pdf.addPage();
      const type = slide.type || 'content';
      const cover = type === 'cover';
      pdf.setFillColor(7, 18, 37); pdf.rect(0, 0, pageW, pageH, 'F');
      pdf.setFillColor(66, 217, 245); pdf.rect(0, 0, 10, pageH, 'F');
      pdf.setTextColor(105, 221, 242); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
      pdf.text(course.toUpperCase() + '  /  ' + String(index + 1).padStart(2, '0'), 52, 54);
      pdf.setTextColor(243, 247, 255);
      pdf.setFont(type === 'quote' ? 'times' : 'helvetica', type === 'quote' ? 'italic' : 'bold');
      pdf.setFontSize(cover ? 38 : type === 'quote' ? 28 : 30);
      const titleWidth = slide.image ? pageW - 330 : pageW - 110;
      pdf.text(pdf.splitTextToSize(slide.title || '', titleWidth), 52, cover ? 170 : 145);
      pdf.setDrawColor(66, 217, 245); pdf.setLineWidth(2); pdf.line(52, 190, 104, 190);
      const bodyWidth = slide.image ? pageW - 330 : pageW - 120;
      if (type === 'cards') {
        pdf.setFillColor(14, 39, 69); pdf.roundedRect(42, 210, pageW - 84, 205, 10, 10, 'F');
      }
      if (type === 'quote') {
        pdf.setDrawColor(66, 217, 245); pdf.setLineWidth(3); pdf.line(52, 218, 52, 385);
      }
      if (type === 'timeline') {
        pdf.setDrawColor(66, 217, 245); pdf.setLineWidth(2); pdf.line(80, 218, pageW - 80, 218);
        [120, pageW / 2, pageW - 120].forEach(x => { pdf.setFillColor(66, 217, 245); pdf.circle(x, 218, 6, 'F'); });
      }
      pdf.setTextColor(195, 209, 229);
      pdf.setFont(type === 'quote' ? 'times' : 'helvetica', type === 'quote' ? 'italic' : 'normal');
      pdf.setFontSize(type === 'timeline' ? 15 : type === 'quote' ? 22 : 18);
      if (type === 'comparison' && !slide.image) {
        const columns = (slide.body || '').split(/\n\s*\n/);
        if (columns.length > 1) {
          pdf.text(pdf.splitTextToSize(columns[0], (pageW - 150) / 2), 52, 235);
          pdf.text(pdf.splitTextToSize(columns.slice(1).join('\n\n'), (pageW - 150) / 2), pageW / 2 + 20, 235);
          pdf.setDrawColor(66, 217, 245); pdf.setLineWidth(1); pdf.line(pageW / 2, 225, pageW / 2, 430);
        } else {
          pdf.text(pdf.splitTextToSize(slide.body || '', bodyWidth), 52, 235);
        }
      } else {
        pdf.text(pdf.splitTextToSize(slide.body || '', bodyWidth), 52, type === 'timeline' ? 255 : type === 'cover' ? 255 : 235);
      }
      if (slide.image) pdf.addImage(slide.image, 'JPEG', pageW - 270, 145, 210, 160);
      pdf.setTextColor(129, 152, 184); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8);
      pdf.text('SLIDECORE  |  BY BRUNO BELOTE', 52, pageH - 28);
      pdf.text(String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0'), pageW - 95, pageH - 28);
    });
    pdf.save('slidecore-apresentacao.pdf');
    setNotice('PDF exportado. Revise fontes e diagramação antes de apresentar.');
  }
  function chooseLayout(type) { updateSlide('type', type); }

  async function exportPowerPoint() {
    const { default: pptxgen } = await import('pptxgenjs-plus');
    const pptx = new pptxgen();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'SlideCore | By Bruno Belote';
    pptx.subject = topic || 'Apresentação acadêmica';
    pptx.title = projectName || topic || 'Apresentação SlideCore';
    pptx.company = 'SlideCore';
    pptx.lang = 'pt-BR';
    pptx.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos', lang: 'pt-BR' };
    slides.forEach((slide, index) => {
      const page = pptx.addSlide();
      const type = slide.type || 'content';
      const cover = type === 'cover';
      page.background = { color: '071225' };
      page.addShape(pptx.ShapeType.rect, {
        x: 0, y: 0, w: 0.16, h: 7.5,
        line: { color: accent, transparency: 100 }, fill: { color: accent }
      });
      page.addText(course.toUpperCase() + '  /  ' + String(index + 1).padStart(2, '0'), {
        x: 0.65, y: 0.55, w: 11.4, h: 0.28,
        fontFace: 'Aptos', fontSize: 10, bold: true, charSpacing: 2, color: accent, margin: 0
      });
      page.addText(slide.title || '', {
        x: 0.65, y: cover ? 1.65 : 1.35, w: slide.image ? 7.2 : 11.4, h: 1.65,
        fontFace: type === 'quote' ? 'Georgia' : 'Aptos Display',
        fontSize: cover ? 38 : type === 'quote' ? 28 : 30,
        bold: type !== 'quote', italic: type === 'quote',
        color: 'F3F7FF', breakLine: false, valign: 'mid', margin: 0.02, fit: 'shrink'
      });
      page.addShape(pptx.ShapeType.line, {
        x: 0.68, y: 3.18, w: 0.72, h: 0, line: { color: accent, width: 2.5 }
      });
      if (type === 'cards') {
        page.addShape(pptx.ShapeType.roundRect, {
          x: 0.55, y: 3.35, w: 11.3, h: 2.45,
          line: { color: '24496D', transparency: 25 },
          fill: { color: '0E2745', transparency: 4 }
        });
      }
      if (type === 'quote') {
        page.addShape(pptx.ShapeType.line, { x: 0.82, y: 3.45, w: 0, h: 1.85, line: { color: accent, width: 3 } });
      }
      if (type === 'timeline') {
        page.addShape(pptx.ShapeType.line, { x: 0.9, y: 3.45, w: 10.5, h: 0, line: { color: accent, width: 2 } });
        [2.0, 6.15, 10.3].forEach(x => page.addShape(pptx.ShapeType.ellipse, {
          x, y: 3.34, w: 0.22, h: 0.22,
          line: { color: accent, transparency: 100 }, fill: { color: accent }
        }));
      }
      if (slide.image) page.addImage({ data: slide.image, x: 8.25, y: 1.55, w: 3.5, h: 3.5 });
      const bodyOptions = {
        fontFace: type === 'quote' ? 'Georgia' : 'Aptos',
        fontSize: type === 'timeline' ? 15 : type === 'quote' ? 21 : 19,
        italic: type === 'quote', color: 'C3D1E5',
        breakLine: false, valign: 'top', margin: 0.02, fit: 'shrink', paraSpaceAfterPt: 10
      };
      if (type === 'comparison' && !slide.image) {
        const columns = (slide.body || '').split(/\n\s*\n/);
        if (columns.length > 1) {
          page.addShape(pptx.ShapeType.line, { x: 6.65, y: 3.45, w: 0, h: 2.2, line: { color: accent, transparency: 25, width: 1 } });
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
      page.addText('SLIDECORE  |  BY BRUNO BELOTE', {
        x: 0.68, y: 7.02, w: 8.5, h: 0.18,
        fontFace: 'Aptos', fontSize: 8, bold: true, charSpacing: 1.5, color: '8198B8', margin: 0
      });
      page.addText(String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0'), {
        x: 10.8, y: 7.02, w: 1.5, h: 0.18,
        fontFace: 'Aptos', fontSize: 8, color: '8198B8', align: 'right', margin: 0
      });
    });
    try {
      await pptx.writeFile({ fileName: 'slidecore-apresentacao.pptx' });
      setNotice('PowerPoint editável exportado com sucesso.');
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
        <button className="ghost-btn account-nav" onClick={()=>{setAuthOpen(true); if(authToken) loadCloudProjects();}}>{authUser ? authUser.name : 'Entrar'}</button><button className="nav-cta" onClick={() => startBuilder()}>Criar apresentação <ArrowRight size={15}/></button>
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
              <button className="primary-btn" onClick={() => startBuilder()}>Criar minha apresentação <ArrowRight size={18}/></button>{(() => { try { return JSON.parse(localStorage.getItem('slidecore-project-v1') || '{}').slides?.length > 0; } catch { return false; } })() && <button className="text-link" onClick={resumeProject}>Continuar projeto salvo <ChevronRight size={16}/></button>}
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
            <article className="feature-card"><div className="feature-icon purple"><WandSparkles/></div><span className="feature-number">01 / INTELIGÊNCIA</span><h3>Crie do seu jeito</h3><p>Use seu próprio material ou conte com assistência para organizar ideias, resumir e desenvolver a apresentação.</p></article>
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
      <footer><div className="footer-brand">SLIDECORE <span>| BY BRUNO BELOTE</span></div><span>Construído para transformar conhecimento em comunicação.</span><span>© 2026 SlideCore</span></footer>
    </>}

    {screen === 'create' && <main className="workspace create-workspace">
      <button className="back-link" onClick={()=>setScreen('home')}>← Voltar ao início</button>
      <div className="workspace-heading"><span className="eyebrow">SLIDECORE STUDIO / NOVA APRESENTAÇÃO</span><h1>Vamos dar forma<br/>à sua <span className="gradient-text">ideia.</span></h1><p>Escolha como deseja começar. Você poderá editar tudo depois.</p></div>
      <div className="create-panel">
        <div className="field-label">01 <span>ÁREA DE CONHECIMENTO</span></div>
        <div className="select-wrap"><select value={course} onChange={e=>setCourse(e.target.value)}>{['Direito Penal','Processo Penal','Direito Constitucional','Direito Civil','Direito Administrativo','Teoria Geral do Direito','Outro curso'].map(x=><option key={x}>{x}</option>)}</select><ChevronRight size={17}/></div>
        <div className="field-label field-spaced">02 <span>QUAL É O TEMA DA APRESENTAÇÃO?</span></div>
        <input className="topic-input" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Ex.: Dolo eventual e culpa consciente"/>{suggestedTopics.length > 0 && <div className="suggested-topics"><span>SUGESTÕES DE TEMA</span><div>{suggestedTopics.map(item=><button type="button" key={item} onClick={()=>setTopic(item)}>{item}</button>)}</div></div>}
        <div className="field-label field-spaced">03 <span>COMO VAMOS TRABALHAR O CONTEÚDO?</span></div>
        <div className="mode-options">
          <button className={mode==='assistida'?'mode-card selected':'mode-card'} onClick={()=>setMode('assistida')}><span className="mode-icon"><Sparkles/></span><b>Criação assistida</b><small>Comece com o tema e receba uma estrutura editável para desenvolver.</small><span className="radio-dot"/></button>
          <button className={mode==='meu-conteudo'?'mode-card selected':'mode-card'} onClick={()=>setMode('meu-conteudo')}><span className="mode-icon"><BookOpen/></span><b>Meu conteúdo</b><small>Insira seu material para organizar em uma sequência de slides.</small><span className="radio-dot"/></button>
        </div>
        {mode==='meu-conteudo' && <textarea className="content-input" value={content} onChange={e=>setContent(e.target.value)} placeholder="Cole aqui seu texto, anotações ou material de estudo..."/>}
        <button className="primary-btn full-btn" onClick={generate} disabled={isGenerating}>{isGenerating ? 'Criando sua estrutura...' : 'Montar estrutura dos slides'} <ArrowRight size={18}/></button>
        <p className="privacy-note"><ShieldCheck size={14}/> Você mantém o controle e poderá revisar cada informação.</p><p className="legal-note">Na criação assistida, fontes oficiais podem ser consultadas e incluídas em um slide de referências. Confira os links e a vigência das normas antes de apresentar.</p><p className="data-note">Ao usar recursos de IA, o tema e o conteúdo enviado são processados pela OpenAI para gerar slides ou imagens. Não envie dados pessoais, sigilosos ou protegidos.</p>
      </div>
    </main>}

    {screen === 'editor' && <main className="editor-shell">
      <div className="editor-top"><button className="brand compact" onClick={()=>setScreen('home')}><span className="brand-mark"><Layers3 size={18}/></span><span className="brand-word">slidecore<span className="brand-dot">.</span><small>BY BRUNO BELOTE</small></span></button><div className="editor-doc"><span className="save-indicator"/> {projectName} <small>{savedAt ? 'Salvo neste dispositivo às ' + savedAt : 'Salvando...'}</small></div><div className="editor-actions"><input id="project-import" type="file" accept="application/json,.json" hidden onChange={importProjectBackup}/><button className="ghost-btn" onClick={()=>document.getElementById('project-import')?.click()}>Abrir backup</button><button className="ghost-btn" onClick={exportProjectBackup}>Backup</button><button className="ghost-btn" onClick={()=>setScreen('create')}>Configurações</button><button className="ghost-btn" onClick={saveToCloud}>{authUser ? 'Salvar na nuvem' : 'Entrar para salvar'}</button><button className="ghost-btn" onClick={exportPDF}><FileDown size={15}/> PDF</button><button className="primary-btn small-btn" onClick={exportPowerPoint}><Download size={15}/> PowerPoint</button></div></div>
      <div className="editor-layout">
        <aside className="slide-sidebar"><div className="sidebar-title">SLIDES <span>{slides.length}</span></div>{slides.map((s,i)=><button key={i} onClick={()=>setActive(i)} className={active===i?'slide-thumb active':'slide-thumb'}><span className="thumb-number">{String(i+1).padStart(2,'0')}</span><div className="thumb-preview"><b>{s.title}</b><i/><i/></div><small>{s.label}</small></button>)}<button className="add-slide" onClick={addSlide}><Plus size={15}/> Adicionar slide</button><button className="add-slide duplicate-slide" onClick={duplicateSlide}><Layers3 size={14}/> Duplicar atual</button></aside>
        <section className="canvas-area"><div className="canvas-toolbar"><span><span className="live-dot"/> EDITOR DE APRESENTAÇÃO</span><span>FORMATO 16:9 · {progress}% DA SEQUÊNCIA</span></div>
          <div className={'slide-canvas layout-' + (current?.type || 'content') + (current?.image ? ' has-image' : '')} style={{ '--slide-accent': '#' + accent }}><div className="canvas-decoration"/>{current?.image && <img className="slide-image" src={current.image} alt="Ilustração deste slide"/>}<div className="canvas-content"><div className="canvas-kicker">{course.toUpperCase()} <span>•</span> {String(active+1).padStart(2,'0')}</div><textarea aria-label="Título do slide" className="canvas-title" value={current?.title || ''} onChange={e=>updateSlide('title',e.target.value)} rows={2}/><div className="canvas-line"/><textarea aria-label="Texto do slide" className="canvas-body" value={current?.body || ''} onChange={e=>updateSlide('body',e.target.value)} rows={4}/><div className="canvas-footer"><span>SLIDECORE · BY BRUNO BELOTE</span><span>{String(active+1).padStart(2,'0')} / {String(slides.length).padStart(2,'0')}</span></div></div></div>
          <div className="canvas-nav"><button className="ghost-btn" disabled={active===0} onClick={()=>setActive(active-1)}>Anterior</button><span>{active+1} de {slides.length}</span><button className="ghost-btn" disabled={active===slides.length-1} onClick={()=>setActive(active+1)}>Próximo <ArrowRight size={14}/></button></div>
        </section>
        <aside className="properties-panel"><div className="sidebar-title">PROPRIEDADES</div><div className="property-group"><label>Nome do projeto</label><input value={projectName} onChange={e=>setProjectName(e.target.value)}/></div><div className="property-group"><label>Identificação do slide</label><input value={current?.label || ''} onChange={e=>updateSlide('label',e.target.value)}/></div><div className="property-group"><label>Composição visual</label><div className="layout-choice layout-choice-grid">{[['cover','Capa'],['content','Conteúdo'],['cards','Destaque'],['quote','Citação'],['timeline','Cronologia'],['comparison','Comparação']].map(([type,label])=><button key={type} aria-label={'Layout '+label} title={label} className={'layout-swatch ' + (current?.type===type?'selected':'')} onClick={()=>chooseLayout(type)}/>)}</div><small>Escolha a composição deste slide</small></div><div className="property-group image-tools"><label>Imagem do slide</label><input id="slide-image-input" type="file" accept="image/*" hidden onChange={uploadSlideImage}/><button className="ghost-btn" onClick={()=>document.getElementById('slide-image-input')?.click()}><FileDown size={13}/> Enviar imagem</button><button className="ghost-btn" disabled={isGeneratingImage} onClick={generateSlideImage}><Sparkles size={13}/> {isGeneratingImage ? 'Gerando...' : 'Gerar com IA'}</button>{current?.image && <button className="remove-image-btn" onClick={removeSlideImage}>Remover imagem</button>}<small>Imagem comprimida para manter o projeto leve. A geração por IA consome créditos da API.</small></div><div className="property-group"><label>Cor de destaque</label><div className="accent-options">{['42D9F5','6D8CFF','C084FC','F59E0B','4ADE80'].map(c=><button key={c} aria-label={'Cor '+c} title={'#'+c} style={{background:'#'+c}} className={accent===c?'accent-selected':''} onClick={()=>setAccent(c)}/>)}</div></div><div className="property-group"><label>Ordem do slide</label><div className="order-control"><button disabled={active===0} onClick={()=>{const n=[...slides];[n[active-1],n[active]]=[n[active],n[active-1]];setSlides(n);setActive(active-1)}}>↑</button><span>{active+1}</span><button disabled={active===slides.length-1} onClick={()=>{const n=[...slides];[n[active+1],n[active]]=[n[active],n[active+1]];setSlides(n);setActive(active+1)}}>↓</button></div></div><button className="delete-slide" onClick={removeSlide}><X size={14}/> Excluir slide</button></aside>
      </div>
    </main>}
    {authOpen && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthOpen(false);}}>
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <button className="modal-close" onClick={()=>setAuthOpen(false)} aria-label="Fechar"><X size={18}/></button>
        <span className="eyebrow">SLIDECORE ACCOUNT</span>
        <h2 id="account-title">{authUser ? 'Sua biblioteca' : authMode==='register' ? 'Crie sua conta' : 'Entre no SlideCore'}</h2>
        {authUser ? <>
          <p className="account-welcome">Olá, {authUser.name}. Seus projetos ficam sincronizados na sua conta.</p>
          <div className="cloud-project-list">{cloudProjects.length ? cloudProjects.map(project=><div className="cloud-project-item" key={project.id}><button className="cloud-project-open" onClick={()=>openCloudProject(project.id)}><span><b>{project.title}</b><small>{project.course} · Atualizado {new Date(project.updatedAt).toLocaleDateString('pt-BR')}</small></span><ChevronRight size={16}/></button><button className="cloud-project-copy" title="Duplicar projeto" aria-label="Duplicar projeto" onClick={()=>duplicateCloudProject(project.id)}><Copy size={14}/></button><button className="cloud-project-delete" title="Excluir projeto" aria-label="Excluir projeto" onClick={()=>deleteCloudProject(project.id)}><Trash2 size={14}/></button></div>) : <p>Nenhum projeto na nuvem ainda. Abra uma apresentação e clique em “Salvar na nuvem”.</p>}</div>
          <div className="account-danger-actions"><button className="ghost-btn signout-btn" onClick={signOut}>Sair da conta</button><button className="delete-account-btn" onClick={deleteAccount}>Excluir conta e projetos</button></div>
        </> : <>
          <form className="account-form" onSubmit={submitAuth}>
            {authMode==='register' && <label>Seu nome<input required minLength="2" maxLength="80" value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Como podemos chamar você?"/></label>}
            <label>E-mail<input required type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="voce@email.com"/></label>
            <label>Senha<input required type="password" minLength={authMode==='register'?10:1} maxLength="128" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder={authMode==='register'?'Mínimo de 10 caracteres':'Sua senha'}/></label>
            <button className="primary-btn full-btn" type="submit">{authMode==='register'?'Criar conta':'Entrar'} <ArrowRight size={16}/></button>
          </form>
          <button className="account-switch" onClick={()=>setAuthMode(authMode==='register'?'login':'register')}>{authMode==='register'?'Já tenho uma conta. Entrar':'Ainda não tem conta? Criar gratuitamente'}</button>
          <p className="account-footnote">Você pode criar apresentações sem conta. A conta é opcional e serve para sincronizar seus projetos.</p>
        </>}
      </section>
    </div>}
    {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
  </div>;
}

export default App;