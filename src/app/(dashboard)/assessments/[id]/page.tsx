'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button, Card, CardHeader, CardContent, Alert } from '@/components/ui';
import type {
  Assessment,
  AssessmentType,
  WorkingGeniusData,
  CliftonStrengthsData,
  EnneagramData,
  BigFiveData,
  MBTIData,
  PredictiveIndexData,
  HoganData,
} from '@/types';
import Link from 'next/link';

const TYPE_LABELS: Record<AssessmentType, string> = {
  working_genius: 'Working Genius',
  cliftonstrengths: 'CliftonStrengths',
  enneagram: 'Enneagram',
  big_five: 'Big Five',
  mbti: 'MBTI',
  predictive_index: 'Predictive Index',
  hogan: 'Hogan',
};

export default function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAssessment() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('assessments')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single() as { data: Assessment | null; error: Error | null };

      if (fetchError || !data) {
        setError('Assessment not found');
      } else {
        setAssessment(data);
      }
      setLoading(false);
    }

    loadAssessment();
  }, [id, supabase, router]);

  const handleDelete = async () => {
    if (!assessment) return;

    setDeleting(true);
    setError(null);

    try {
      // Delete file from storage if exists
      if (assessment.raw_file_url) {
        const urlPath = assessment.raw_file_url.split('/assessments/')[1];
        if (urlPath) {
          await supabase.storage.from('assessments').remove([urlPath]);
        }
      }

      // Delete assessment record
      const { error: deleteError } = await supabase
        .from('assessments')
        .delete()
        .eq('id', assessment.id);

      if (deleteError) throw deleteError;

      router.push('/assessments');
      router.refresh();
    } catch {
      setError('Failed to delete assessment');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-800"></div>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert variant="error">{error || 'Assessment not found'}</Alert>
        <Link
          href="/assessments"
          className="inline-flex items-center text-stone-600 hover:text-stone-800 mt-4"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to assessments
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/assessments"
        className="inline-flex items-center text-stone-600 hover:text-stone-800 mb-4"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to assessments
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-800">
            {TYPE_LABELS[assessment.type]}
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Added {new Date(assessment.created_at).toLocaleDateString()}
          </p>
        </div>
        {!assessment.confirmed && (
          <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm">
            Draft
          </span>
        )}
      </div>

      {/* Assessment Data */}
      <Card className="mb-6">
        <CardHeader>
          <h2 className="text-lg font-medium text-stone-800">Results</h2>
        </CardHeader>
        <CardContent>
          {assessment.parsed_data ? (
            <AssessmentDataDisplay data={assessment.parsed_data} />
          ) : (
            <p className="text-stone-500">No parsed data available</p>
          )}
        </CardContent>
      </Card>

      {/* Raw Text */}
      {assessment.raw_text && assessment.raw_text !== 'Manually entered' && (
        <Card className="mb-6">
          <CardHeader>
            <h2 className="text-lg font-medium text-stone-800">Source Text</h2>
          </CardHeader>
          <CardContent>
            <div className="max-h-48 overflow-y-auto text-sm text-stone-600 bg-stone-50 p-3 rounded-lg">
              <pre className="whitespace-pre-wrap font-sans">{assessment.raw_text}</pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card className="border-red-200">
        <CardHeader>
          <h2 className="text-lg font-medium text-red-700">Danger Zone</h2>
        </CardHeader>
        <CardContent>
          {showDeleteConfirm ? (
            <div>
              <p className="text-stone-600 mb-4">
                Are you sure you want to delete this assessment? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={handleDelete}
                  loading={deleting}
                >
                  Yes, delete assessment
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-stone-600 mb-4">
                Permanently delete this assessment from your profile.
              </p>
              <Button
                variant="danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Assessment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AssessmentDataDisplay({ data }: { data: Assessment['parsed_data'] }) {
  if (!data) return null;

  switch (data.type) {
    case 'working_genius':
      return <WorkingGeniusDisplay data={data} />;
    case 'cliftonstrengths':
      return <CliftonStrengthsDisplay data={data} />;
    case 'enneagram':
      return <EnneagramDisplay data={data} />;
    case 'big_five':
      return <BigFiveDisplay data={data} />;
    case 'mbti':
      return <MBTIDisplay data={data} />;
    case 'predictive_index':
      return <PredictiveIndexDisplay data={data} />;
    case 'hogan':
      return <HoganDisplay data={data} />;
    default:
      return <pre className="text-sm">{JSON.stringify(data, null, 2)}</pre>;
  }
}

function WorkingGeniusDisplay({ data }: { data: WorkingGeniusData }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Geniuses</h3>
        <div className="flex flex-wrap gap-2">
          {data.geniuses.map((g) => (
            <span key={g} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
              {g}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Competencies</h3>
        <div className="flex flex-wrap gap-2">
          {data.competencies.map((c) => (
            <span key={c} className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
              {c}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-stone-700 mb-2">Frustrations</h3>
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

function CliftonStrengthsDisplay({ data }: { data: CliftonStrengthsData }) {
  return (
    <div className="space-y-2">
      {data.themes.map((theme) => (
        <div key={theme.rank} className="flex items-center">
          <span className="w-8 h-8 flex items-center justify-center bg-stone-100 rounded-full text-sm font-medium text-stone-600 mr-3">
            {theme.rank}
          </span>
          <span className="text-stone-800">{theme.name}</span>
        </div>
      ))}
    </div>
  );
}

function EnneagramDisplay({ data }: { data: EnneagramData }) {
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

function BigFiveDisplay({ data }: { data: BigFiveData }) {
  const traits = [
    { label: 'Openness', value: data.openness },
    { label: 'Conscientiousness', value: data.conscientiousness },
    { label: 'Extraversion', value: data.extraversion },
    { label: 'Agreeableness', value: data.agreeableness },
    { label: 'Neuroticism', value: data.neuroticism },
  ];

  const maxValue = data.scale === 'sten' ? 10 : 100;

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">Scale: {data.scale}</p>
      {traits.map((trait) => (
        <div key={trait.label}>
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

function MBTIDisplay({ data }: { data: MBTIData }) {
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

function PredictiveIndexDisplay({ data }: { data: PredictiveIndexData }) {
  const factors = [
    { label: 'A (Dominance)', value: data.a_dominance },
    { label: 'B (Extraversion)', value: data.b_extraversion },
    { label: 'C (Patience)', value: data.c_patience },
    { label: 'D (Formality)', value: data.d_formality },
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
        <div key={factor.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-stone-700">{factor.label}</span>
            <span className="text-stone-600">{factor.value}</span>
          </div>
          <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-stone-600 rounded-full"
              style={{ width: `${factor.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function HoganDisplay({ data }: { data: HoganData }) {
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
      {Object.keys(data.hpi).length === 0 &&
        Object.keys(data.hds).length === 0 &&
        Object.keys(data.mvpi).length === 0 && (
          <p className="text-stone-500">No Hogan data available</p>
        )}
    </div>
  );
}
