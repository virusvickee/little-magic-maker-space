import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, AudioLines, Check, ChevronRight, Download, Maximize2, Pause, Play, RotateCcw, Shuffle, Sparkles, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { forms, type ParticleForm } from '@/lib/particle-shapes';
import type { SceneSettings } from '@/components/particle-scene';
const ParticleScene = lazy(() => import('@/components/particle-scene'));
const ignoreCanvas = () => {};

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'ODD MATTER — A playground for the unexpected' },
    { name: 'description', content: 'Shape a living universe of particles. An experimental playground of motion, color, and beautiful chaos.' },
    { property: 'og:title', content: 'ODD MATTER — A playground for the unexpected' },
    { property: 'og:description', content: 'Shape a living universe of particles. Motion, color, and beautiful chaos, in your hands.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
const initial: SceneSettings = { form: 'Orbit', speed: 35, intensity: 65, spread: 40, color: '--particle-lime', paused: false, burst: 0 };
const palettes = [ ['Lime', '--particle-lime', 'bg-particle-lime'], ['Ice', '--particle-ice', 'bg-particle-ice'], ['Coral', '--particle-coral', 'bg-particle-coral'], ['Lilac', '--particle-lilac', 'bg-particle-lilac'], ['Pearl', '--particle-pearl', 'bg-particle-pearl'] ] as const;
const descriptions = { Orbit: 'A little gravity. A lot of possibility.', Supernova: 'Every ending is a new beginning.', Vortex: 'A beautiful way to lose control.', Wave: 'Nothing stays still forever.', Galaxy: 'A spiral of distant possibilities.', Helix: 'Two strands. One beautiful twist.' };
function FormGlyph({ form }: { form: ParticleForm }) {
  if (form === 'Galaxy') {
    return <svg viewBox="0 0 120 72" fill="none" className="form-glyph" aria-hidden="true"><ellipse cx="60" cy="36" rx="5" ry="3" />{Array.from({ length: 4 }, (_, arm) => <polyline key={arm} points={Array.from({ length: 60 }, (_, step) => { const r = 3 + step * 0.58; const angle = arm * Math.PI / 2 + r * 0.11; return `${60 + r * Math.cos(angle)},${36 + r * Math.sin(angle) * 0.7}`; }).join(' ')} />)}</svg>;
  }
  if (form === 'Helix') {
    return <svg viewBox="0 0 120 72" fill="none" className="form-glyph" aria-hidden="true">{[0, Math.PI].map(phase => <polyline key={phase} points={Array.from({ length: 100 }, (_, step) => `${60 + Math.sin(step / 99 * Math.PI * 6 + phase) * 19},${6 + step / 99 * 60}`).join(' ')} />)}</svg>;
  }
  return <svg viewBox="0 0 120 72" fill="none" className="form-glyph" aria-hidden="true">{form === 'Orbit' ? Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx="60" cy="36" rx={30 + i * 2} ry={10 + i * 2} transform={`rotate(-25 60 36)`} />) : form === 'Supernova' ? Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="60" cy="36" rx="27" ry="12" transform={`rotate(${i * 15} 60 36)`} />) : form === 'Vortex' ? Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="60" cy={15 + i * 6} rx={10 + i * 3} ry="5" />) : Array.from({ length: 8 }, (_, i) => <path key={i} d={`M20 ${22 + i * 4} Q40 ${5 + i * 4} 60 ${28 + i * 4} T100 ${22 + i * 4}`} />)}</svg>;
}
function Index() {
  const [settings, setSettings] = useState<SceneSettings>(initial);
  const [about, setAbout] = useState(false);
  const [exported, setExported] = useState(false);
  const [full, setFull] = useState(false);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const onCanvas = useCallback((value: HTMLCanvasElement | null) => { canvas.current = value; }, []);
  const update = (patch: Partial<SceneSettings>) => setSettings(s => ({ ...s, ...patch }));
  const randomize = () => update({ form: forms[Math.floor(Math.random() * forms.length)] ?? 'Orbit', color: palettes[Math.floor(Math.random() * palettes.length)]?.[1] ?? '--particle-lime', speed: 15 + Math.round(Math.random() * 70), intensity: 45 + Math.round(Math.random() * 50), spread: 20 + Math.round(Math.random() * 60) });
  const exportImage = () => {
    if (!canvas.current) return;
    const image = document.createElement('canvas'); image.width = canvas.current.width; image.height = canvas.current.height;
    const context = image.getContext('2d'); if (!context) return;
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
    context.fillRect(0, 0, image.width, image.height); context.drawImage(canvas.current, 0, 0);
    const link = document.createElement('a'); link.download = `odd-matter-${settings.form.toLowerCase()}.png`; link.href = image.toDataURL('image/png'); link.click();
    setExported(true); setTimeout(() => setExported(false), 2000);
  };
  return <main className="studio">
    <header className="studio-header">
      <a href="/" className="wordmark" aria-label="Odd Matter home"><span className="brand-symbol">✳</span><span>ODD<span className="text-primary">/</span>MATTER<span className="brand-dot">®</span></span></a>
      <div className="header-middle"><span className="status-light" /> EXPERIMENTAL PLAYGROUND <span className="text-muted-foreground">/ VOL. 001</span></div>
      <Button variant="ghost" className="about-button" onClick={() => setAbout(true)}>About the experiment <ArrowUpRight size={15} /></Button>
    </header>
    <div className="workspace">
      <section className="experiment" ref={stage}>
        <div className="intro"><div className="eyebrow"><span className="mini-line" /> MAKE SOMETHING UNEXPECTED</div><h1>ODD MATTER<span>Order is<br />overrated.</span></h1><p>A little curiosity.<br />A beautiful amount of chaos.</p></div>
        <ClientOnly fallback={<div className="scene-loading">Gathering matter<span>...</span></div>}><Suspense fallback={<div className="scene-loading">Gathering matter...</div>}><ParticleScene settings={settings} onCanvas={onCanvas} /></Suspense></ClientOnly>
        <div className="coordinate coordinate-top">X 024.8<br />Y 018.2<br />Z 006.4</div>
        <div className="orbit-label"><span className="crosshair">+</span><span>FORM / 0{forms.indexOf(settings.form) + 1}<strong>{settings.form.toUpperCase()}</strong></span></div>
        <div className="scene-tools"><Button variant="ghost" size="icon" title={settings.paused ? 'Resume motion' : 'Pause motion'} aria-label={settings.paused ? 'Resume motion' : 'Pause motion'} onClick={() => update({ paused: !settings.paused })}>{settings.paused ? <Play /> : <Pause />}</Button><span className="tool-separator" /><Button variant="ghost" size="icon" title="Expand sculpture" aria-label={full ? 'Restore sculpture view' : 'Expand sculpture'} onClick={() => setFull(!full)}><Maximize2 /></Button></div>
        <div className="scene-bottom"><div><span className="status-light" /> {settings.paused ? 'MOTION PAUSED' : 'SYSTEM ALIVE'}<span className="scene-count">18,000 PARTICLES</span></div><span className="drag-caption">DRAG TO ORBIT <span>↔</span></span></div>
        {full && <div className="expanded-scene"><ClientOnly><Suspense><ParticleScene settings={settings} onCanvas={ignoreCanvas} /></Suspense></ClientOnly><Button variant="outline" size="icon" className="close-expanded" title="Close expanded view" aria-label="Close expanded view" onClick={() => setFull(false)}><X /></Button></div>}
      </section>
      <aside className="control-panel">
        <div className="panel-title"><span>THE CONTROL ROOM</span><AudioLines size={18} /></div>
        <div className="control-section"><div className="section-label"><span>01 / FORM</span><span>↗</span></div><div className="form-picker">{forms.map(form => <Button key={form} variant="ghost" className={`form-option ${settings.form === form ? 'selected' : ''}`} aria-pressed={settings.form === form} onClick={() => update({ form })}><span>{form}</span>{settings.form === form ? <span className="selection-dot" /> : <ChevronRight size={13} />}</Button>)}</div></div>
        <div className="control-section"><div className="section-label">02 / MOTION</div>{(['speed', 'intensity', 'spread'] as const).map(key => <div className="slider-control" key={key}><div><label htmlFor={key}>{key === 'speed' ? 'Velocity' : key === 'intensity' ? 'Intensity' : 'Dispersion'}</label><span>{settings[key]}<span className="text-muted-foreground">%</span></span></div><Slider id={key} aria-label={key === 'speed' ? 'Velocity' : key === 'intensity' ? 'Intensity' : 'Dispersion'} value={[settings[key]]} min={0} max={100} step={1} onValueChange={values => update({ [key]: values[0] ?? settings[key] })} /></div>)}</div>
        <div className="control-section color-section"><div className="section-label"><span>03 / PALETTE</span><span>{palettes.find(p => p[1] === settings.color)?.[0].toUpperCase()}</span></div><div className="swatches">{palettes.map(([name, token, className]) => <Button key={name} variant="ghost" size="icon" title={name} aria-label={`${name} palette`} aria-pressed={settings.color === token} className={`swatch ${className} ${settings.color === token ? 'active' : ''}`} onClick={() => update({ color: token })}>{settings.color === token && <Check size={14} />}</Button>)}</div></div>
        <Button className="burst-button" onClick={() => update({ burst: settings.burst + 1, paused: false })}><Zap size={17} /> Unleash chaos <ArrowUpRight size={17} /></Button>
        <div className="secondary-actions"><Button variant="ghost" onClick={randomize}><Shuffle size={14} /> Randomize</Button><Button variant="ghost" title="Reset all controls" aria-label="Reset all controls" size="icon" onClick={() => setSettings({ ...initial, burst: settings.burst + 1 })}><RotateCcw size={14} /></Button></div>
        <div className="panel-footer"><span className="small-star">✳</span> NO RULES. JUST POSSIBILITIES.</div>
      </aside>
    </div>
    <section className="presets-section"><div className="presets-heading"><div><span className="eyebrow">A STARTING POINT, NOT A DESTINATION</span><h2>Pick your kind of strange.</h2></div><Button variant="outline" onClick={exportImage}>{exported ? <Check size={15} /> : <Download size={15} />}{exported ? 'Captured' : 'Capture this moment'}<ArrowUpRight size={14} /></Button></div><div className="preset-grid">{forms.map((form, index) => <Button key={form} variant="ghost" className={`preset ${settings.form === form ? 'active' : ''}`} onClick={() => update({ form })}><div className="preset-preview"><FormGlyph form={form} /></div><div className="preset-copy"><span className="preset-number">0{index + 1} /</span><h3>{form}</h3><p>{descriptions[form]}</p></div><ArrowUpRight size={18} className="preset-arrow" /></Button>)}</div></section>
    <footer className="studio-footer"><span>BUILT FOR THE CURIOUS.</span><span>A SMALL EXPERIMENT IN BIG POSSIBILITIES <Sparkles size={12} /></span><span>© ODD MATTER 2026</span></footer>
    {about && <div className="modal-backdrop" onClick={() => setAbout(false)}><section className="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={event => event.stopPropagation()}><Button variant="ghost" size="icon" className="modal-close" aria-label="Close about" onClick={() => setAbout(false)}><X /></Button><span className="brand-symbol text-primary">✳</span><div className="eyebrow">VOL. 001 / THE PARTICLE EXPERIMENT</div><h2 id="about-title">Nothing ordinary.<br />Just odd matter.</h2><p>An open-ended experiment at the intersection of art, mathematics, and a healthy disregard for the expected.</p><p>18,000 points. Infinite possibilities. Yours to make a little stranger.</p><Button onClick={() => setAbout(false)}>Back to the experiment <ArrowDown size={15} /></Button></section></div>}
  </main>;
}
