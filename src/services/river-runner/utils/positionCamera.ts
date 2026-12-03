import { Position } from 'geojson';
import { Map, MercatorCoordinate } from 'mapbox-gl';

function lerp(start: number, end: number, amt: number) {
    return (1 - amt) * start + amt * end;
}

let previousCameraPosition: {
    lng: number;
    lat: number;
} | null = null;

let previousElevation: number | null;

const SMOOTH_FACTOR = 0.95;

// Combining the approaches illustrated by:
//      https://stackoverflow.com/questions/78936057/calculating-camera-position-with-different-altitudes
// And:
//      https://docs.mapbox.com/mapbox-gl-js/example/free-camera-point/
// To create smoother camera movements.
export const positionCamera = ({
    map,
    cameraCoordinates,
    elevation,
    pitch,
    bearing,
}: {
    map: Map;
    cameraCoordinates: Position;
    elevation: number;
    pitch: number;
    bearing: number;
}) => {
    const camera = map.getFreeCameraOptions();
    const bearingInRadian = bearing / 57.29;
    const pitchInRadian = (90 - pitch) / 57.29;
    const lngDiff =
        ((elevation / Math.tan(pitchInRadian)) * Math.sin(-bearingInRadian)) /
        70000; // ~70km/degree longitude
    const latDiff =
        ((elevation / Math.tan(pitchInRadian)) * Math.cos(-bearingInRadian)) /
        110000; // 110km/degree latitude

    const correctedLng = cameraCoordinates[0] + lngDiff;
    const correctedLat = cameraCoordinates[1] - latDiff;
    const newCameraPosition = {
        lng: correctedLng,

        lat: correctedLat,
    };

    // SL: set the position and altitude of the camera
    camera.position = MercatorCoordinate.fromLngLat(
        {
            lng: previousCameraPosition
                ? lerp(
                      previousCameraPosition.lng,
                      newCameraPosition.lng,
                      SMOOTH_FACTOR
                  )
                : newCameraPosition.lng,

            lat: previousCameraPosition
                ? lerp(
                      previousCameraPosition.lat,
                      newCameraPosition.lat,
                      SMOOTH_FACTOR
                  )
                : newCameraPosition.lat,
        },
        previousElevation
            ? lerp(previousElevation, elevation, SMOOTH_FACTOR)
            : elevation
    );

    previousElevation = elevation;

    previousCameraPosition = newCameraPosition;

    camera.setPitchBearing(pitch, bearing);

    map.setFreeCameraOptions(camera);
};
