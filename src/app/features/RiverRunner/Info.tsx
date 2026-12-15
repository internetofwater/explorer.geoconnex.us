import Collapsible from '@/app/components/common/Collapsible';
import { Typography } from '@/app/components/common/Typography';
import { useAppSelector } from '@/lib/state/hooks';
import { riverRunnerService } from '@/services/init/init';
import { TTypedFeature } from '@/services/river-runner/types';
import { useMemo } from 'react';
import {
    getLayerColor,
    getLayerDefinition,
    getLayerName,
    getShortName,
} from '@/app/features/MainMap/config';
import { LayerId } from '@/app/features/MainMap/consts';
import { getFeatureId } from '@/services/river-runner/utils/getReferenceFeatureGroups';
import Button from '@/app/components/common/Button';

export const Info: React.FC = () => {
    const feature = useAppSelector((s) => s.riverRunner.referenceFeature);
    const referenceLayerId = useAppSelector(
        (s) => s.riverRunner.referenceLayerId
    );
    const hasMoreThanOneFeature = useAppSelector(
        (s) => s.riverRunner.flags.hasMoreThanOneFeature
    );
    const hasMoreThanOneFeatureGroup = useAppSelector(
        (s) => s.riverRunner.flags.hasMoreThanOneFeatureGroup
    );

    const layerInfo = useMemo(() => {
        if (!feature || !referenceLayerId) {
            return;
        }

        const layerDefinition = getLayerDefinition(referenceLayerId);

        if (layerDefinition) {
            const color = getLayerColor(referenceLayerId);

            return {
                short: getShortName(layerDefinition.id as LayerId),
                long: getLayerName(layerDefinition.id as LayerId),
                color: typeof color === 'string' ? color : undefined,
            };
        }
    }, [feature, referenceLayerId]);

    if (!feature) {
        return;
    }

    // TODO: make this a type assertion on the above conditional
    const typedFeature = feature as TTypedFeature;

    return (
        <Collapsible
            className="relative !bg-transparent w-full self-stretch"
            open // Default open
            buttonClassname="min-w-0 w-full !py-[0.6rem] !border-0 !justify-start gap-3"
            title={
                <>
                    {layerInfo?.color && (
                        <div
                            className="w-2 h-auto self-stretch block rounded-full border border-solid border-black"
                            style={{ backgroundColor: layerInfo.color }}
                        />
                    )}
                    <Typography variant="h6" as="h4" className="mr-2">
                        {layerInfo && <>{layerInfo.short} —</>}
                        {getFeatureId(typedFeature)}
                    </Typography>
                </>
            }
        >
            <div className=" p-2 flex flex-col gap-2 border-t border-solid border-gray-500">
                {layerInfo && (
                    <div className="flex items-start gap-1">
                        <Typography variant="body-small">
                            <strong>Collection:</strong>
                        </Typography>
                        <Typography variant="body-small">
                            {layerInfo.long}
                        </Typography>
                    </div>
                )}
                <div className="flex items-start gap-1">
                    <Typography variant="body-small">
                        <strong>Feature Id:</strong>
                    </Typography>
                    <a
                        href={typedFeature.properties.uri}
                        target="_blank"
                        className="text-sm"
                    >
                        {getFeatureId(typedFeature)}
                    </a>
                </div>
                <div className="w-auto h-px self-stretch block bg-gray-400 my-1" />
                <div className="flex items-center gap-4">
                    <Typography variant="body-small">
                        <strong>Go to Feature:</strong>
                    </Typography>
                    <div
                        className={`flex items-center gap-2 ${hasMoreThanOneFeatureGroup ? 'ml-4' : ''}`}
                    >
                        <Button
                            title="Go to previous feature"
                            variant="tertiary"
                            className="text-sm p-2"
                            onClick={() =>
                                riverRunnerService.getPreviousPopup()
                            }
                            disabled={!hasMoreThanOneFeature}
                        >
                            Previous
                        </Button>
                        <Button
                            title="Go to next feature"
                            variant="tertiary"
                            className="text-sm p-2"
                            onClick={() => riverRunnerService.getNextPopup()}
                            disabled={!hasMoreThanOneFeature}
                        >
                            Next
                        </Button>
                    </div>
                </div>
                {hasMoreThanOneFeatureGroup && (
                    <div className="flex items-center gap-4">
                        <Typography variant="body-small">
                            <strong>Collection:</strong>
                        </Typography>
                        <div className="flex items-center gap-2">
                            <Button
                                title="Go to previous feature group"
                                variant="tertiary"
                                className="text-sm p-2"
                                onClick={() =>
                                    riverRunnerService.getPreviousGroup()
                                }
                            >
                                Previous
                            </Button>
                            <Button
                                title="Go to next feature group"
                                variant="tertiary"
                                className="text-sm p-2"
                                onClick={() =>
                                    riverRunnerService.getNextGroup()
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </Collapsible>
    );
};
