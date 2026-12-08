/**
 * Copyright 2025 Lincoln Institute of Land Policy
 * SPDX-License-Identifier: Apache-2.0
 */

import { Map, GeoJSONFeature, Popup } from 'mapbox-gl';
import { Root } from 'react-dom/client';
import RiverRunnerPopup from '.';
import { pointOnFeature } from '@turf/turf';
import { getFeatureId } from '@/services/river-runner/utils/getReferenceFeatureGroups';

export const REFERENCE_FEATURE_IDENTIFIER = 'data-reference-feature-id';

export const showRiverRunnerPopup = (
    map: Map,
    feature: GeoJSONFeature,
    root: Root,
    container: HTMLDivElement,
    persistentPopup: Popup,
    checkIdentifier = false,
    onNextFeature: () => void,
    onPreviousFeature: () => void,
    onNextFeatureGroup: () => void,
    onPreviousFeatureGroup: () => void
) => {
    const identifier = `${feature.layer ? feature.layer.id : 'unknown'}_${getFeatureId(feature)}`;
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

        root.render(
            <RiverRunnerPopup
                close={close}
                feature={feature}
                onNextFeature={onNextFeature}
                onPreviousFeature={onPreviousFeature}
                onNextFeatureGroup={onNextFeatureGroup}
                onPreviousFeatureGroup={onPreviousFeatureGroup}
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
