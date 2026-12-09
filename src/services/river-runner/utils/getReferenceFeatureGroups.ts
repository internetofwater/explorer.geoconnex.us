import { GeoJSONFeature, LayerSpecification } from 'mapbox-gl';
import {
    TFeaturePair,
    TReferenceFeatureGroups,
} from '@/services/river-runner/types';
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
        feature?.properties?.['fid'] ??
            feature?.id ??
            feature?.properties?.['id']
    );
};

export const getLayerId = (layer: LayerSpecification | undefined) => {
    return layer ? String(layer.source) : '';
};

export const getReferenceFeatureGroups = (
    features: GeoJSONFeature[]
): TReferenceFeatureGroups => {
    const featureGroups: Record<string, Feature[]> = {};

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

        featureGroups[layerId] ??= [];

        if (
            !featureGroups[layerId].some(
                (existing) =>
                    getFeatureId(existing) === getFeatureId(f) &&
                    f.layer?.type === 'line'
            )
        ) {
            featureGroups[layerId].push(turfFeature);
        }
    }

    return featureGroups;
};
