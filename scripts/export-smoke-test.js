import assert from 'node:assert/strict';
import { mkdtemp, stat, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import pptxgen from 'pptxgenjs-plus';
import { jsPDF } from 'jspdf';

const directory = await mkdtemp(path.join(os.tmpdir(), 'slidecore-export-'));
try {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE';
  const slide = pptx.addSlide();
  slide.background = { color: '071225' };
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.5, y: 1, w: 4, h: 2,
    line: { color: '42D9F5' }, fill: { color: '0E2745' }
  });
  slide.addShape(pptx.ShapeType.ellipse, {
    x: 5, y: 1, w: 0.3, h: 0.3,
    line: { color: '42D9F5' }, fill: { color: '42D9F5' }
  });
  slide.addText('SLIDECORE | BY BRUNO BELOTE', { x: 0.7, y: 1.5, w: 5, h: 0.5, color: 'FFFFFF' });
  const pptxPath = path.join(directory, 'smoke.pptx');
  await pptx.writeFile({ fileName: pptxPath });
  assert.ok((await stat(pptxPath)).size > 1000, 'PowerPoint export should produce a file');

  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  pdf.setFillColor(7, 18, 37); pdf.rect(0, 0, 842, 595, 'F');
  pdf.setDrawColor(66, 217, 245); pdf.roundedRect(40, 40, 300, 150, 10, 10, 'S');
  pdf.circle(380, 100, 12, 'F');
  pdf.text('SLIDECORE | BY BRUNO BELOTE', 55, 100);
  assert.ok(pdf.output('arraybuffer').byteLength > 1000, 'PDF export should produce a document');
  console.log('Export smoke test passed: PowerPoint and PDF generation.');
} finally {
  await rm(directory, { recursive: true, force: true });
}
