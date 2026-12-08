import Previous from '@/app/assets/icons/Previous';
import Next from '@/app/assets/icons/Next';
import Collapsible from '@/app/components/common/Collapsible';
import IconButton from '@/app/components/common/IconButton';
import { Typography } from '@/app/components/common/Typography';
import { useAppSelector } from '@/lib/state/hooks';
import { riverRunnerService } from '@/services/init/init';
import { TTypedFeature } from '@/services/river-runner/types';

export const Info: React.FC = () => {
    const feature = useAppSelector((s) => s.riverRunner.referenceFeature);

    if (!feature) {
        return;
    }

    // TODO: make this a type assertion on the above conditional
    const typedFeature = feature as TTypedFeature;

    return (
        <Collapsible
            className="relative !bg-transparent"
            buttonClassname="min-w-0 border-b !py-[0.6rem] !border-x-0 !border-t-0 border-solid border-[var(--border)]"
            title={
                <div className="text-left mr-2">
                    <Typography variant="body">Highlighted Feature</Typography>
                </div>
            }
        >
            <div className=" p-2 flex flex-col gap-8 border border-solid border-[var(--border)]">
                <a href={typedFeature.properties.uri} target="_blank">
                    {typedFeature.properties.uri}
                </a>
                <div className="flex items-center gap-4">
                    <Typography variant="body">
                        <strong>Feature:</strong>
                    </Typography>{' '}
                    <IconButton
                        className="rounded-none"
                        onClick={() => riverRunnerService.getPreviousPopup()}
                    >
                        <Previous />
                    </IconButton>
                    <IconButton
                        className="rounded-none"
                        onClick={() => riverRunnerService.getNextPopup()}
                    >
                        <Next />
                    </IconButton>
                </div>
            </div>
        </Collapsible>
    );
};
