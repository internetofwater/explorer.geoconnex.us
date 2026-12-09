import { useAppSelector } from '@/lib/state/hooks';
import {
    getFeatureId,
    getSpecificFeatureId,
} from '@/services/river-runner/utils/getReferenceFeatureGroups';
import { Map } from 'mapbox-gl';
import { useEffect } from 'react';
import {
    getLayerColor,
    getLayerDefinitionBySource,
} from '../features/MainMap/config';
import { SubLayerId } from '../features/MainMap/consts';

export const useReferenceFeatureHighlight = (map: Map | null) => {
    const referenceFeature = useAppSelector(
        (s) => s.riverRunner.referenceFeature
    );
    const referenceSourceId = useAppSelector(
        (s) => s.riverRunner.referenceSourceId
    );

    useEffect(() => {
        if (!map || !referenceSourceId) {
            return;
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
