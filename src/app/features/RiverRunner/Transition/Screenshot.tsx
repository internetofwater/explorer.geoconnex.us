import { useMap } from '@/app/contexts/MapContexts';
import { handleCreateMapImage } from '@/utils/screenshot';
import { Map } from 'mapbox-gl';
import { useEffect, useRef, useState } from 'react';
import { MAP_ID } from '@/app/features/MainMap/config';
import { TRunSettings } from '@/services/river-runner/types';
import { Spinner } from '@/app/assets/Spinner';
import Image from 'next/image';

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
        container.current.style.width = `${DIMENSION}px`; // 250px at rem === 16px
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

        // TODO: determine disconnect with map events
        setTimeout(() => {
            cloneMap.current!.setStyle(map.getStyle() ?? null);
            cloneMap.current!.fitBounds(runSettings.miniMapBounds!, {
                animate: false,
                padding: 20,
                retainPadding: false,
            });

            cloneMap.current!.once('idle', () => {
                handleCreateMapImage(
                    cloneMap.current!,
                    DIMENSION,
                    DIMENSION,
                    false,
                    (src) => setSrc(src),
                    (loading) => setLoading(loading)
                );
            });
        }, 300);

        return () => {
            // isMounted = false;
            // clearTimeout(id);
        };
    }, [runSettings?.miniMapBounds]);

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
