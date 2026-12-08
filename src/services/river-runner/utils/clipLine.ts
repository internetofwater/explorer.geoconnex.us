import { cleanCoords, lineSlice, nearestPointOnLine, point } from '@turf/turf';
import { Feature, LineString, Position } from 'geojson';

export const clipLine = (
    f: Feature<LineString>,
    coordinate: Position
): Feature<LineString> => {
    const cleanF = cleanCoords(f) as Feature<LineString>;

    const snappedPoint = nearestPointOnLine(cleanF, point(coordinate));

    const downstreamEnd = point(cleanF.geometry.coordinates.at(-1)!);

    const clipped = lineSlice(snappedPoint, downstreamEnd, cleanF);

    return cleanCoords(clipped) as Feature<LineString>;
};
