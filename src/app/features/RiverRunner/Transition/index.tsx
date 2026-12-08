import { Blur } from '@/app/components/common/Blur';
import { useAppSelector } from '@/lib/state/hooks';
import { STATUS_TYPE, TStatusType } from '@/lib/state/river-runner/types';
import { InterimCard } from '@/app/features/RiverRunner/Transition/InterimCard';
import { RunCurationCard } from '@/app/features/RiverRunner/Transition/RunCurationCard';
import { checkRunSettings } from '@/app/features/RiverRunner/Transition/utils';

type Props = {
    accessToken: string;
};

const Transition: React.FC<Props> = (props) => {
    const { accessToken } = props;

    const status = useAppSelector((s) => s.riverRunner.status);
    const runSettings = useAppSelector((s) => s.riverRunner.runSettings);
    const hasRunSettings = checkRunSettings(runSettings);

    const loadingStatuses: TStatusType[] = [
        STATUS_TYPE.Uninitialized,
        STATUS_TYPE.Calculating,
    ];
    const isLoadingRiverRunner =
        loadingStatuses.includes(status) && !hasRunSettings;

    const isReady =
        !isLoadingRiverRunner &&
        status === STATUS_TYPE.Overview &&
        hasRunSettings;

    return (
        <>
            <div
                className=" absolute z-[99999] w-svw h-svh justify-center items-center"
                style={{
                    display:
                        !isLoadingRiverRunner && !isReady ? 'none' : 'flex',
                }}
            >
                {isLoadingRiverRunner && <InterimCard status={status} />}
                <div
                    className="w-fit h-fit"
                    style={{
                        display: isReady ? 'block' : 'none', // Keep this component mounted
                    }}
                >
                    <RunCurationCard
                        runSettings={runSettings}
                        accessToken={accessToken}
                    />
                </div>
            </div>
            <div
                className="w-fit h-fit"
                style={{
                    display: isLoadingRiverRunner || isReady ? 'block' : 'none', // Keep this component mounted
                }}
            >
                <Blur />
            </div>
        </>
    );
};

export default Transition;
