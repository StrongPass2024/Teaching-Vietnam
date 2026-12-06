import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { View, Text, Pressable } from 'react-native';
import { AudioLines, BookMarked, BookOpen, Bookmark, Check, ChevronDown, ChevronRight, Clock3, Globe2, Headphones, Layers, LibraryBig, MapPin, MessagesSquare, Search, Square, Volume2, X } from 'lucide-react';
import { lessons } from './lessons';
import { hasRecordings, useSpeech } from './useSpeech';
import './styles.css';

const allWords = lessons.flatMap(lesson => lesson.words.map((data, i) => ({ id: lesson.id + '-' + i, lesson, data })));
const numbers = n => String(n).padStart(2, '0');
const tabs = [['class', 'ห้องเรียน', BookOpen], ['library', 'คลังคำศัพท์', LibraryBig], ['saved', 'คำที่บันทึก', Bookmark]];
function stored(key, fallback) {
  try { return JSON.parse(localStorage.getItem('vietnote:' + key)) ?? fallback; }
  catch { return fallback; }
}
function persist(key, value) {
  try { localStorage.setItem('vietnote:' + key, JSON.stringify(value)); } catch {}
}

function Modal({ label, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-label={label} onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}>
    <div className="dialog-inner"><button className="icon-button close" aria-label="ปิด" onClick={close}><X size={20}/></button>{children}</div>
  </dialog>;
}

function SoundButton({ label, active, onPress }) {
  const Icon = active ? Square : Volume2;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({
    alignItems:'center', justifyContent:'center', width:36, height:36, borderWidth:1,
    borderColor:active ? '#47705c' : '#d9e2d8', backgroundColor:pressed || active ? '#dceade' : '#f4f7f1',
    borderRadius:18, flexShrink:0,
  })}><Icon aria-hidden="true" size={16} color="#355d4c" /></Pressable>;
}

function App() {
  const [page, setPage] = useState('class');
  const [lessonId, setLessonId] = useState(() => stored('lesson', lessons[0].id));
  const [saved, setSaved] = useState(() => { const list = stored('words', []); return Array.isArray(list) ? list : []; });
  const [selection, setSelection] = useState(null);
  const [showLessons, setShowLessons] = useState(false);
  const [translations, setTranslations] = useState(true);
  const [query, setQuery] = useState('');
  const speech = useSpeech();
  const lesson = lessons.find(item => item.id === lessonId) || lessons[0];
  const number = numbers(lessons.indexOf(lesson) + 1);
  const lines = lesson.lines.map((line, i) => ({ id: lesson.id + ':line' + i, text:line[1] }));
  const words = allWords.filter(w => w.lesson === lesson);
  const isPlaying = lines.some(line => line.id === speech.active);
  const audioLabel = hasRecordings ? 'เสียงอ่าน AI จาก OpenAI' : 'เสียงอ่านจากอุปกรณ์';
  function resetAudio() { speech.stop(); speech.setError(''); }
  function navigate(next) {
    resetAudio(); setPage(next); setQuery(''); setSelection(null);
    window.scrollTo({ top:0, behavior:'instant' });
  }
  function choose(item) {
    setLessonId(item.id); persist('lesson', item.id); setShowLessons(false); navigate('class');
  }
  function bookmark(id) {
    const next = saved.includes(id) ? saved.filter(v => v !== id) : [...saved, id];
    setSaved(next); persist('words', next);
  }
  function listen(id, text) {
    if (speech.active === id) speech.stop(); else speech.play([{ id, text }]);
  }
  function openWord(word) { resetAudio(); setSelection(word); }
  function closeWord() { resetAudio(); setSelection(null); }
  function wordRow(word) {
    const [term, thai, type] = word.data;
    return <div className="word-row" key={word.id}>
      <button className="word-link" onClick={() => openWord(word)}><span className="word-term" lang="vi">{term}</span><span className="word-meaning">{thai}</span><span className="part">{type}</span></button>
      <button className={'save-button ' + (saved.includes(word.id) ? 'marked' : '')} aria-pressed={saved.includes(word.id)} aria-label={'บันทึกคำว่า ' + term} onClick={() => bookmark(word.id)}><Bookmark size={17} fill={saved.includes(word.id) ? 'currentColor' : 'none'}/></button>
    </div>;
  }
  const normalize = value => value.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, m => /[\u0300-\u036f]/.test(m) ? '' : m).replaceAll('đ', 'd');
  const visibleWords = allWords.filter(w => (page !== 'saved' || saved.includes(w.id)) && normalize(w.data.slice(0,2).join(' ')).includes(normalize(query.trim())));
  const errorBox = speech.error && <div role="status" className="audio-error"><Volume2 size={17}/><span>{speech.error}</span><button aria-label="ปิดข้อความเสียง" onClick={() => speech.setError('')}><X size={16}/></button></div>;
  return <>
    <header className="topbar"><div className="shell head-inner">
      <button className="brand" onClick={() => navigate('class')} aria-label="ViệtNote ห้องเรียน"><span className="brand-icon"><BookOpen size={24}/></span><span lang="vi">Việt<span className="brand-note">Note</span></span></button>
      <nav aria-label="เมนูหลัก">{tabs.map(([id,label,Icon]) => <button key={id} onClick={() => navigate(id)} className={page === id ? 'nav-selected' : ''} aria-current={page === id ? 'page' : undefined}><Icon size={17}/>{label}</button>)}</nav>
      <div className="language"><Globe2 size={16}/><span>TH</span><span className="language-line"/><span lang="vi">VI</span></div>
    </div></header>
    <main className="shell">
      <div className="crumb-line"><div className="crumb"><BookOpen size={14}/> <span>ห้องเรียน</span><ChevronRight size={13}/><strong>{page === 'class' ? 'ภาษาเวียดนามพื้นฐาน' : tabs.find(t => t[0] === page)[1]}</strong></div>
        {page === 'class' && <button className="lesson-picker" onClick={() => setShowLessons(true)}><Layers size={15}/> เลือกบทเรียน <ChevronDown size={14}/></button>}
      </div>
      {page === 'class' ? <>
        <section className="hero">
          <div className="hero-copy"><div className="chapter"><span className="chapter-rule"/>บทเรียนที่ {number}<span className="chapter-sep">/</span> ระดับเริ่มต้น</div>
            <h1 lang="vi">{lesson.headline}<em>{lesson.punctuation || '!'}</em></h1>
            <h2>{lesson.title}</h2><p className="intro">{lesson.intro}</p>
            <div className="hero-actions"><button className="primary" onClick={() => isPlaying ? speech.stop() : speech.play(lines)}>{isPlaying ? <Square size={15} fill="currentColor"/> : <Headphones size={18}/>} {isPlaying ? 'หยุดฟัง' : 'ฟังบทสนทนา'}</button><span className="duration"><Clock3 size={15}/>{lesson.minutes} นาที</span></div>
          </div>
          <figure className="postcard"><img src={import.meta.env.BASE_URL + 'ha-long.jpg'} alt="ภาพเรือใบสีแดงท่ามกลางภูเขาหินปูนในอ่าวฮาลอง"/><figcaption><span><MapPin size={12}/> VỊNH HẠ LONG</span><i>Việt Nam</i></figcaption></figure>
        </section>
        {!selection && errorBox}
        <div className="lesson-grid">
          <section className="panel dialogue-panel">
            <div className="section-head"><div className="heading-icon"><MessagesSquare size={22}/></div><div><div className="eyebrow">CONVERSATION</div><h2>บทสนทนา</h2></div><button className="translation" role="switch" aria-checked={translations} onClick={() => setTranslations(!translations)}><span className={'switch ' + (translations ? 'on' : '')}><b/></span>คำแปลไทย</button></div>
            <p className="scene">{lesson.scene}</p>
            <div className="dialogue-list">{lesson.lines.map(([name, vi, th], i) => <div className={'line ' + (speech.active === lines[i].id ? 'speaking' : '')} key={lines[i].id}>
              <span className={'avatar tone-' + i % 2}>{name[0]}</span>
              <View style={{ flex:1, gap:3 }}><Text style={{ color:i%2 ? '#986241' : '#517262', fontSize:13, fontWeight:'700' }}>{name}</Text><span className="line-vi" lang="vi">{vi}</span>{translations && <span className="line-th">{th}</span>}</View>
              <SoundButton label={'ฟัง ' + vi} active={speech.active === lines[i].id} onPress={() => listen(lines[i].id,vi)}/>
            </div>)}</div>
            <div className="audio-settings"><span><AudioLines size={16}/>{audioLabel}</span><label>ความเร็ว <select value={speech.rate} onChange={e => { speech.stop(); speech.setRate(Number(e.target.value)); }}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label></div>
          </section>
          <section className="panel vocab-panel"><div className="section-head"><div className="heading-icon clay"><BookMarked size={22}/></div><div><div className="eyebrow clay-text">VOCABULARY</div><h2>คำศัพท์ในบทเรียน</h2></div><span className="count">{words.length} คำ</span></div>
            <div className="word-list">{words.map(wordRow)}</div><button className="library-link" onClick={() => navigate('library')}><LibraryBig size={16}/> เปิดคลังคำศัพท์ทั้งหมด</button>
          </section>
        </div>
      </> : <section className="library-page">
        <div className="eyebrow">{page === 'saved' ? 'SAVED WORDS' : 'VOCABULARY'}</div><h1>{page === 'saved' ? 'คำที่บันทึก' : 'คลังคำศัพท์'}</h1><p>เลือกคำเพื่อฟังเสียง ดูวิธีใช้ และอ่านประโยคตัวอย่าง</p>
        <label className="search"><Search size={18}/><input placeholder="ค้นหาคำเวียดนามหรือคำแปลไทย" aria-label="ค้นหาคำศัพท์" value={query} onChange={e => setQuery(e.target.value)}/></label>
        <div className="library-grid">{lessons.map(item => { const group=visibleWords.filter(w => w.lesson===item); return group.length > 0 && <article className="panel" key={item.id}><h2>{item.title}</h2>{group.map(wordRow)}</article>; })}</div>
        {!visibleWords.length && <div className="empty"><Bookmark size={25}/><h2>{query.trim() ? 'ไม่พบคำที่ค้นหา' : 'ยังไม่มีคำที่บันทึก'}</h2><p>{query.trim() ? 'ลองเปลี่ยนคำค้นเป็นคำเวียดนามหรือคำแปลไทย' : 'แตะรูปที่คั่นข้างคำศัพท์เพื่อเก็บไว้ทบทวน'}</p><button className="primary" onClick={() => navigate('library')}>ดูคำศัพท์ทั้งหมด</button></div>}
      </section>}
    </main>
    <footer className="shell"><span>ViệtNote</span> สมุดเรียนภาษาเวียดนาม</footer>
    {showLessons && <Modal label="เลือกบทเรียน" close={() => setShowLessons(false)}><div className="eyebrow">LESSONS</div><h2>เลือกบทเรียน</h2>{lessons.map((l,i) => <button className="lesson-option" key={l.id} onClick={() => choose(l)}><b>{numbers(i+1)}</b><span><strong>{l.title}</strong><small lang="vi">{l.headline}{l.punctuation || '!'}</small></span>{l===lesson && <Check size={18}/>}</button>)}</Modal>}
    {selection && <Modal label={'คำศัพท์ ' + selection.data[0]} close={closeWord}><div className="eyebrow clay-text">VOCABULARY</div><div className="detail-title"><h2 lang="vi">{selection.data[0]}</h2><SoundButton label="ฟังคำศัพท์" active={speech.active==='word'} onPress={() => listen('word',selection.data[0])}/></div><p className="detail-gloss">{selection.data[1]}</p><span className="part">{selection.data[2]}</span><h3>วิธีใช้</h3><p>{selection.data[3]}</p><h3>ประโยคตัวอย่าง</h3><div className="example"><div><strong lang="vi">{selection.data[4]}</strong><p>{selection.data[5]}</p></div><SoundButton label="ฟังประโยคตัวอย่าง" active={speech.active==='example'} onPress={() => listen('example',selection.data[4])}/></div><small className="detail-audio">{audioLabel}</small>{errorBox}<button className="primary" aria-pressed={saved.includes(selection.id)} onClick={() => bookmark(selection.id)}><Bookmark size={16}/>{saved.includes(selection.id) ? 'นำออกจากคำที่บันทึก' : 'บันทึกคำนี้'}</button></Modal>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
