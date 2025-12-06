import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  currentRating: number;
  onRate: (rating: number) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({ currentRating, onRate }) => {
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="transition-transform hover:scale-110 focus:outline-none"
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => onRate(star)}
          >
            <Star
              size={48}
              className={`${
                star <= (hoverRating || currentRating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-slate-100 text-slate-300'
              } transition-colors duration-200`}
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <p className="text-slate-500 font-medium h-6">
        {hoverRating === 1 && "Very Dissatisfied"}
        {hoverRating === 2 && "Dissatisfied"}
        {hoverRating === 3 && "Neutral"}
        {hoverRating === 4 && "Satisfied"}
        {hoverRating === 5 && "Excellent!"}
      </p>
    </div>
  );
};
