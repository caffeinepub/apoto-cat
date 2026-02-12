import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useGetBestScore() {
    const { actor, isFetching } = useActor();

    return useQuery<bigint | null>({
        queryKey: ['bestScore'],
        queryFn: async () => {
            if (!actor) return null;
            return actor.getBestScore();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useSubmitScore() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation<void, Error, bigint>({
        mutationFn: async (score: bigint) => {
            if (!actor) throw new Error('Actor not initialized');
            try {
                return await actor.submitScore(score);
            } catch (error) {
                // Normalize error to user-readable message
                if (error instanceof Error) {
                    throw error;
                } else if (typeof error === 'string') {
                    throw new Error(error);
                } else if (error && typeof error === 'object' && 'message' in error) {
                    throw new Error(String(error.message));
                } else {
                    throw new Error('Failed to submit score. Please try again.');
                }
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bestScore'] });
        },
    });
}
