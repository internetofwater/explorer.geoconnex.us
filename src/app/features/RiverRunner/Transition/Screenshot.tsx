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

    const cloneMap = useRef<Map>(null);
    const container = useRef<HTMLDivElement>(null);

    const { map } = useMap(MAP_ID);

    useEffect(() => {
        if (!map) {
            return;
        }

        container.current = document.createElement('div');
        container.current.style.width = `${DIMENSION}px`;
        container.current.style.height = `${DIMENSION}px`;
        document.body.appendChild(container.current);
        cloneMap.current = new Map({
            accessToken: accessToken,
            container: container.current,
            center: map.getCenter(),
            style: map.getStyle() ?? undefined,
            zoom: map.getZoom(),
            bearing: map.getBearing(),
            pitch: map.getPitch(),
        });

        // loadImages(cloneMap.current);
        cloneMap.current.once('load', () => {
            if (!container.current || !cloneMap.current) {
                return;
            }

            cloneMap.current.resize();

            cloneMap.current.setStyle(map.getStyle() ?? null);
            cloneMap.current.setCenter(map.getCenter(), { animate: false });
            cloneMap.current.setZoom(map.getZoom(), { animate: false });
            cloneMap.current.setBearing(map.getBearing(), { animate: false });
            cloneMap.current.setPitch(map.getPitch(), { animate: false });
        });
    }, [map]);

    useEffect(() => {
        if (
            !map ||
            !cloneMap.current ||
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
                !cloneMap.current ||
                !runSettings ||
                !runSettings.miniMapBounds
            ) {
                if (isMounted) {
                    setSrc('');
                    setLoading(false);
                }

                return;
            }

            cloneMap.current.once('idle', () => {
                handleCreateMapImage(
                    cloneMap.current!,
                    DIMENSION,
                    DIMENSION,
                    false,
                    (src) => isMounted && setSrc(src),
                    (loading) => isMounted && setLoading(loading)
                );
            });

            cloneMap.current.fitBounds(runSettings.miniMapBounds, {
                animate: false,
                padding: 10,
                retainPadding: false,
            });
        };

        cloneMap.current.once('styledata', () => {
            // Ensure all layers are hidden
            for (const layerId of allLayerIds) {
                if (cloneMap.current!.getLayer(layerId)) {
                    cloneMap.current!.setLayoutProperty(
                        layerId,
                        'visibility',
                        'none'
                    );
                }
            }

            // Re-enable the flowline visual
            cloneMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesMain,
                'visibility',
                'visible'
            );
            cloneMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesOutline,
                'visibility',
                'visible'
            );
            cloneMap.current!.setLayoutProperty(
                SubLayerId.RiverRunnerFlowlinesHighlight,
                'visibility',
                'visible'
            );
            cloneMap.current!.setLayoutProperty(
                SubLayerId.StateOutlines,
                'visibility',
                'visible'
            );

            //
            cloneMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesMain,
                'line-width',
                6
            );
            cloneMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesOutline,
                'line-width',
                10
            );
            cloneMap.current!.setPaintProperty(
                SubLayerId.RiverRunnerFlowlinesHighlight,
                'line-width',
                4
            );
        });
        cloneMap.current.setStyle(map.getStyle() ?? null);

        if (map.isStyleLoaded()) {
            generateScreenshot();
        } else {
            map.once('styledata', () => {
                generateScreenshot();
            });
        }

        return () => {
            isMounted = false;
        };
    }, [cloneMap.current, runSettings?.miniMapBounds]);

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
