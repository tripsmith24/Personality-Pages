'use client';

import { Button, Card, CardHeader, CardContent, Alert } from '@/components/ui';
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

interface AssessmentReviewProps {
  type: AssessmentType;
  parsedData: ParsedAssessmentData;
  rawText: string;
  onConfirm: () => void;
  onEdit: () => void;
  onManualEntry: () => void;
  loading: boolean;
  error: string | null;
}

const TYPE_LABELS: Record<AssessmentType, string> = {
  working_genius: 'Working Genius',
  cliftonstrengths: 'CliftonStrengths',
  enneagram: 'Enneagram',
  big_five: 'Big Five',
  mbti: 'MBTI',
  predictive_index: 'Predictive Index',
  hogan: 'Hogan',
};

export default function AssessmentReview({
  type,
  parsedData,
  rawText,
  onConfirm,
  onEdit,
  onManualEntry,
  loading,
  error,
}: AssessmentReviewProps) {
  const renderParsedData = () => {
    switch (type) {
      case 'working_genius':
        return <WorkingGeniusReview data={parsedData as WorkingGeniusData} />;
      case 'cliftonstrengths':
        return <CliftonStrengthsReview data={parsedData as CliftonStrengthsData} />;
      case 'enneagram':
        return <EnneagramReview data={parsedData as EnneagramData} />;
      case 'big_five':
        return <BigFiveReview data={parsedData as BigFiveData} />;
      case 'mbti':
        return <MBTIReview data={parsedData as MBTIData} />;
      case 'predictive_index':
        return <PredictiveIndexReview data={parsedData as PredictiveIndexData} />;
      case 'hogan':
        return <HoganReview data={parsedData as HoganData} />;
      default:
        return <p className="text-stone-500">Unknown assessment type</p>;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={onEdit}
        className="flex items-center text-stone-600 hover:text-stone-800 mb-4"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>

      <h1 className="text-2xl font-semibold text-stone-800 mb-2">
        Review Your {TYPE_LABELS[type]} Results
      </h1>
      <p className="text-stone-600 mb-6">
        Please verify that the extracted information is correct before saving.
      </p>

      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Extracted Results</h2>
        </CardHeader>
        <CardContent>
          {renderParsedData()}
        </CardContent>
      </Card>

      {rawText && rawText !== 'Manually entered' && (
        <Card className="mb-6">
          <CardHeader>
            <h2 className="text-lg font-medium text-stone-800">Source Text</h2>
          </CardHeader>
          <CardContent>
            <div className="max-h-48 overflow-y-auto text-sm text-stone-600 bg-stone-50 p-3 rounded-lg">
              <pre className="whitespace-pre-wrap font-sans">{rawText}</pre>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center">
        <button
          onClick={onManualEntry}
          className="text-stone-600 hover:text-stone-800 text-sm"
        >
          Results not correct? Enter manually
        </button>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={onEdit}>
            Re-upload
          </Button>
          <Button onClick={onConfirm} loading={loading}>
            Confirm & Save
          </Button>
        </div>
      </div>
    </div>
  );
}

function WorkingGeniusReview({ data }: { data: WorkingGeniusData }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Geniuses (Your Natural Strengths)</h3>
        <div className="flex flex-wrap gap-2">
          {data.geniuses.map((g) => (
            <span key={g} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
              {g}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Competencies (You Can Do These)</h3>
        <div className="flex flex-wrap gap-2">
          {data.competencies.map((c) => (
            <span key={c} className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
              {c}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Frustrations (Draining for You)</h3>
        <div className="flex flex-wrap gap-2">
          {data.frustrations.map((f) => (
            <span key={f} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CliftonStrengthsReview({ data }: { data: CliftonStrengthsData }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-stone-700 mb-3">Your Strengths Themes</h3>
      <div className="space-y-2">
        {data.themes.slice(0, 10).map((theme) => (
          <div key={theme.rank} className="flex items-center">
            <span className="w-8 h-8 flex items-center justify-center bg-stone-100 rounded-full text-sm font-medium text-stone-600 mr-3">
              {theme.rank}
            </span>
            <span className="text-stone-800">{theme.name}</span>
          </div>
        ))}
        {data.themes.length > 10 && (
          <p className="text-sm text-stone-500 mt-2">
            + {data.themes.length - 10} more themes
          </p>
        )}
      </div>
    </div>
  );
}

function EnneagramReview({ data }: { data: EnneagramData }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center">
        <span className="text-4xl font-bold text-stone-800 mr-4">Type {data.core_type}</span>
        <span className="text-xl text-stone-600">{data.type_name}</span>
      </div>
      {data.wing && (
        <p className="text-stone-600">
          Wing: <span className="font-medium">{data.wing}</span>
        </p>
      )}
      {data.instinctual_variant && (
        <p className="text-stone-600">
          Instinctual Variant:{' '}
          <span className="font-medium">
            {data.instinctual_variant === 'sp' && 'Self-Preservation (SP)'}
            {data.instinctual_variant === 'so' && 'Social (SO)'}
            {data.instinctual_variant === 'sx' && 'Sexual/One-to-One (SX)'}
          </span>
        </p>
      )}
    </div>
  );
}

function BigFiveReview({ data }: { data: BigFiveData }) {
  const traits = [
    { key: 'openness', label: 'Openness', value: data.openness },
    { key: 'conscientiousness', label: 'Conscientiousness', value: data.conscientiousness },
    { key: 'extraversion', label: 'Extraversion', value: data.extraversion },
    { key: 'agreeableness', label: 'Agreeableness', value: data.agreeableness },
    { key: 'neuroticism', label: 'Neuroticism', value: data.neuroticism },
  ];

  const maxValue = data.scale === 'percentile' ? 100 : data.scale === 'sten' ? 10 : 100;

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">Scale: {data.scale}</p>
      {traits.map((trait) => (
        <div key={trait.key}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-stone-700">{trait.label}</span>
            <span className="text-stone-600">{trait.value}</span>
          </div>
          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-600 rounded-full"
              style={{ width: `${(trait.value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function MBTIReview({ data }: { data: MBTIData }) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <span className="text-4xl font-bold text-stone-800">{data.four_letter}</span>
      </div>
      <div className="space-y-3">
        <PreferenceBar
          left="Extraversion (E)"
          right="Introversion (I)"
          preference={data.extraversion_introversion.preference}
          strength={data.extraversion_introversion.strength}
        />
        <PreferenceBar
          left="Sensing (S)"
          right="Intuition (N)"
          preference={data.sensing_intuition.preference}
          strength={data.sensing_intuition.strength}
        />
        <PreferenceBar
          left="Thinking (T)"
          right="Feeling (F)"
          preference={data.thinking_feeling.preference}
          strength={data.thinking_feeling.strength}
        />
        <PreferenceBar
          left="Judging (J)"
          right="Perceiving (P)"
          preference={data.judging_perceiving.preference}
          strength={data.judging_perceiving.strength}
        />
      </div>
    </div>
  );
}

function PreferenceBar({
  left,
  right,
  preference,
  strength,
}: {
  left: string;
  right: string;
  preference: string;
  strength: number;
}) {
  const isLeft = preference === left.charAt(left.length - 2);

  return (
    <div>
      <div className="flex justify-between text-xs text-stone-500 mb-1">
        <span className={isLeft ? 'font-medium text-stone-700' : ''}>{left}</span>
        <span className={!isLeft ? 'font-medium text-stone-700' : ''}>{right}</span>
      </div>
      <div className="h-2 bg-stone-200 rounded-full relative">
        <div
          className="absolute top-0 h-full bg-stone-600 rounded-full"
          style={{
            width: `${strength}%`,
            left: isLeft ? 0 : 'auto',
            right: isLeft ? 'auto' : 0,
          }}
        />
      </div>
    </div>
  );
}

function PredictiveIndexReview({ data }: { data: PredictiveIndexData }) {
  const factors = [
    { key: 'a_dominance', label: 'A (Dominance)', value: data.a_dominance },
    { key: 'b_extraversion', label: 'B (Extraversion)', value: data.b_extraversion },
    { key: 'c_patience', label: 'C (Patience)', value: data.c_patience },
    { key: 'd_formality', label: 'D (Formality)', value: data.d_formality },
  ];

  return (
    <div className="space-y-4">
      {data.pattern && (
        <div className="mb-4">
          <span className="text-sm text-stone-500">Pattern:</span>
          <span className="ml-2 font-medium text-stone-800">{data.pattern}</span>
        </div>
      )}
      {factors.map((factor) => (
        <div key={factor.key}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-stone-700">{factor.label}</span>
            <span className="text-stone-600">{factor.value}</span>
          </div>
          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-600 rounded-full"
              style={{ width: `${(factor.value / 100) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function HoganReview({ data }: { data: HoganData }) {
  const renderScores = (scores: Record<string, number>, title: string) => (
    <div className="mb-6">
      <h4 className="text-sm font-medium text-stone-700 mb-3">{title}</h4>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(scores).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between text-sm">
            <span className="text-stone-600 truncate mr-2">{key}</span>
            <span className="font-medium text-stone-800">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {Object.keys(data.hpi).length > 0 && renderScores(data.hpi, 'HPI (Personality Inventory)')}
      {Object.keys(data.hds).length > 0 && renderScores(data.hds, 'HDS (Development Survey)')}
      {Object.keys(data.mvpi).length > 0 && renderScores(data.mvpi, 'MVPI (Motives, Values, Preferences)')}
    </div>
  );
}
