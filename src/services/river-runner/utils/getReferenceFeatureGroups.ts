import { GeoJSONFeature, LayerSpecification } from 'mapbox-gl';
import { TFeaturePair, TReferenceFeatureGroups } from '../types';
import { Feature } from 'geojson';
import { feature } from '@turf/turf';

// TODO: find proper location for this function
export const isTFeaturePair = (
    feature: Feature | TFeaturePair
): feature is TFeaturePair => {
    return 'outline' in feature;
};

export const getFeatureId = (feature: GeoJSONFeature | Feature) => {
    return String(
        feature?.id ??
            feature?.properties?.['id'] ??
            feature?.properties?.['fid']
    );
};
export const getSpecificFeatureId = (feature: GeoJSONFeature | Feature) => {
    return String(
        feature?.id ??
            feature?.properties?.['id'] ??
            feature?.properties?.['fid']
    );
};

export const getLayerId = (layer: LayerSpecification | undefined) => {
    return layer ? String(layer.source) : '';
};

export const getReferenceFeatureGroups = (
    features: GeoJSONFeature[]
): TReferenceFeatureGroups => {
    const polygonLayers: Record<string, Feature[]> = {};
    const pointLayers: Record<string, Feature[]> = {};

    for (const f of features) {
        if (!f.layer) {
            continue;
        }

        const layerId = getLayerId(f.layer);

        if (!layerId) {
            console.warn('Unable to locate identifier for:', f.layer);
            continue;
        }

        const turfFeature = feature(f.geometry, f.properties);

        switch (f.layer.type) {
            case 'circle': {
                pointLayers[layerId] ??= [];

                if (
                    !pointLayers[layerId].some(
                        (existing) => getFeatureId(existing) === getFeatureId(f)
                    )
                ) {
                    pointLayers[layerId].push(turfFeature);
                }

                break;
            }

            case 'fill':
            case 'line': {
                polygonLayers[layerId] ??= [];

                if (
                    !polygonLayers[layerId].some(
                        (existing) => getFeatureId(existing) === getFeatureId(f)
                    )
                ) {
                    polygonLayers[layerId].push(turfFeature);
                }

                break;
            }

            default:
                console.warn(
                    `Layer type: ${f.layer.type} is not currently supported`
                );
        }
    }

    return {
        polygonLayers,
        pointLayers,
    };
};
