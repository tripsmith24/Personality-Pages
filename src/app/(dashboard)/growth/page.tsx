import { Card, CardContent } from '@/components/ui';
import Link from 'next/link';

export default function GrowthPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">
        Growth Path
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
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-stone-800 mb-2">
            Growth paths coming in Phase 5
          </h2>
          <p className="text-stone-600 mb-6 max-w-md mx-auto">
            Based on your personality profile, you&apos;ll get personalized
            growth recommendations: emphases to focus on, practical habits to
            build, and reflection prompts for deeper self-awareness.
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
