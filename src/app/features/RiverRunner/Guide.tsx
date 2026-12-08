import Card from '@/app/components/common/Card';
import { Typography } from '@/app/components/common/Typography';
import { useAppDispatch, useAppSelector } from '@/lib/state/hooks';
import {
    ALITITUDE_MULTIPLIER_RANGE,
    STATUS_TYPE,
} from '@/lib/state/river-runner/types';
import { Title } from '@/app/features/SidePanel/Title';
import { MODE } from '@/lib/state/main/types';
import IconButton from '@/app/components/common/IconButton';
import { riverRunnerService } from '@/services/init/init';
import Play from '@/app/assets/icons/Play';
import Pause from '@/app/assets/icons/Pause';
import Link from '@/app/assets/icons/Link';
import CloseIcon from '@/app/assets/icons/Close';
import { ProgressBar } from '@/app/components/common/Progress';
import Slider from '@/app/components/common/Slider';
import Collapsible from '@/app/components/common/Collapsible';
import Next from '@/app/assets/icons/Next';
import Previous from '@/app/assets/icons/Previous';
import { setPhaseJump } from '@/lib/state/river-runner/slice';
import {
    getLayerColor,
    getLayerConfig,
    getLayerDefinition,
    getLayerName,
    layerDefinitions,
} from '../MainMap/config';
import { LayerSpecification } from 'mapbox-gl';
import { useMemo } from 'react';
import LegendIcon from '@/app/assets/icons/Legend';
import { Legend } from '@/app/components/Map/tools/Legend';
import { LayerId } from '../MainMap/consts';

const calculateFeatureWeightedProgress = (
    phase: number,
    checkpoints: number[]
): number => {
    if (checkpoints.length === 0) {
        return phase * 100;
    }

    const normalized = [0, ...checkpoints, 1];

    for (let i = 0; i < normalized.length - 1; i++) {
        const start = normalized[i];
        const end = normalized[i + 1];

        if (phase <= end) {
            const localT = (phase - start) / (end - start);

            const visualStart = (i / (normalized.length - 1)) * 100;
            const visualEnd = ((i + 1) / (normalized.length - 1)) * 100;

            return visualStart + localT * (visualEnd - visualStart);
        }
    }

    return 100;
};

type Props = {
    hasBeenSelected: boolean;
};

const Indicator: React.FC<Props> = (props) => {
    const { hasBeenSelected } = props;

    return (
        <div
            className="h-4 w-4 rounded-full transition-colors duration-300 shadow-md"
            style={{
                backgroundColor: hasBeenSelected
                    ? 'var(--tertiary)'
                    : '#707070',
            }}
        />
    );
};

export const Guide: React.FC = () => {
    const status = useAppSelector((s) => s.riverRunner.status);
    const riverFeatures = useAppSelector((s) => s.riverRunner.riverFeatures);
    const referenceLayers = useAppSelector(
        (s) => s.riverRunner.referenceLayers
    );
    const isPaused = useAppSelector((s) => s.riverRunner.flags.paused);
    const frameSettings = useAppSelector((s) => s.riverRunner.frameSettings);
    const featureIndex = useAppSelector((s) => s.riverRunner.featureIndex);
    const altitudeMultiplier = useAppSelector(
        (s) => s.riverRunner.driver.altitudeMultiplier
    );

    const dispatch = useAppDispatch();

    const handleToggle = () => {
        riverRunnerService.toggle();
    };

    const handleAbort = () => {
        riverRunnerService.abort();
    };

    const psuedoVisibleLayers = useMemo(() => {
        const visibleLayers: { [key in string]: boolean } = {};

        for (const layerId of referenceLayers) {
            visibleLayers[layerId] = true;
            const layerDefinition = getLayerDefinition(layerId);
            for (const subLayer of layerDefinition?.subLayers ?? []) {
                visibleLayers[subLayer.id] = true;
            }
        }

        return visibleLayers;
    }, [referenceLayers]);

    if (status !== STATUS_TYPE.Running) {
        return null;
    }

    const weightedProgress = calculateFeatureWeightedProgress(
        frameSettings?.phase ?? 0,
        riverFeatures
            .map((r) => r.progress)
            .filter((p): p is number => typeof p === 'number')
    );

    const jumpIndex = (direction: 'next' | 'previous') => {
        if (featureIndex === null) {
            return;
        }

        const nextIndex =
            direction === 'next' ? featureIndex + 1 : featureIndex - 1;

        if (
            nextIndex < 0 ||
            nextIndex >= riverFeatures.length ||
            !riverFeatures[nextIndex].progress
        ) {
            return;
        }

        dispatch(setPhaseJump(riverFeatures[nextIndex].progress + 0.000000001));
    };

    let currentFeatureIndex = riverFeatures.findIndex(
        (r) =>
            typeof r.progress === 'number' &&
            (frameSettings?.phase ?? 0) < r.progress
    );
    currentFeatureIndex =
        currentFeatureIndex === 0 ? 0 : currentFeatureIndex - 1;

    const handleNext = () => jumpIndex('next');
    const handlePrevious = () => jumpIndex('previous');

    const handleAltitudeChange = (altitudeMultiplier: number) => {
        riverRunnerService.setDriver({ altitudeMultiplier });
    };
    console.log('aqui', psuedoVisibleLayers);

    return (
        <div className="absolute z-[99999] top-4 left-2 ">
            <Card className="relative w-[22rem] max-w-[calc(100vw-4rem)] flex-col !items-start !bg-[#ffffffbf] !p-0">
                <div className="h-full flex-col !items-start mt-2">
                    <Title mode={MODE.RiverRunner} />
                    <div className="flex justify-start items-stretch gap-0 pl-8 pb-4 pt-3">
                        <div className="self-stretch">
                            <ProgressBar
                                background="#707070"
                                orientation="vertical"
                                percentage={
                                    frameSettings ? weightedProgress / 100 : 0
                                }
                            />
                        </div>
                        <div className="flex flex-col justify-between items-start -ml-[0.65rem] z-20 flex-1">
                            {riverFeatures.map((r, i) => (
                                <div
                                    className="flex items-center gap-3 min-h-9"
                                    key={r.feature_data_index}
                                >
                                    <Indicator
                                        hasBeenSelected={
                                            typeof r.progress === 'number'
                                                ? (frameSettings?.phase ?? -1) >
                                                  r.progress
                                                : false
                                        }
                                    />
                                    <Typography
                                        variant="body-small"
                                        className={
                                            i === currentFeatureIndex
                                                ? 'font-semibold text-[var(--tertiary)]'
                                                : ''
                                        }
                                    >
                                        {r.name ?? 'Unknown'}
                                    </Typography>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {frameSettings && (
                    <>
                        <div className="absolute top-0 -right-6 h-full w-fit pt-8 pb-12 flex flex-col justify-between gap-1">
                            <IconButton
                                variant="alternative"
                                onClick={handleToggle}
                                className="!rounded-full"
                            >
                                {isPaused ? <Play /> : <Pause />}
                            </IconButton>
                            <IconButton
                                variant="alternative"
                                onClick={() => null}
                                className="!rounded-full"
                                disabled
                            >
                                <Link />
                            </IconButton>
                            <IconButton
                                variant="alternative"
                                onClick={handleAbort}
                                className="!rounded-full"
                            >
                                <CloseIcon className="w-8 h-8" />
                            </IconButton>
                        </div>
                        <div className="mt-auto flex-1 flex items-stretch w-full border-t border-solid border-gray-500">
                            <IconButton
                                className="rounded-none rounded-bl-lg"
                                onClick={handlePrevious}
                                disabled={featureIndex === 0}
                            >
                                <Previous />
                            </IconButton>
                            <IconButton
                                className="rounded-none"
                                onClick={handleNext}
                                disabled={
                                    featureIndex === riverFeatures.length - 1
                                }
                            >
                                <Next />
                            </IconButton>
                            <Collapsible
                                className="flex-1 relative !bg-transparent"
                                buttonClassname="min-w-0 border-l !py-[0.6rem] !border-y-0 border-solid enabled:hover:scale-105 border-gray-500"
                                title={
                                    <div className=" text-left mr-2">
                                        <Typography variant="body">
                                            Detail / Speed
                                        </Typography>
                                    </div>
                                }
                            >
                                <div className="absolute top-[2.7rem] pb-2 pl-2 pt-2  bg-primary w-full min-h-48 h-full max-h-52 border-l border-t border-solid border-gray-500">
                                    <Slider
                                        orientation="vertical"
                                        invert
                                        className="w-full"
                                        value={altitudeMultiplier}
                                        min={ALITITUDE_MULTIPLIER_RANGE.min}
                                        max={ALITITUDE_MULTIPLIER_RANGE.max}
                                        step={0.01}
                                        onChange={handleAltitudeChange}
                                        labels={
                                            [
                                                {
                                                    value: ALITITUDE_MULTIPLIER_RANGE.min,
                                                    label: (
                                                        <>
                                                            Low Detail /<br />
                                                            High Speed
                                                        </>
                                                    ),
                                                },
                                                {
                                                    value: ALITITUDE_MULTIPLIER_RANGE.max,
                                                    label: (
                                                        <>
                                                            High Detail /<br />
                                                            Low Speed
                                                        </>
                                                    ),
                                                },
                                            ] as const
                                        }
                                    />
                                </div>
                            </Collapsible>
                            <Collapsible
                                className="relative !bg-transparent"
                                buttonClassname="rounded-br-lg  min-w-0 border-l !py-[0.6rem] !border-y-0 border-solid enabled:hover:scale-105 border-gray-500"
                                title={
                                    <div className="w-6 h-6 mr-2">
                                        <LegendIcon />
                                    </div>
                                }
                            >
                                <div className="absolute top-[2.7rem] p-2 w-44 bg-primary min-h-fit h-full max-h-52 border-l border-t border-solid border-gray-500">
                                    <Legend
                                        visibleLayers={psuedoVisibleLayers}
                                        layerDefinitions={layerDefinitions.filter(
                                            ({ id }) =>
                                                referenceLayers.includes(
                                                    id as LayerId
                                                )
                                        )}
                                        getLayerColor={
                                            getLayerColor as (
                                                id: string
                                            ) => string
                                        }
                                        getLayerName={
                                            getLayerName as (
                                                id: string
                                            ) => string
                                        }
                                        getLayerConfig={
                                            getLayerConfig as (
                                                id: string
                                            ) => null | LayerSpecification
                                        }
                                    />
                                </div>
                            </Collapsible>
                        </div>
                    </>
                )}
            </Card>
        </div>
    );
};
