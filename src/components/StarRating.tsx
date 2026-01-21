// Star Rating Component for Reviews
import { component$, useSignal, type PropFunction } from '@builder.io/qwik';

interface StarRatingProps {
    rating: number;
    maxStars?: number;
    size?: 'sm' | 'md' | 'lg';
    interactive?: boolean;
    onChange$?: PropFunction<(rating: number) => void>;
}

export const StarRating = component$<StarRatingProps>((props) => {
    const hoveredStar = useSignal(0);
    const { rating, maxStars = 5, size = 'md', interactive = false, onChange$ } = props;

    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    return (
        <div class="flex items-center gap-0.5">
            {Array.from({ length: maxStars }).map((_, i) => {
                const starValue = i + 1;
                const isFilled = interactive
                    ? starValue <= (hoveredStar.value || rating)
                    : starValue <= rating;

                return (
                    <button
                        key={i}
                        type="button"
                        class={`${interactive ? 'cursor-pointer' : 'cursor-default'} transition-colors`}
                        disabled={!interactive}
                        onMouseEnter$={() => interactive && (hoveredStar.value = starValue)}
                        onMouseLeave$={() => interactive && (hoveredStar.value = 0)}
                        onClick$={async () => {
                            if (interactive && onChange$) {
                                await onChange$(starValue);
                            }
                        }}
                    >
                        <svg
                            class={`${sizeClasses[size]} ${isFilled ? 'text-yellow-400' : 'text-text-muted/30'}`}
                            fill={isFilled ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width={2}
                                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                            />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
});
