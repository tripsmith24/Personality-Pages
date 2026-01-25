/* eslint-disable @next/next/no-img-element */
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui';
import { GenerateSummaryButton } from '@/components/generate-summary-button';
import Link from 'next/link';
import type { Profile, Assessment, ProfileSummary, ProfileSummaryContent } from '@/types';

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single() as { data: Profile | null };

  // Fetch confirmed assessments
  const { data: assessments } = await supabase
    .from('assessments')
    .select('*')
    .eq('user_id', user!.id)
    .eq('confirmed', true)
    .order('created_at', { ascending: false }) as { data: Assessment[] | null };

  // Fetch latest summary
  const { data: summary } = await supabase
    .from('profile_summaries')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single() as { data: ProfileSummary | null };

  const hasAssessments = assessments && assessments.length > 0;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="flex flex-col sm:flex-row gap-6 items-start">
        {/* Profile Photo */}
        <div className="flex-shrink-0">
          {profile?.photo_url ? (
            <img
              src={profile.photo_url}
              alt=""
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-white shadow-md"
            />
          ) : (
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-stone-200 flex items-center justify-center border-4 border-white shadow-md">
              <span className="text-4xl font-medium text-stone-500">
                {(profile?.name || user?.email || '?').charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-semibold text-stone-800 mb-1">
            {profile?.name || 'Welcome!'}
          </h1>
          {profile?.headline && (
            <p className="text-lg text-stone-600 mb-4">{profile.headline}</p>
          )}

          {/* AI Summary or Getting Started */}
          {summary?.content ? (
            <Card className="mt-4">
              <CardContent className="py-4">
                <p className="text-stone-700 leading-relaxed">
                  {typeof summary.content === 'object' && 'summary' in summary.content
                    ? (summary.content as { summary: string }).summary
                    : 'Your personality summary will appear here.'}
                </p>
              </CardContent>
            </Card>
          ) : hasAssessments ? (
            <Card className="mt-4 border-amber-200 bg-amber-50">
              <CardContent className="py-4">
                <p className="text-amber-800">
                  You have assessments uploaded. Generate your AI summary to see
                  insights about your personality.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="mt-4 border-stone-200 bg-stone-100">
              <CardContent className="py-4">
                <p className="text-stone-600">
                  Upload your first assessment to get started with your
                  personality portfolio.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-6">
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
            {hasAssessments && (
              <GenerateSummaryButton hasExistingSummary={!!summary?.content} />
            )}
          </div>
        </div>
      </section>

      {/* Personality Insights Section */}
      {summary?.content && typeof summary.content === 'object' && (
        <section>
          <h2 className="text-xl font-semibold text-stone-800 mb-4">
            Personality Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summary.content.communication_conflict && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Communication & Conflict
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.communication_conflict}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.decision_making && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Decision Making
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.decision_making}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.stress_depletion && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Stress & Energy
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.stress_depletion}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.blind_spots && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Growth Edges
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.blind_spots}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.team_needs && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Team & Environment Needs
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.team_needs}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.tired_leadership && (
              <Card>
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Under Pressure
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.tired_leadership}
                  </p>
                </CardContent>
              </Card>
            )}
            {summary.content.best_fit_roles && (
              <Card className="md:col-span-2">
                <CardContent className="py-5">
                  <h3 className="font-medium text-stone-800 mb-2">
                    Best Fit Roles & Environments
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {summary.content.best_fit_roles}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* Assessment Grid */}
      <section>
        <h2 className="text-xl font-semibold text-stone-800 mb-4">
          Your Assessments
        </h2>

        {hasAssessments ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assessments.map((assessment) => (
              <Card key={assessment.id} className="hover:shadow-md transition-shadow">
                <CardContent className="py-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-stone-800 capitalize">
                        {assessment.type.replace('_', ' ')}
                      </h3>
                      <p className="text-sm text-stone-500 mt-1">
                        Added{' '}
                        {new Date(assessment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-stone-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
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
                Upload your first assessment
              </Link>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
