import { useAppSelector } from '@/lib/state/hooks';
import {
    getFeatureId,
    getSpecificFeatureId,
} from '@/services/river-runner/utils/getReferenceFeatureGroups';
import { Map } from 'mapbox-gl';
import { useEffect, useRef } from 'react';
import {
    getLayerColor,
    getLayerDefinitionBySource,
} from '@/app/features/MainMap/config';
import { SubLayerId } from '@/app/features/MainMap/consts';

type TLastFeature = {
    layerId: string;
    type: 'line' | 'circle';
};

export const useReferenceFeatureHighlight = (map: Map | null) => {
    const referenceFeature = useAppSelector(
        (s) => s.riverRunner.referenceFeature
    );
    const referenceSourceId = useAppSelector(
        (s) => s.riverRunner.referenceSourceId
    );

    const lastFeature = useRef<TLastFeature | null>(null);

    useEffect(() => {
        if (!map || !referenceSourceId) {
            return;
        }

        // Restore previous layer
        if (lastFeature.current) {
            const { layerId, type } = lastFeature.current;

            if (type === 'line') {
                map.setPaintProperty(
                    layerId,
                    'line-color',
                    getLayerColor(layerId as SubLayerId)
                );

                map.setLayoutProperty(layerId, 'line-sort-key', 1);
            }

            if (type === 'circle') {
                map.setPaintProperty(layerId, 'circle-stroke-color', '#000');
            }

            lastFeature.current = null;
        }

        const layerDefinition = getLayerDefinitionBySource(referenceSourceId);

        if (!layerDefinition) {
            return;
        }

        const featureId = referenceFeature
            ? getFeatureId(referenceFeature)
            : null;

        const specificFeatureId = referenceFeature
            ? getSpecificFeatureId(referenceFeature)
            : null;

        if (layerDefinition.subLayers?.length) {
            const outlineLayer = layerDefinition.subLayers.find(
                (sl) => sl.config?.type === 'line'
            );

            if (!outlineLayer) {
                return;
            }

            const selected = featureId ?? '__none__';

            map.setPaintProperty(outlineLayer.id, 'line-color', [
                'case',
                [
                    'any',
                    ['==', ['to-string', ['get', 'id']], selected],
                    ['==', ['to-string', ['id']], selected],
                ],
                '#fff',
                getLayerColor(outlineLayer.id as SubLayerId),
            ]);
            map.setLayoutProperty(outlineLayer.id, 'line-sort-key', [
                'case',
                [
                    'any',
                    ['==', ['to-string', ['get', 'id']], selected],
                    ['==', ['to-string', ['id']], selected],
                ],
                2,
                1,
            ]);

            return;
        }

        if (layerDefinition.config?.type === 'circle') {
            map.setPaintProperty(layerDefinition.id, 'circle-stroke-color', [
                'case',
                [
                    '==',
                    ['to-string', ['get', 'fid']],
                    specificFeatureId ?? '__none__',
                ],
                '#fff',
                '#000',
            ]);
        }
    }, [map, referenceFeature, referenceSourceId]);
};
