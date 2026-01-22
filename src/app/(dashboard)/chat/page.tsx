import { Card, CardContent } from '@/components/ui';
import Link from 'next/link';

export default function ChatPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">
        Reflection Chat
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
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-stone-800 mb-2">
            Chat coming in Phase 4
          </h2>
          <p className="text-stone-600 mb-6 max-w-md mx-auto">
            This page will let you have AI-powered conversations about your
            personality profile. Ask questions about how your assessment results
            relate to real-life situations.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm text-stone-500">
            <span className="px-3 py-1 bg-stone-100 rounded-full">
              &quot;What do my results say about how I handle conflict?&quot;
            </span>
            <span className="px-3 py-1 bg-stone-100 rounded-full">
              &quot;What are my likely blind spots?&quot;
            </span>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center text-stone-600 hover:text-stone-800 mt-8"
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
