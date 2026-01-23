'use client';

import { useState } from 'react';
import { Button, Card, CardContent, Input } from '@/components/ui';
import type {
  AssessmentType,
  ParsedAssessmentData,
  WorkingGeniusData,
  CliftonStrengthsData,
  EnneagramData,
  BigFiveData,
  MBTIData,
  PredictiveIndexData,
  HoganData,
} from '@/types';

interface ManualEntryFormProps {
  type: AssessmentType;
  onSubmit: (data: ParsedAssessmentData) => void;
  onCancel: () => void;
}

export default function ManualEntryForm({ type, onSubmit, onCancel }: ManualEntryFormProps) {
  switch (type) {
    case 'working_genius':
      return <WorkingGeniusForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'cliftonstrengths':
      return <CliftonStrengthsForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'enneagram':
      return <EnneagramForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'big_five':
      return <BigFiveForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'mbti':
      return <MBTIForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'predictive_index':
      return <PredictiveIndexForm onSubmit={onSubmit} onCancel={onCancel} />;
    case 'hogan':
      return <HoganForm onSubmit={onSubmit} onCancel={onCancel} />;
    default:
      return <p>Unknown assessment type</p>;
  }
}

const WORKING_GENIUS_TYPES = ['Wonder', 'Invention', 'Discernment', 'Galvanizing', 'Enablement', 'Tenacity'];

function WorkingGeniusForm({ onSubmit, onCancel }: { onSubmit: (data: WorkingGeniusData) => void; onCancel: () => void }) {
  const [geniuses, setGeniuses] = useState<string[]>([]);
  const [competencies, setCompetencies] = useState<string[]>([]);
  const [frustrations, setFrustrations] = useState<string[]>([]);

  const handleToggle = (type: string) => {
    // Remove from all categories first
    setGeniuses(prev => prev.filter(t => t !== type));
    setCompetencies(prev => prev.filter(t => t !== type));
    setFrustrations(prev => prev.filter(t => t !== type));

    // Then add to appropriate category based on current state
    if (geniuses.includes(type)) {
      // Was genius, now remove
    } else if (competencies.includes(type)) {
      setFrustrations(prev => [...prev, type]);
    } else if (frustrations.includes(type)) {
      // Was frustration, now remove
    } else {
      // Not assigned, make it a genius
      if (geniuses.length < 2) {
        setGeniuses(prev => [...prev, type]);
      } else if (competencies.length < 2) {
        setCompetencies(prev => [...prev, type]);
      } else {
        setFrustrations(prev => [...prev, type]);
      }
    }
  };

  const setCategory = (type: string, category: 'genius' | 'competency' | 'frustration') => {
    setGeniuses(prev => prev.filter(t => t !== type));
    setCompetencies(prev => prev.filter(t => t !== type));
    setFrustrations(prev => prev.filter(t => t !== type));

    if (category === 'genius') setGeniuses(prev => [...prev, type]);
    else if (category === 'competency') setCompetencies(prev => [...prev, type]);
    else setFrustrations(prev => [...prev, type]);
  };

  const isValid = geniuses.length === 2 && competencies.length === 2 && frustrations.length === 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      onSubmit({
        type: 'working_genius',
        geniuses,
        competencies,
        frustrations,
      });
    }
  };

  const getCategory = (type: string): 'genius' | 'competency' | 'frustration' | null => {
    if (geniuses.includes(type)) return 'genius';
    if (competencies.includes(type)) return 'competency';
    if (frustrations.includes(type)) return 'frustration';
    return null;
  };

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit}>
          <p className="text-sm text-stone-600 mb-4">
            Select 2 Geniuses, 2 Competencies, and 2 Frustrations from the six types.
          </p>

          <div className="space-y-3 mb-6">
            {WORKING_GENIUS_TYPES.map((type) => {
              const category = getCategory(type);
              return (
                <div key={type} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                  <span className="font-medium text-stone-800">{type}</span>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setCategory(type, 'genius')}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        category === 'genius'
                          ? 'bg-green-600 text-white'
                          : 'bg-stone-200 text-stone-600 hover:bg-green-100'
                      }`}
                    >
                      Genius
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory(type, 'competency')}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        category === 'competency'
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-200 text-stone-600 hover:bg-amber-100'
                      }`}
                    >
                      Competency
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory(type, 'frustration')}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        category === 'frustration'
                          ? 'bg-red-600 text-white'
                          : 'bg-stone-200 text-stone-600 hover:bg-red-100'
                      }`}
                    >
                      Frustration
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-sm text-stone-500 mb-4">
            Selected: {geniuses.length}/2 Geniuses, {competencies.length}/2 Competencies, {frustrations.length}/2 Frustrations
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isValid}>
              Continue
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

const CLIFTON_THEMES = [
  'Achiever', 'Activator', 'Adaptability', 'Analytical', 'Arranger',
  'Belief', 'Command', 'Communication', 'Competition', 'Connectedness',
  'Consistency', 'Context', 'Deliberative', 'Developer', 'Discipline',
  'Empathy', 'Focus', 'Futuristic', 'Harmony', 'Ideation',
  'Includer', 'Individualization', 'Input', 'Intellection', 'Learner',
  'Maximizer', 'Positivity', 'Relator', 'Responsibility', 'Restorative',
  'Self-Assurance', 'Significance', 'Strategic', 'Woo',
];

function CliftonStrengthsForm({ onSubmit, onCancel }: { onSubmit: (data: CliftonStrengthsData) => void; onCancel: () => void }) {
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);

  const handleThemeToggle = (theme: string) => {
    setSelectedThemes(prev => {
      if (prev.includes(theme)) {
        return prev.filter(t => t !== theme);
      }
      return [...prev, theme];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedThemes.length >= 5) {
      onSubmit({
        type: 'cliftonstrengths',
        themes: selectedThemes.map((name, index) => ({ rank: index + 1, name })),
      });
    }
  };

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit}>
          <p className="text-sm text-stone-600 mb-4">
            Select your top 5 (or more) strengths in order. Click themes to add them.
          </p>

          {selectedThemes.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-stone-700 mb-2">Your Top Themes (in order)</h4>
              <div className="flex flex-wrap gap-2">
                {selectedThemes.map((theme, index) => (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => handleThemeToggle(theme)}
                    className="px-3 py-1 bg-stone-800 text-white rounded-full text-sm flex items-center"
                  >
                    <span className="mr-2">{index + 1}.</span>
                    {theme}
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <h4 className="text-sm font-medium text-stone-700 mb-2">All Themes</h4>
            <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto p-2 border border-stone-200 rounded-lg">
              {CLIFTON_THEMES.filter(t => !selectedThemes.includes(t)).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => handleThemeToggle(theme)}
                  className="px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm hover:bg-stone-200 transition-colors"
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={selectedThemes.length < 5}>
              Continue ({selectedThemes.length} selected)
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

const ENNEAGRAM_TYPES: { number: number; name: string }[] = [
  { number: 1, name: 'The Reformer' },
  { number: 2, name: 'The Helper' },
  { number: 3, name: 'The Achiever' },
  { number: 4, name: 'The Individualist' },
  { number: 5, name: 'The Investigator' },
  { number: 6, name: 'The Loyalist' },
  { number: 7, name: 'The Enthusiast' },
  { number: 8, name: 'The Challenger' },
  { number: 9, name: 'The Peacemaker' },
];

function EnneagramForm({ onSubmit, onCancel }: { onSubmit: (data: EnneagramData) => void; onCancel: () => void }) {
  const [coreType, setCoreType] = useState<number | null>(null);
  const [wing, setWing] = useState<number | null>(null);
  const [instinctualVariant, setInstinctualVariant] = useState<'sp' | 'so' | 'sx' | null>(null);

  const getWingOptions = () => {
    if (!coreType) return [];
    const prev = coreType === 1 ? 9 : coreType - 1;
    const next = coreType === 9 ? 1 : coreType + 1;
    return [prev, next];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (coreType) {
      const typeInfo = ENNEAGRAM_TYPES.find(t => t.number === coreType);
      onSubmit({
        type: 'enneagram',
        core_type: coreType,
        type_name: typeInfo?.name || '',
        wing,
        instinctual_variant: instinctualVariant,
      });
    }
  };

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Core Type</label>
            <div className="grid grid-cols-3 gap-2">
              {ENNEAGRAM_TYPES.map((type) => (
                <button
                  key={type.number}
                  type="button"
                  onClick={() => {
                    setCoreType(type.number);
                    setWing(null);
                  }}
                  className={`p-3 rounded-lg text-left transition-colors ${
                    coreType === type.number
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span className="font-bold">{type.number}</span>
                  <span className="block text-xs mt-1 opacity-80">{type.name}</span>
                </button>
              ))}
            </div>
          </div>

          {coreType && (
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Wing (optional)</label>
              <div className="flex space-x-2">
                {getWingOptions().map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWing(wing === w ? null : w)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      wing === w
                        ? 'bg-stone-800 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    w{w}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Instinctual Variant (optional)</label>
            <div className="flex space-x-2">
              {[
                { value: 'sp' as const, label: 'Self-Preservation' },
                { value: 'so' as const, label: 'Social' },
                { value: 'sx' as const, label: 'Sexual/One-to-One' },
              ].map((variant) => (
                <button
                  key={variant.value}
                  type="button"
                  onClick={() => setInstinctualVariant(instinctualVariant === variant.value ? null : variant.value)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    instinctualVariant === variant.value
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {variant.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={!coreType}>
              Continue
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function BigFiveForm({ onSubmit, onCancel }: { onSubmit: (data: BigFiveData) => void; onCancel: () => void }) {
  const [openness, setOpenness] = useState(50);
  const [conscientiousness, setConscientiousness] = useState(50);
  const [extraversion, setExtraversion] = useState(50);
  const [agreeableness, setAgreeableness] = useState(50);
  const [neuroticism, setNeuroticism] = useState(50);
  const [scale, setScale] = useState<'percentile' | 'raw' | 'sten'>('percentile');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type: 'big_five',
      openness,
      conscientiousness,
      extraversion,
      agreeableness,
      neuroticism,
      scale,
    });
  };

  const traits = [
    { key: 'openness', label: 'Openness', value: openness, setter: setOpenness },
    { key: 'conscientiousness', label: 'Conscientiousness', value: conscientiousness, setter: setConscientiousness },
    { key: 'extraversion', label: 'Extraversion', value: extraversion, setter: setExtraversion },
    { key: 'agreeableness', label: 'Agreeableness', value: agreeableness, setter: setAgreeableness },
    { key: 'neuroticism', label: 'Neuroticism', value: neuroticism, setter: setNeuroticism },
  ];

  const maxValue = scale === 'sten' ? 10 : 100;

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Score Scale</label>
            <div className="flex space-x-2">
              {(['percentile', 'raw', 'sten'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScale(s)}
                  className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                    scale === s
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {traits.map((trait) => (
              <div key={trait.key}>
                <div className="flex justify-between text-sm mb-1">
                  <label className="text-stone-700">{trait.label}</label>
                  <span className="text-stone-600">{trait.value}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxValue}
                  value={trait.value}
                  onChange={(e) => trait.setter(parseInt(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function MBTIDimension<T extends string>({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  state,
  onChange,
}: {
  leftLabel: string;
  leftValue: T;
  rightLabel: string;
  rightValue: T;
  state: { preference: T; strength: number };
  onChange: (state: { preference: T; strength: number }) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <button
          type="button"
          onClick={() => onChange({ ...state, preference: leftValue })}
          className={`px-3 py-1 rounded transition-colors ${
            state.preference === leftValue
              ? 'bg-stone-800 text-white'
              : 'bg-stone-100 text-stone-600'
          }`}
        >
          {leftLabel} ({leftValue})
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...state, preference: rightValue })}
          className={`px-3 py-1 rounded transition-colors ${
            state.preference === rightValue
              ? 'bg-stone-800 text-white'
              : 'bg-stone-100 text-stone-600'
          }`}
        >
          {rightLabel} ({rightValue})
        </button>
      </div>
      <div>
        <label className="text-xs text-stone-500">Preference Strength: {state.strength}%</label>
        <input
          type="range"
          min="51"
          max="100"
          value={state.strength}
          onChange={(e) => onChange({ ...state, strength: parseInt(e.target.value) })}
          className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
}

function MBTIForm({ onSubmit, onCancel }: { onSubmit: (data: MBTIData) => void; onCancel: () => void }) {
  const [ei, setEi] = useState<{ preference: 'E' | 'I'; strength: number }>({ preference: 'E', strength: 50 });
  const [sn, setSn] = useState<{ preference: 'S' | 'N'; strength: number }>({ preference: 'S', strength: 50 });
  const [tf, setTf] = useState<{ preference: 'T' | 'F'; strength: number }>({ preference: 'T', strength: 50 });
  const [jp, setJp] = useState<{ preference: 'J' | 'P'; strength: number }>({ preference: 'J', strength: 50 });

  const fourLetter = `${ei.preference}${sn.preference}${tf.preference}${jp.preference}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type: 'mbti',
      four_letter: fourLetter,
      extraversion_introversion: ei,
      sensing_intuition: sn,
      thinking_feeling: tf,
      judging_perceiving: jp,
    });
  };

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center mb-4">
            <span className="text-3xl font-bold text-stone-800">{fourLetter}</span>
          </div>

          <MBTIDimension
            leftLabel="Extraversion"
            leftValue="E"
            rightLabel="Introversion"
            rightValue="I"
            state={ei}
            onChange={setEi}
          />
          <MBTIDimension
            leftLabel="Sensing"
            leftValue="S"
            rightLabel="Intuition"
            rightValue="N"
            state={sn}
            onChange={setSn}
          />
          <MBTIDimension
            leftLabel="Thinking"
            leftValue="T"
            rightLabel="Feeling"
            rightValue="F"
            state={tf}
            onChange={setTf}
          />
          <MBTIDimension
            leftLabel="Judging"
            leftValue="J"
            rightLabel="Perceiving"
            rightValue="P"
            state={jp}
            onChange={setJp}
          />

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PredictiveIndexForm({ onSubmit, onCancel }: { onSubmit: (data: PredictiveIndexData) => void; onCancel: () => void }) {
  const [dominance, setDominance] = useState(50);
  const [extraversion, setExtraversion] = useState(50);
  const [patience, setPatience] = useState(50);
  const [formality, setFormality] = useState(50);
  const [pattern, setPattern] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type: 'predictive_index',
      a_dominance: dominance,
      b_extraversion: extraversion,
      c_patience: patience,
      d_formality: formality,
      pattern: pattern || null,
    });
  };

  const factors = [
    { key: 'dominance', label: 'A - Dominance', value: dominance, setter: setDominance },
    { key: 'extraversion', label: 'B - Extraversion', value: extraversion, setter: setExtraversion },
    { key: 'patience', label: 'C - Patience', value: patience, setter: setPatience },
    { key: 'formality', label: 'D - Formality', value: formality, setter: setFormality },
  ];

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Reference Profile / Pattern (optional)"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="e.g., Strategist, Maverick, Captain..."
          />

          <div className="space-y-4">
            {factors.map((factor) => (
              <div key={factor.key}>
                <div className="flex justify-between text-sm mb-1">
                  <label className="text-stone-700">{factor.label}</label>
                  <span className="text-stone-600">{factor.value}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={factor.value}
                  onChange={(e) => factor.setter(parseInt(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

const HOGAN_HPI_SCALES = ['Adjustment', 'Ambition', 'Sociability', 'Interpersonal Sensitivity', 'Prudence', 'Inquisitive', 'Learning Approach'];
const HOGAN_HDS_SCALES = ['Excitable', 'Skeptical', 'Cautious', 'Reserved', 'Leisurely', 'Bold', 'Mischievous', 'Colorful', 'Imaginative', 'Diligent', 'Dutiful'];
const HOGAN_MVPI_SCALES = ['Recognition', 'Power', 'Hedonism', 'Altruistic', 'Affiliation', 'Tradition', 'Security', 'Commerce', 'Aesthetics', 'Science'];

function HoganForm({ onSubmit, onCancel }: { onSubmit: (data: HoganData) => void; onCancel: () => void }) {
  const [hpi, setHpi] = useState<Record<string, number>>({});
  const [hds, setHds] = useState<Record<string, number>>({});
  const [mvpi, setMvpi] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<'hpi' | 'hds' | 'mvpi'>('hpi');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type: 'hogan',
      hpi,
      hds,
      mvpi,
    });
  };

  const renderScales = (scales: string[], values: Record<string, number>, setter: React.Dispatch<React.SetStateAction<Record<string, number>>>) => (
    <div className="space-y-4 max-h-64 overflow-y-auto">
      {scales.map((scale) => (
        <div key={scale}>
          <div className="flex justify-between text-sm mb-1">
            <label className="text-stone-700">{scale}</label>
            <span className="text-stone-600">{values[scale] ?? 50}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={values[scale] ?? 50}
            onChange={(e) => setter(prev => ({ ...prev, [scale]: parseInt(e.target.value) }))}
            className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      ))}
    </div>
  );

  return (
    <Card>
      <CardContent className="py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <p className="text-sm text-stone-600">
            Enter your Hogan assessment scores. You can fill in whichever assessments you have.
          </p>

          <div className="flex border-b border-stone-200">
            {(['hpi', 'hds', 'mvpi'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors uppercase ${
                  activeTab === tab
                    ? 'border-stone-800 text-stone-800'
                    : 'border-transparent text-stone-500 hover:text-stone-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'hpi' && renderScales(HOGAN_HPI_SCALES, hpi, setHpi)}
          {activeTab === 'hds' && renderScales(HOGAN_HDS_SCALES, hds, setHds)}
          {activeTab === 'mvpi' && renderScales(HOGAN_MVPI_SCALES, mvpi, setMvpi)}

          <div className="flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
