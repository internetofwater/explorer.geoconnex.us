import { useMap } from '@/app/contexts/MapContexts';
import { handleCreateMapImage } from '@/utils/screenshot';
import { Map } from 'mapbox-gl';
import { useEffect, useRef, useState } from 'react';
import { MAP_ID } from '@/app/features/MainMap/config';
import { TRunSettings } from '@/services/river-runner/types';
import { Spinner } from '@/app/assets/Spinner';
import Image from 'next/image';
import { allLayerIds, SubLayerId } from '@/app/features/MainMap/consts';

type Props = {
    accessToken: string;
    runSettings: TRunSettings | null;
};

const DIMENSION = 250;

export const Screenshot: React.FC<Props> = (props) => {
    const { accessToken, runSettings } = props;

    const [src, setSrc] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const screenshotMap = useRef<Map>(null);
    const container = useRef<HTMLDivElement>(null);

    const { map } = useMap(MAP_ID);

    useEffect(() => {
        if (!map) {
            return;
        }

        container.current = document.createElement('div');
        container.current.setAttribute('tabindex', '-1');
        container.current.setAttribute('inert', 'true');
        container.current.style.width = `${DIMENSION}px`;
        container.current.style.height = `${DIMENSION}px`;
        document.body.appendChild(container.current);
        screenshotMap.current = new Map({
            accessToken: accessToken,
            container: container.current,
            center: map.getCenter(),
            style: map.getStyle() ?? undefined,
            zoom: map.getZoom(),
            bearing: map.getBearing(),
            pitch: map.getPitch(),
        });
    }, [map]);

    useEffect(() => {
        if (
            !map ||
            !screenshotMap.current ||
            !runSettings ||
            !runSettings.miniMapBounds
        ) {
            setSrc('');
            setLoading(false);
            return;
        }

        let isMounted = true;
        const generateScreenshot = () => {
            if (
                !screenshotMap.current ||
                !runSettings ||
                !runSettings.miniMapBounds
            ) {
                if (isMounted) {
                    setSrc('');
                    setLoading(false);
                }

                return;
            }

            screenshotMap.current.once('idle', () => {
                handleCreateMapImage(
                    screenshotMap.current!,
                    DIMENSION,
                    DIMENSION,
                    false,
                    (src) => isMounted && setSrc(src),
                    (loading) => isMounted && setLoading(loading)
                );
            });

            screenshotMap.current.fitBounds(runSettings.miniMapBounds, {
                animate: false,
                padding: 10,
                retainPadding: false,
            });
        };

        screenshotMap.current.once('styledata', () => {
            // Ensure all layers are hidden
            for (const layerId of allLayerIds) {
                if (screenshotMap.current!.getLayer(layerId)) {
                    screenshotMap.current!.setLayoutProperty(
                        layerId,
                        'visibility',
                        'none'
                    );
                }
            }

            // Re-enable the flowline visual
            screenshotMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesMain,
                'visibility',
                'visible'
            );
            screenshotMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesOutline,
                'visibility',
                'visible'
            );
            screenshotMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesHighlight,
                'visibility',
                'visible'
            );
            screenshotMap.current!.setLayoutProperty(
                SubLayerId.StateOutline,
                'visibility',
                'visible'
            );

            // Adjust styles
            screenshotMap.current!.setPaintProperty(
                SubLayerId.StateOutline,
                'line-width',
                2
            );
            screenshotMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesMain,
                'line-width',
                6
            );
            screenshotMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesOutline,
                'line-width',
                10
            );
            screenshotMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesHighlight,
                'line-width',
                4
            );
        });
        screenshotMap.current.setStyle(map.getStyle() ?? null);

        if (map.isStyleLoaded()) {
            generateScreenshot();
        } else {
            map.once('idle', () => {
                generateScreenshot();
            });
        }

        return () => {
            isMounted = false;
        };
    }, [screenshotMap.current, runSettings?.miniMapBounds]);

    return (
        <div
            style={{ width: `${DIMENSION}px`, height: `${DIMENSION}px` }}
            className="flex justify-center items-center my-4"
        >
            {src.length === 0 || loading ? (
                <Spinner />
            ) : (
                <Image
                    className="border-2 border-gray-500 border-solid rounded-md shadow-lg"
                    src={src}
                    alt="Overview of River Run Route"
                    width={DIMENSION}
                    height={DIMENSION}
                    title="Overview of River Run Route"
                />
            )}
        </div>
    );
};
