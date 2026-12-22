export type ReviewType = 'SERVICE' | 'TASTE' | 'ENVIRONMENT';

// Matches core ReviewSerializer.
export interface Review {
	id: number;
	user: string;
	restaurant: number;
	rating: number;
	comment: string;
	review_type: ReviewType;
	created_at: string;
}

export interface ReviewStats {
	totalReviews: number;
	averageRating: number;
	ratingDistribution: {
		1: number;
		2: number;
		3: number;
		4: number;
		5: number;
	};
	typeDistribution: {
		SERVICE: number;
		TASTE: number;
		ENVIRONMENT: number;
	};
}