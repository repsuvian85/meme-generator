"use client";
import { db } from '@/lib/db';
import { id as generateId, tx } from '@instantdb/react';

interface UpvoteButtonProps {
  memeId: string;
  currentUpvoteCount: number;
}

export default function UpvoteButton({ memeId, currentUpvoteCount }: UpvoteButtonProps) {
  const { user } = db.useAuth();
  
  // Query to check if current user has upvoted this meme
  const { data } = db.useQuery({
    upvotes: {
      $: {
        where: {
          and: [
            { memeId: memeId },
            { userId: user?.id || '' }
          ]
        }
      }
    }
  });

  const userUpvote = data?.upvotes?.[0];
  const hasUpvoted = !!userUpvote;

  const handleToggleUpvote = async () => {
    if (!user) {
      alert('Please sign in to upvote');
      return;
    }

    try {
      if (hasUpvoted && userUpvote) {
        // Remove upvote and decrement count
        await db.transact([
          tx.upvotes[userUpvote.id].delete(),
          tx.memes[memeId].update({
            upvoteCount: currentUpvoteCount - 1
          })
        ]);
      } else {
        // Add upvote and increment count
        const upvoteId = generateId();
        await db.transact([
          tx.upvotes[upvoteId].create({
            memeId,
            userId: user.id,
            createdAt: Date.now()
          }),
          tx.memes[memeId].update({
            upvoteCount: currentUpvoteCount + 1
          })
        ]);
      }
    } catch (error) {
      console.error('Error toggling upvote:', error);
    }
  };

  return (
    <button
      onClick={handleToggleUpvote}
      disabled={!user}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
        hasUpvoted
          ? 'bg-primary text-white hover:bg-primary-dark'
          : 'bg-bg-darker text-text-primary hover:bg-border-light'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <svg
        className="w-5 h-5"
        fill={hasUpvoted ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 15l7-7 7 7"
        />
      </svg>
      <span>{currentUpvoteCount}</span>
    </button>
  );
}
