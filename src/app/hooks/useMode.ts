import { useAppDispatch, useAppSelector } from '@/lib/state/hooks';
import { setMode } from '@/lib/state/main/slice';
import { MODE } from '@/lib/state/main/types';

export const useMode = () => {
    const mode = useAppSelector((s) => s.main.mode);

    const dispatch = useAppDispatch();

    const toggleMode = () => {
        dispatch(
            setMode(mode === MODE.Mainstems ? MODE.RiverRunner : MODE.Mainstems)
        );
    };

    const changeToMainstemsMode = () => {
        dispatch(setMode(MODE.Mainstems));
    };

    const changeToRiverRunnerMode = () => {
        dispatch(setMode(MODE.RiverRunner));
    };

    return {
        toggleMode,
        changeToMainstemsMode,
        changeToRiverRunnerMode,
        inMainstemsMode: mode === MODE.Mainstems,
        inRiverRunnerMode: mode === MODE.RiverRunner,
        mode,
    };
};
