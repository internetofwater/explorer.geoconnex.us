/**
 * Copyright 2025 Lincoln Institute of Land Policy
 * SPDX-License-Identifier: Apache-2.0
 */

import { Map, GeoJSONFeature, Popup } from 'mapbox-gl';
import { Root } from 'react-dom/client';
import RiverRunnerPopup from '.';
import {
    centroid,
    nearestPointOnLine,
    point,
    pointOnFeature,
    polygonToLine,
} from '@turf/turf';
import { getFeatureId } from '@/services/river-runner/utils/getReferenceFeatureGroups';
import {
    Feature,
    FeatureCollection,
    Geometry,
    MultiPolygon,
    Point,
    Polygon,
} from 'geojson';
import {
    getLayerDefinition,
    getLayerDefinitionBySource,
} from '../../MainMap/config';
import { LayerId } from '../../MainMap/consts';

export const REFERENCE_FEATURE_IDENTIFIER = 'data-reference-feature-id';

const isFeatureCollection = (
    feature: Feature | FeatureCollection
): feature is FeatureCollection => {
    return 'features' in feature && Array.isArray(feature.features);
};

const getPopupPoint = (feature: Feature<Geometry>): Feature<Point> => {
    switch (feature.geometry.type) {
        case 'Point':
            return feature as Feature<Point>;

        case 'MultiPoint':
            return point(feature.geometry.coordinates[0]);

        case 'LineString':
        case 'MultiLineString':
            return pointOnFeature(feature);

        case 'Polygon':
        case 'MultiPolygon': {
            const outline = polygonToLine(
                feature as Feature<Polygon | MultiPolygon>
            );
            const center = centroid(feature);

            return nearestPointOnLine(
                isFeatureCollection(outline) ? outline.features[0] : outline,
                center.geometry.coordinates
            );
        }

        default:
            return pointOnFeature(feature);
    }
};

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

        // let position: 'Leaving' | 'Entering' | undefined;
        // if (['Polygon', 'MultiPolygon'].includes(feature.geometry.type)) {
        //     const camera = map.getFreeCameraOptions();

        //     const lngLat = camera.position?.toLngLat();

        //     if (lngLat) {
        //         const layers = [
        //             layerDefinition.id,
        //             ...(layerDefinition.subLayers ?? []).map((sl) => sl.id),
        //         ].filter((id) => map.getLayer(id));

        //         // Dont use the feature geometry, it is tiled and may not be accurate
        //         const features = map.queryRenderedFeatures(
        //             map.project(lngLat),
        //             {
        //                 layers: layers,
        //             }
        //         );

        //         if (
        //             features.some(
        //                 (f) => getFeatureId(f) === getFeatureId(feature)
        //             )
        //         ) {
        //             position = 'Leaving';
        //         } else {
        //             position = 'Entering';
        //         }
        //     }
        // }

        root.render(
            <RiverRunnerPopup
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
