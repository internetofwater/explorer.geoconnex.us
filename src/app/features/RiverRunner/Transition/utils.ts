import { TRunSettings } from '@/services/river-runner/types';

export const checkRunSettings = (
    runSettings: TRunSettings | null
): runSettings is TRunSettings => {
    return runSettings !== null;
};
