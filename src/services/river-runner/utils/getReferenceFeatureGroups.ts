import { GeoJSONFeature, LayerSpecification } from 'mapbox-gl';
import { TReferenceFeatureGroups } from '@/services/river-runner/types';
import { Feature } from 'geojson';
import { feature } from '@turf/turf';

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
    return layer ? String(layer.id) : '';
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

        // Only get line layers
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
