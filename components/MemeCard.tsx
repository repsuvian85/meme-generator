"use client";
import UpvoteButton from './UpvoteButton';

interface MemeCardProps {
  meme: {
    id: string;
    imageUrl: string;
    upvoteCount: number;
    createdAt: number;
    authorId: string;
  };
  authorEmail?: string;
  onMemeClick?: () => void;
}

export default function MemeCard({ meme, authorEmail, onMemeClick }: MemeCardProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 7) {
      return date.toLocaleDateString();
    } else if (days > 0) {
      return `${days}d ago`;
    } else if (hours > 0) {
      return `${hours}h ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <div className="bg-bg-panel rounded-xl overflow-hidden border border-border-color hover:border-border-light transition-all hover:shadow-xl">
      {/* Meme Image */}
      <div 
        className="relative aspect-square bg-bg-darker cursor-pointer"
        onClick={onMemeClick}
      >
        <img
          src={meme.imageUrl}
          alt="Meme"
          className="w-full h-full object-contain"
        />
      </div>

      {/* Card Footer */}
      <div className="p-4 space-y-3">
        {/* Author & Time */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">
            {authorEmail ? `by ${authorEmail.split('@')[0]}` : 'Anonymous'}
          </span>
          <span className="text-text-muted">
            {formatDate(meme.createdAt)}
          </span>
        </div>

        {/* Upvote Button */}
        <div className="flex items-center">
          <UpvoteButton 
            memeId={meme.id} 
            currentUpvoteCount={meme.upvoteCount || 0}
          />
        </div>
      </div>
    </div>
  );
}
