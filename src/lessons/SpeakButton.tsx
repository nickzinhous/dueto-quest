import React from 'react';
import { Volume2 } from 'lucide-react';
import { LangCode } from '../types';
import { speakText } from '../utils/speech';

export const SpeakButton: React.FC<{ text: string; lang: LangCode; pt: boolean }> = ({ text, lang, pt }) => (
  <button type="button" className="pr-ear" onClick={() => speakText(text, lang)} aria-label={pt ? `Ouvir: ${text}` : `Hear: ${text}`}><Volume2 size={18} /></button>
);
