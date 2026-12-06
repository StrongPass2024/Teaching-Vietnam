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
    if (player.current) {
      player.current.onended = null;
      player.current.onerror = null;
      player.current.pause();
    }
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
            // Mobile browsers grant playback permission to the element tapped into use.
            const audio = (player.current ??= new Audio());
            audio.src = import.meta.env.BASE_URL + manifest[text];
            audio.playbackRate = rate;
            audio.onended = resolve;
            audio.onerror = () => reject(new Error('ໂຫຼດໄຟລ໌ສຽງບໍ່ສຳເລັດ. ລອງກົດຟັງອີກຄັ້ງ.'));
            audio.play().catch(() => reject(new Error('ເລີ່ມຫຼິ້ນສຽງບໍ່ໄດ້. ລອງກົດຟັງອີກຄັ້ງ.')));
            return;
          }
          const engine = window.speechSynthesis;
          const voice = engine?.getVoices().find(v => /^vi(?:[-_]|$)/i.test(v.lang));
          if (!voice) {
            reject(new Error('ອຸປະກອນນີ້ຍັງບໍ່ມີສຽງອ່ານພາສາຫວຽດນາມ. ກະລຸນາເພີ່ມສຽງ Tiếng Việt ໃນການຕັ້ງຄ່າສຽງຂອງອຸປະກອນ.'));
            return;
          }
          const message = new SpeechSynthesisUtterance(text);
          utterance.current = message;
          message.lang = 'vi-VN';
          message.voice = voice;
          message.rate = rate * 0.88;
          message.onend = resolve;
          message.onerror = () => reject(new Error('ຫຼິ້ນສຽງໃນອຸປະກອນບໍ່ໄດ້. ລອງກົດຟັງອີກຄັ້ງ.'));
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
