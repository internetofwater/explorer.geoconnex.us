/**
 * Copyright 2025 Lincoln Institute of Land Policy
 * SPDX-License-Identifier: Apache-2.0
 */

import { Map, GeoJSONFeature, Popup } from 'mapbox-gl';
import { Root } from 'react-dom/client';
import FeatureInfoPopup from '.';
import { pointOnFeature } from '@turf/turf';
import { getFeatureId } from '@/services/river-runner/utils/getReferenceFeatureGroups';
import { Feature } from 'geojson';
import { getLayerDefinitionBySource } from '@/app/features/MainMap/config';
import { LayerId } from '@/app/features/MainMap/consts';

export const REFERENCE_FEATURE_IDENTIFIER = 'data-reference-feature-id';

export const showRiverRunnerPopup = (
    map: Map,
    feature: GeoJSONFeature | Feature,
    source: string,
    root: Root,
    container: HTMLDivElement,
    persistentPopup: Popup,
    checkIdentifier = false
) => {
    const identifier = `${source}_${getFeatureId(feature)}`;
    const currentIdentifier = container.getAttribute(
        REFERENCE_FEATURE_IDENTIFIER
    );

    // Dont recreate the same popup for the same feature
    if (!checkIdentifier || identifier !== currentIdentifier) {
        container.setAttribute(REFERENCE_FEATURE_IDENTIFIER, identifier);
        container.setAttribute('data-custom-popup', 'true');

        const close = () => {
            persistentPopup.remove();
        };
        const layerDefinition = getLayerDefinitionBySource(source);

        if (!layerDefinition) {
            console.warn('Missing layer definition: ', source);
            return;
        }

        root.render(
            <FeatureInfoPopup
                close={close}
                layerId={layerDefinition.id as LayerId}
                feature={feature}
                position={undefined}
            />
        );

        const popupPoint = pointOnFeature(feature);

        persistentPopup
            .setLngLat(popupPoint.geometry.coordinates as [number, number])
            .setDOMContent(container)
            .setMaxWidth('fit-content')
            .addTo(map);
    }
};
