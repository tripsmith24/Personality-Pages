import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui';
import Link from 'next/link';
import type { Assessment, AssessmentType } from '@/types';

const TYPE_LABELS: Record<AssessmentType, string> = {
  working_genius: 'Working Genius',
  cliftonstrengths: 'CliftonStrengths',
  enneagram: 'Enneagram',
  big_five: 'Big Five',
  mbti: 'MBTI',
  predictive_index: 'Predictive Index',
  hogan: 'Hogan',
};

const TYPE_ICONS: Record<AssessmentType, string> = {
  working_genius: 'W',
  cliftonstrengths: 'CS',
  enneagram: 'E',
  big_five: 'B5',
  mbti: 'MB',
  predictive_index: 'PI',
  hogan: 'H',
};

function getAssessmentSummary(assessment: Assessment): string {
  if (!assessment.parsed_data) return 'No data';

  const data = assessment.parsed_data;

  switch (data.type) {
    case 'working_genius':
      return `Geniuses: ${data.geniuses.join(', ')}`;
    case 'cliftonstrengths':
      return data.themes.slice(0, 5).map(t => t.name).join(', ');
    case 'enneagram':
      return `Type ${data.core_type}${data.wing ? `w${data.wing}` : ''} - ${data.type_name}`;
    case 'big_five':
      return `O:${data.openness} C:${data.conscientiousness} E:${data.extraversion} A:${data.agreeableness} N:${data.neuroticism}`;
    case 'mbti':
      return data.four_letter;
    case 'predictive_index':
      return data.pattern || `A:${data.a_dominance} B:${data.b_extraversion} C:${data.c_patience} D:${data.d_formality}`;
    case 'hogan':
      const parts = [];
      if (Object.keys(data.hpi).length > 0) parts.push('HPI');
      if (Object.keys(data.hds).length > 0) parts.push('HDS');
      if (Object.keys(data.mvpi).length > 0) parts.push('MVPI');
      return parts.join(', ') || 'No data';
    default:
      return 'View details';
  }
}

export default async function AssessmentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: assessments } = await supabase
    .from('assessments')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false }) as { data: Assessment[] | null };

  const confirmedAssessments = assessments?.filter(a => a.confirmed) || [];
  const draftAssessments = assessments?.filter(a => !a.confirmed) || [];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-800">
            Your Assessments
          </h1>
          <p className="text-stone-600 mt-1">
            Manage your personality assessments and add new ones.
          </p>
        </div>
        <Link
          href="/assessments/new"
          className="inline-flex items-center px-4 py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-700 transition-colors text-sm font-medium"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Assessment
        </Link>
      </div>

      {/* Draft Assessments */}
      {draftAssessments.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-medium text-stone-700 mb-3">Drafts</h2>
          <div className="space-y-3">
            {draftAssessments.map((assessment) => (
              <Card key={assessment.id} className="border-amber-200 bg-amber-50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                        <span className="text-amber-700 font-semibold">
                          {TYPE_ICONS[assessment.type]}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-medium text-stone-800">
                          {TYPE_LABELS[assessment.type]}
                        </h3>
                        <p className="text-sm text-amber-700">
                          Draft - needs confirmation
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/assessments/${assessment.id}`}
                      className="text-stone-600 hover:text-stone-800"
                    >
                      Continue
                      <svg
                        className="w-4 h-4 inline ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Confirmed Assessments */}
      {confirmedAssessments.length > 0 ? (
        <div className="space-y-3">
          {confirmedAssessments.map((assessment) => (
            <Card key={assessment.id} className="hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-stone-100 flex items-center justify-center">
                      <span className="text-stone-600 font-semibold">
                        {TYPE_ICONS[assessment.type]}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-stone-800">
                        {TYPE_LABELS[assessment.type]}
                      </h3>
                      <p className="text-sm text-stone-500 mt-0.5">
                        {getAssessmentSummary(assessment)}
                      </p>
                      <p className="text-xs text-stone-400 mt-1">
                        Added {new Date(assessment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/assessments/${assessment.id}`}
                    className="text-stone-500 hover:text-stone-800 p-2"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-2 border-stone-300 bg-transparent">
          <CardContent className="py-12 text-center">
            <svg
              className="w-12 h-12 text-stone-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-stone-700 mb-2">
              No assessments yet
            </h3>
            <p className="text-stone-500 mb-4 max-w-sm mx-auto">
              Upload results from Working Genius, CliftonStrengths, Enneagram,
              or other assessments to build your personality profile.
            </p>
            <Link
              href="/assessments/new"
              className="inline-flex items-center px-4 py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-700 transition-colors text-sm font-medium"
            >
              Add your first assessment
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Assessment Types Info */}
      <div className="mt-12">
        <h2 className="text-lg font-medium text-stone-700 mb-4">
          Supported Assessments
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <div
              key={type}
              className="p-3 bg-stone-50 rounded-lg text-center"
            >
              <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center mx-auto mb-2">
                <span className="text-sm font-medium text-stone-600">
                  {TYPE_ICONS[type as AssessmentType]}
                </span>
              </div>
              <span className="text-sm text-stone-600">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
