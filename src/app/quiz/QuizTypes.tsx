'use client';
import React from 'react';

export type QuestionType = 
  | 'single-choice' | 'multi-choice' | 'fill-blank' | 'matching' 
  | 'code-block' | 'cloze-text' | 'sequencing'
  | 'boolean-matrix' | 'hotspot-grid' | 'essay-long';

// Support images on option choice arrays
export interface Option { 
  id: string; 
  text: string; 
  image?: string; 
}

export interface MatchingPair { 
  id: string; 
  sourceText: string; 
  targetMatchId: string; 
}

// Allows an arbitrary sequence of text and images in the question body
export interface ContentNode {
  type: 'text' | 'image';
  value: string; // Contains either the paragraph text or the image source URL
  alt?: string;  // Optional screen reader description for layout images
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;           // Kept for backward compatibility / summary panels
  contentNodes?: ContentNode[]; // The dynamic array containing multiple images and text segments
  points: number;
  options?: Option[];         
  matchingPairs?: MatchingPair[]; 
  clozeTemplate?: string;   
  matrixRows?: Option[]; 
  clozeBlanksCount?: number;
}

export interface QuizData {
  id: string;
  title: string;
  timeLimitMinutes: number;
  questions: Question[];
}

interface ComponentProps {
  question: Question;
  currentValue: string;
  onChange: (value: string) => void;
}

// Global renderer for the multiple layout elements inside a question body
const QuestionContentBody: React.FC<{ question: Question }> = ({ question }) => {
  // Fallback pattern if contentNodes array isn't provided explicitly
  if (!question.contentNodes || question.contentNodes.length === 0) {
    return <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 leading-snug mb-10">{question.text}</h2>;
  }

  return (
    <div className="space-y-6 mb-10">
      {question.contentNodes.map((node, index) => {
        if (node.type === 'image') {
          return (
            <div key={index} className="max-w-xl border border-slate-200 bg-slate-50 p-2 overflow-hidden my-4">
              <img src={node.value} alt={node.alt || 'Question illustration'} className="w-full h-auto max-h-72 object-contain" />
            </div>
          );
        }
        return (
          <p key={index} className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
            {node.value}
          </p>
        );
      })}
    </div>
  );
};

export const SingleChoiceView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => (
  <div className="space-y-2">
    <QuestionContentBody question={question} />
    {question.options?.map((opt) => {
      const isSelected = currentValue === opt.id;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`w-full flex items-center justify-between p-4 border transition-all text-left font-medium cursor-pointer ${
            isSelected ? 'bg-slate-50 border-slate-900 text-slate-900 pl-6 border-l-4' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1 pr-4">
            {opt.image && (
              <img src={opt.image} alt={opt.text} className="w-20 h-20 object-cover border border-slate-200 shrink-0" />
            )}
            <span className="text-sm font-semibold tracking-wide">{opt.text}</span>
          </div>
          {isSelected && <span className="font-mono text-xs font-black text-slate-900 shrink-0">SELECTED</span>}
        </button>
      );
    })}
  </div>
);

export const MultiChoiceView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => {
  const list = currentValue ? currentValue.split(',') : [];
  const handleToggle = (id: string) => {
    const next = list.includes(id) ? list.filter(i => i !== id) : [...list, id].sort();
    onChange(next.join(','));
  };
  return (
    <div className="space-y-2">
      <QuestionContentBody question={question} />
      
      {question.options?.map((opt) => {
        const isSelected = list.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => handleToggle(opt.id)}
            className={`w-full flex items-center justify-between p-4 border transition-all text-left font-medium cursor-pointer ${
              isSelected ? 'bg-slate-50 border-slate-900 text-slate-900 pl-6 border-l-4' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3 flex-1">
              <div className={`h-4 w-4 border flex items-center justify-center text-[10px] font-black shrink-0 ${isSelected ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-300'}`}>
                {isSelected && '✓'}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                {opt.image && (
                  <img src={opt.image} alt={opt.text} className="w-20 h-20 object-cover border border-slate-200 shrink-0" />
                )}
                <span className="text-sm font-semibold tracking-wide">{opt.text}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const FillBlankView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => (
  <div className="space-y-4">
    <QuestionContentBody question={question} />
    <input
      type="text"
      value={currentValue || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type standard string answer here..."
      className="w-full max-w-xl bg-white border border-slate-200 px-4 py-3 text-sm font-medium focus:outline-none focus:border-slate-900 font-mono"
      autoComplete="off" spellCheck="false"
    />
  </div>
);

export const MatchingView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => {
  const map: Record<string, string> = {};
  if (currentValue) {
    currentValue.split(',').forEach(item => {
      const [pId, tId] = item.split(':');
      if (pId && tId) map[pId] = tId;
    });
  }
  const handleSelect = (pairId: string, targetId: string) => {
    if (!targetId) delete map[pairId];
    else map[pairId] = targetId;
    onChange(Object.entries(map).map(([pId, tId]) => `${pId}:${tId}`).join(','));
  };
  return (
    <div className="space-y-4">
      <QuestionContentBody question={question} />
      <div className="border border-slate-200 divide-y divide-slate-200 max-w-3xl">
        {question.matchingPairs?.map((pair) => (
          <div key={pair.id} className="p-4 grid grid-cols-1 md:grid-cols-2 items-center gap-4 bg-white">
            <span className="text-sm font-bold text-slate-700 font-mono">{pair.sourceText}</span>
            <select
              value={map[pair.id] || ''}
              onChange={(e) => handleSelect(pair.id, e.target.value)}
              className="w-full bg-white border border-slate-200 p-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-slate-900 cursor-pointer"
            >
              <option value="">-- Choose Target Connection --</option>
              {question.options?.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.text}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CodeBlockView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => (
  <div className="w-full max-w-4xl space-y-4">
    <QuestionContentBody question={question} />
    <div className="border border-slate-200 bg-slate-50/50 p-4 font-mono">
      <textarea
        rows={7}
        value={currentValue || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="// Enter execution source code here..."
        className="w-full bg-white border border-slate-200 p-4 text-xs font-medium focus:outline-none focus:border-slate-900 font-mono text-slate-800 leading-relaxed resize-none"
        autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false"
      />
    </div>
  </div>
);

export const ClozeTextView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => {
  const blanks = currentValue ? currentValue.split('||') : [];
  const handleUpdate = (idx: number, text: string) => {
    const next = [...blanks];
    while (next.length <= idx) next.push('');
    next[idx] = text.replace(/,|\|\|/g, '');
    onChange(next.join('||'));
  };
  return (
    <div className="space-y-4">
      <QuestionContentBody question={question} />
      <div className="max-w-4xl leading-loose text-base text-slate-800 font-medium tracking-wide bg-slate-50/40 border border-slate-100 p-6">
        {question.clozeTemplate?.split(/(\[blank\d+\])/g).map((part, index) => {
          const match = part.match(/\[blank(\d+)\]/);
          if (match) {
            const blankNum = parseInt(match[1], 10) - 1;
            return (
              <input
                key={index}
                type="text"
                value={blanks[blankNum] || ''}
                onChange={(e) => handleUpdate(blankNum, e.target.value)}
                placeholder={`Blank #${blankNum + 1}`}
                className="inline-block mx-1.5 px-2 py-0.5 border-b-2 border-slate-300 bg-white text-center text-sm font-mono text-indigo-600 focus:outline-none focus:border-slate-950 w-36"
                autoComplete="off" spellCheck="false"
              />
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </div>
    </div>
  );
};

export const SequencingView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => {
  const orderedIds = currentValue ? currentValue.split(',') : (question.options?.map(o => o.id) || []);
  const move = (index: number, direction: 'up' | 'down') => {
    const next = [...orderedIds];
    const target = direction === 'up' ? index - 1 : index + 1;
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    onChange(next.join(','));
  };
  return (
    <div className="space-y-4">
      <QuestionContentBody question={question} />
      <div className="max-w-2xl border border-slate-200 divide-y divide-slate-200">
        {orderedIds.map((id, index) => {
          const opt = question.options?.find(o => o.id === id);
          if (!opt) return null;
          return (
            <div key={id} className="p-4 bg-white flex items-center justify-between gap-4 font-mono">
              <div className="flex items-center gap-4 truncate flex-1">
                <span className="bg-slate-900 text-white font-bold px-2 py-0.5 text-xs shrink-0">POS {String(index + 1).padStart(2, '0')}</span>
                {opt.image && (
                  <img src={opt.image} alt={opt.text} className="w-12 h-12 object-cover border border-slate-200 shrink-0" />
                )}
                <span className="text-xs font-semibold text-slate-700 truncate">{opt.text}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => move(index, 'up')} disabled={index === 0} className="px-2 py-1 bg-slate-100 border border-slate-200 text-xs disabled:opacity-30">▲</button>
                <button type="button" onClick={() => move(index, 'down')} disabled={index === orderedIds.length - 1} className="px-2 py-1 bg-slate-100 border border-slate-200 text-xs disabled:opacity-30">▼</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BooleanMatrixView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => {
  const stateMap: Record<string, string> = {};
  if (currentValue) {
    currentValue.split(',').forEach(item => {
      const [rId, val] = item.split(':');
      if (rId && val) stateMap[rId] = val;
    });
  }
  const handleCellClick = (rowId: string, val: 'T' | 'F') => {
    stateMap[rowId] = rowId;
    onChange(Object.entries(stateMap).map(([rId, v]) => `${rId}:${v}`).join(','));
  };
  return (
    <div className="space-y-4">
      <QuestionContentBody question={question} />
      <div className="max-w-4xl border border-slate-200 text-xs font-mono">
        <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-200 p-3 font-bold text-slate-500">
          <div className="col-span-2">Statement Premise</div>
          <div className="text-center">True</div>
          <div className="text-center">False</div>
        </div>
        {question.matrixRows?.map(row => (
          <div key={row.id} className="grid grid-cols-4 border-b border-slate-100 p-3 items-center bg-white last:border-b-0">
            <div className="col-span-2 pr-4 font-semibold text-slate-700 flex items-center gap-3">
              {row.image && (
                <img src={row.image} alt={row.text} className="w-10 h-10 object-cover border border-slate-200 shrink-0" />
              )}
              <span>{row.text}</span>
            </div>
            <div className="flex justify-center">
              <input type="radio" checked={stateMap[row.id] === 'T'} onChange={() => handleCellClick(row.id, 'T')} className="h-4 w-4 accent-slate-950 cursor-pointer" />
            </div>
            <div className="flex justify-center">
              <input type="radio" checked={stateMap[row.id] === 'F'} onChange={() => handleCellClick(row.id, 'F')} className="h-4 w-4 accent-slate-950 cursor-pointer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HotspotGridView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => (
  <div className="space-y-4">
    <QuestionContentBody question={question} />
    <div className="relative border border-slate-300 w-full max-w-lg bg-slate-100 aspect-video grid grid-cols-4 grid-rows-3 divide-x divide-y divide-slate-200/60 overflow-hidden">
      {Array.from({ length: 12 }).map((_, idx) => {
        const cellId = `c${idx + 1}`;
        const isSelected = currentValue === cellId;
        return (
          <button
            key={cellId}
            type="button"
            onClick={() => onChange(cellId)}
            className={`w-full h-full font-mono text-[10px] flex items-center justify-center transition-colors cursor-pointer ${
              isSelected ? 'bg-slate-950 text-white font-black' : 'hover:bg-slate-200/40 text-slate-400'
            }`}
          >
            Region {cellId.toUpperCase()}
          </button>
        );
      })}
    </div>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Click a structural coordinate map quadrant block above.</p>
  </div>
);

export const EssayLongView: React.FC<ComponentProps> = ({ question, currentValue, onChange }) => (
  <div className="w-full max-w-4xl space-y-4">
    <QuestionContentBody question={question} />
    <div className="border border-slate-200 p-4">
      <textarea
        rows={10}
        value={currentValue || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type detailed long-form technical response architecture logs here..."
        className="w-full bg-white text-sm font-medium focus:outline-none text-slate-800 leading-relaxed resize-y border border-slate-200 p-4"
        autoComplete="off" spellCheck="false"
      />
      <div className="text-right font-mono text-[10px] text-slate-400 mt-2">
        Character Count Metrics: {currentValue?.length || 0} units
      </div>
    </div>
  </div>
);