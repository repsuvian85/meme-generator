"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';
import MemeCard from '@/components/MemeCard';
import LoadingSpinner from '@/components/LoadingSpinner';

type SortOption = 'newest' | 'popular';

export default function FeedPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = db.useAuth();
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [selectedMeme, setSelectedMeme] = useState<{ id: string; imageUrl: string } | null>(null);

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
    }
  }, [authLoading, user, router]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (selectedMeme) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedMeme]);

  // Query memes with real-time updates
  const { data, isLoading, error } = db.useQuery({
    memes: {},
    $users: {}
  });

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark pt-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark pt-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-dark pt-16">
        <div className="text-center">
          <div className="text-red-400 text-lg mb-2">Error loading memes</div>
          <div className="text-text-muted text-sm">{error.message}</div>
        </div>
      </div>
    );
  }

  const memes = data?.memes || [];
  const users = data?.$users || [];

  // Create a map of userId to user email
  const userMap = new Map(users.map(u => [u.id, u.email]));

  // Sort memes
  const sortedMemes = [...memes].sort((a, b) => {
    if (sortBy === 'popular') {
      return (b.upvoteCount || 0) - (a.upvoteCount || 0);
    } else {
      return b.createdAt - a.createdAt;
    }
  });

  return (
    <div className="min-h-screen bg-bg-dark pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Meme Feed</h1>
          
          {/* Sort Options */}
          <div className="flex items-center gap-2 bg-bg-panel rounded-lg p-1 border border-border-color">
            <button
              onClick={() => setSortBy('popular')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sortBy === 'popular'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Popular
            </button>
            <button
              onClick={() => setSortBy('newest')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sortBy === 'newest'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Newest
            </button>
          </div>
        </div>

        {/* Memes Grid */}
        {sortedMemes.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎭</div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">No memes yet</h2>
            <p className="text-text-secondary mb-6">Be the first to create and share a meme!</p>
            <a
              href="/editor"
              className="inline-block px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg transition-all"
            >
              Create Meme
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedMemes.map((meme) => (
              <MemeCard
                key={meme.id}
                meme={meme}
                authorEmail={userMap.get(meme.authorId)}
                onMemeClick={() => setSelectedMeme({ id: meme.id, imageUrl: meme.imageUrl })}
              />
            ))}
          </div>
        )}
      </div>

      {/* Full Screen Meme Modal */}
      {selectedMeme && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
          onClick={() => setSelectedMeme(null)}
        >
          <div className="relative max-w-full max-h-full">
            {/* Close Button */}
            <button
              onClick={() => setSelectedMeme(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-bg-panel hover:bg-bg-darker rounded-full border border-border-color text-text-primary hover:text-white transition-colors"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            
            {/* Meme Image */}
            <img
              src={selectedMeme.imageUrl}
              alt="Meme"
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
