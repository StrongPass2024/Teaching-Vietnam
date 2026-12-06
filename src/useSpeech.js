import { useEffect, useRef, useState } from 'react';

const manifest = __LESSON_AUDIO__;
export const hasRecordings = Object.keys(manifest).length > 0;

export function useSpeech() {
  const [active, setActive] = useState('');
  const [error, setError] = useState('');
  const [rate, setRate] = useState(1);
  const serial = useRef(0);
  const player = useRef(null);
  const utterance = useRef(null);
  const settle = useRef(null);
  function stop() {
    serial.current++;
    player.current?.pause();
    player.current = null;
    window.speechSynthesis?.cancel();
    settle.current?.();
    settle.current = null;
    utterance.current = null;
    setActive('');
  }
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return stop;
  }, []);

  async function play(items) {
    stop();
    setError('');
    const token = serial.current;
    try {
      for (const { id, text } of items) {
        if (serial.current !== token) break;
        setActive(id);
        await new Promise((resolve, reject) => {
          settle.current = resolve;
          if (manifest[text]) {
            const audio = new Audio(import.meta.env.BASE_URL + manifest[text]);
            player.current = audio;
            audio.playbackRate = rate;
            audio.onended = resolve;
            audio.onerror = () => reject(new Error('โหลดไฟล์เสียงไม่ได้ ลองกดฟังอีกครั้ง'));
            audio.play().catch(() => reject(new Error('เริ่มเล่นเสียงไม่ได้ ลองกดฟังอีกครั้ง')));
            return;
          }
          const engine = window.speechSynthesis;
          const voice = engine?.getVoices().find(v => /^vi(?:[-_]|$)/i.test(v.lang));
          if (!voice) {
            reject(new Error('อุปกรณ์นี้ยังไม่มีเสียงเวียดนาม กรุณาเพิ่มเสียง Tiếng Việt ในการตั้งค่าเสียงของอุปกรณ์ หรือเปิดใช้ไฟล์เสียง OpenAI สำหรับเว็บนี้'));
            return;
          }
          const message = new SpeechSynthesisUtterance(text);
          utterance.current = message;
          message.lang = 'vi-VN';
          message.voice = voice;
          message.rate = rate * 0.88;
          message.onend = resolve;
          message.onerror = () => reject(new Error('เล่นเสียงบนอุปกรณ์ไม่ได้ ลองเลือกฟังอีกครั้ง'));
          engine.speak(message);
        });
      }
    } catch (problem) {
      if (serial.current === token) setError(problem.message);
    } finally {
      if (serial.current === token) {
        setActive('');
        settle.current = null;
      }
    }
  }
  return { active, error, rate, setRate, setError, stop, play };
}
