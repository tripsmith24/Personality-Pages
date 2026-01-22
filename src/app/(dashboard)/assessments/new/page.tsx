import { Card, CardContent } from '@/components/ui';
import Link from 'next/link';

export default function NewAssessmentPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">
        Add Assessment
      </h1>

      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-stone-600"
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
          </div>
          <h2 className="text-lg font-medium text-stone-800 mb-2">
            Assessment upload coming in Phase 2
          </h2>
          <p className="text-stone-600 mb-6 max-w-md mx-auto">
            This page will allow you to upload PDFs, paste text, or manually
            enter your assessment results from Working Genius, CliftonStrengths,
            Enneagram, and more.
          </p>
          <Link
            href="/profile"
            className="inline-flex items-center text-stone-600 hover:text-stone-800"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to profile
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
