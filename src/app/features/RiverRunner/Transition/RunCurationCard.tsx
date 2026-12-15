import Button from '@/app/components/common/Button';
import Card from '@/app/components/common/Card';
import { riverRunnerService } from '@/services/init/init';
import { TRunSettings } from '@/services/river-runner/types';
import { Screenshot } from '@/app/features/RiverRunner/Transition/Screenshot';
import { checkRunSettings } from '@/app/features/RiverRunner/Transition/utils';
import { Title } from '@/app/features/SidePanel/Title';
import { MODE } from '@/lib/state/main/types';
import { useAppDispatch, useAppSelector } from '@/lib/state/hooks';
import { Typography } from '@/app/components/common/Typography';
import CloseButton from '@/app/components/common/CloseButton';
import { formatNumber } from '@/app/utils/formatNumber';
import { setReferenceLayers } from '@/lib/state/river-runner/slice';
import { LayerId } from '@/app/features/MainMap/consts';
import { ReferenceLayersSelect } from '@/app/features/RiverRunner/Transition/ReferenceLayersSelect';

type Props = {
    runSettings: TRunSettings | null;
    accessToken: string;
};

export const RunCurationCard: React.FC<Props> = (props) => {
    const { runSettings, accessToken } = props;

    const riverFeatures = useAppSelector((s) => s.riverRunner.riverFeatures);
    const referenceLayers = useAppSelector(
        (s) => s.riverRunner.referenceLayers
    );

    const dispatch = useAppDispatch();

    const startRun = () => {
        if (!runSettings) {
            return;
        }

        riverRunnerService.startRun(runSettings);
    };

    const hasRunSettings = checkRunSettings(runSettings);

    const totalLength = riverFeatures.reduce(
        (a, r) => a + (r.length_km ?? 0),
        0
    );

    const handleReferenceLayersChange = (referenceLayers: LayerId[]) => {
        dispatch(setReferenceLayers(referenceLayers));
    };

    return (
        <Card className="mx-2 my-4 pt-0 sm:mx-auto max-h-[95svh]">
            <div className="flex flex-col">
                <div className="flex items-start justify-between gap-2 bg-primary-opaque pt-4 sticky top-0 shrink-0">
                    <Title mode={MODE.RiverRunner} />
                    <CloseButton
                        closeIconClassName="w-10 h-auto"
                        onClick={() => riverRunnerService.reset()}
                    />
                </div>
                <div className="w-auto h-px self-stretch block bg-gray-300 my-4" />
                <div
                    className="
                    flex flex-col
                    lg:flex-row
                    items-center
                    gap-6
                    px-2 sm:px-4
                    flex-1 min-h-0 overflow-y-auto
                "
                >
                    <Screenshot
                        runSettings={runSettings}
                        accessToken={accessToken}
                    />
                    <div className="h-auto w-px self-stretch  bg-gray-300 mx-6" />
                    <div className="mt-4 h-auto self-stretch flex flex-col justify-between pb-4">
                        <Typography variant="body-large">
                            <strong>Mainstems in this run:</strong>
                        </Typography>
                        <ul className="pl-8">
                            {riverFeatures.map((r) => (
                                <li
                                    key={`river-feature-${r.feature_data_index}`}
                                    className="list-disc break-words whitespace-normal"
                                >
                                    <a href={r.uri} target="_blank">
                                        {r.name}{' '}
                                        {typeof r.length_km === 'number'
                                            ? `(${formatNumber(r.length_km, {
                                                  maximumFractionDigits: 1,
                                              })} km)`
                                            : ''}
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <Typography variant="body-large" className="mt-auto">
                            <strong>Total Length:</strong>{' '}
                            {formatNumber(totalLength, {
                                maximumFractionDigits: 1,
                            })}{' '}
                            km
                        </Typography>
                    </div>
                </div>
                <div className="w-1/2 flex justify-between items-center">
                    <ReferenceLayersSelect
                        referenceLayers={referenceLayers}
                        onReferenceLayersChange={handleReferenceLayersChange}
                    />
                </div>
                <div className="w-full flex justify-end items-center gap-2 mt-8">
                    <Button
                        title="Cancel River Run"
                        variant="cancel"
                        onClick={() => riverRunnerService.reset()}
                    >
                        Cancel
                    </Button>
                    <Button
                        title="Begin River Run"
                        variant="tertiary"
                        disabled={!hasRunSettings}
                        onClick={() => startRun()}
                    >
                        Go
                    </Button>
                </div>
            </div>
        </Card>
    );
};
