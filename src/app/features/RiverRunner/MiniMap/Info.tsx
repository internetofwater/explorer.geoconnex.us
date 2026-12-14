import Collapsible from '@/app/components/common/Collapsible';
import { Typography } from '@/app/components/common/Typography';
import { useAppSelector } from '@/lib/state/hooks';
import { riverRunnerService } from '@/services/init/init';
import { TTypedFeature } from '@/services/river-runner/types';
import { useMemo } from 'react';
import {
    getLayerDefinition,
    getLayerName,
    getShortName,
} from '@/app/features/MainMap/config';
import { LayerId } from '@/app/features/MainMap/consts';
import { getFeatureId } from '@/services/river-runner/utils/getReferenceFeatureGroups';
import Button from '@/app/components/common/Button';

export const Info: React.FC = () => {
    const feature = useAppSelector((s) => s.riverRunner.referenceFeature);
    const referenceSourceId = useAppSelector(
        (s) => s.riverRunner.referenceSourceId
    );
    const hasMoreThanOneFeature = useAppSelector(
        (s) => s.riverRunner.flags.hasMoreThanOneFeature
    );
    const hasMoreThanOneFeatureGroup = useAppSelector(
        (s) => s.riverRunner.flags.hasMoreThanOneFeatureGroup
    );

    const layerNames = useMemo(() => {
        if (!feature || !referenceSourceId) {
            return;
        }

        const layerDefinition = getLayerDefinition(referenceSourceId);

        console.log('HERE', layerDefinition, referenceSourceId);

        if (layerDefinition) {
            return {
                short: getShortName(layerDefinition.id as LayerId),
                long: getLayerName(layerDefinition.id as LayerId),
            };
        }
    }, [feature, referenceSourceId]);

    if (!feature) {
        return;
    }

    // TODO: make this a type assertion on the above conditional
    const typedFeature = feature as TTypedFeature;

    return (
        <Collapsible
            className="relative !bg-transparent max-w-80"
            open // Default open
            buttonClassname="min-w-0 border-b !py-[0.6rem] !border-0"
            title={
                <Typography variant="h6" as="h4" className="mr-2">
                    {layerNames && <>{layerNames.short} — </>}
                    {getFeatureId(typedFeature)}
                </Typography>
            }
        >
            <div className=" p-2 flex flex-col gap-4 border border-solid border-gray-500">
                {layerNames && (
                    <div className="flex items-start gap-1">
                        <Typography variant="body-small">
                            <strong>Collection:</strong>
                        </Typography>
                        <Typography variant="body-small">
                            {layerNames.long}
                        </Typography>
                    </div>
                )}
                <a
                    href={typedFeature.properties.uri}
                    target="_blank"
                    className="text-sm"
                >
                    {getFeatureId(typedFeature)}
                </a>

                <div className="flex flex-col gap-0">
                    <Typography variant="body-small">
                        <strong>Feature:</strong>
                    </Typography>
                    <div className="flex items-center gap-2">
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
                    <div className="flex flex-col gap-0">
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
