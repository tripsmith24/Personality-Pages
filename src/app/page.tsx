import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If logged in, redirect to profile
  if (user) {
    redirect('/profile');
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="py-6 px-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <span className="text-xl font-semibold text-stone-800">
            Personality Pages
          </span>
          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="text-stone-600 hover:text-stone-800 text-sm font-medium"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="bg-stone-800 text-white px-4 py-2 rounded-lg hover:bg-stone-700 transition-colors text-sm font-medium"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-4 py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-semibold text-stone-800 leading-tight mb-6">
            Understand yourself better.
            <br />
            Lead with clarity.
          </h1>
          <p className="text-xl text-stone-600 mb-8 max-w-2xl mx-auto">
            Upload your personality assessments. Get AI-powered insights that
            help you communicate, decide, and grow with intention.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center bg-stone-800 text-white px-8 py-3 rounded-lg hover:bg-stone-700 transition-colors text-lg font-medium"
          >
            Create your free profile
            <svg
              className="ml-2 w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>

        {/* Features */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-stone-700"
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
            <h3 className="text-lg font-medium text-stone-800 mb-2">
              Upload your assessments
            </h3>
            <p className="text-stone-600">
              Working Genius, CliftonStrengths, Enneagram, Big Five, MBTI, and
              more. Just upload your results.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-stone-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-stone-800 mb-2">
              Get AI-powered insights
            </h3>
            <p className="text-stone-600">
              See patterns across your assessments. Understand how you
              communicate, decide, and react under stress.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-stone-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-stone-800 mb-2">
              Reflect and grow
            </h3>
            <p className="text-stone-600">
              Chat with an AI coach about your profile. Get personalized growth
              paths based on your unique patterns.
            </p>
          </div>
        </div>

        {/* Supported Assessments */}
        <div className="mt-24 text-center">
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wider mb-6">
            Supported Assessments
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              'Working Genius',
              'CliftonStrengths',
              'Enneagram',
              'Big Five',
              'MBTI',
              'Predictive Index',
              'Hogan',
            ].map((assessment) => (
              <span
                key={assessment}
                className="px-4 py-2 bg-white border border-stone-200 rounded-full text-sm text-stone-600"
              >
                {assessment}
              </span>
            ))}
          </div>
        </div>

        {/* Privacy Note */}
        <div className="mt-24 text-center max-w-2xl mx-auto">
          <div className="bg-white border border-stone-200 rounded-2xl p-8">
            <h2 className="text-xl font-medium text-stone-800 mb-4">
              Your data stays yours
            </h2>
            <p className="text-stone-600 mb-4">
              Personality Pages is privacy-first. Your assessment data is never
              shared, sold, or used to train AI models. You can export or delete
              everything at any time.
            </p>
            <p className="text-sm text-stone-500">
              This is a personal tool for self-reflection, not a diagnostic
              service. Personality assessments describe tendencies, not destiny.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 px-4 text-center text-sm text-stone-500">
        <p>Built with care. Your personality data stays private and secure.</p>
      </footer>
    </div>
  );
}
