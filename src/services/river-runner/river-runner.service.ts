'use client';

import type {
    GeoJSONSource,
    LngLat,
    LngLatBoundsLike,
    Map,
    Popup,
} from 'mapbox-gl';
import {
    TMapInteraction,
    TRunSettings,
    TFrameSettings,
    TRiverProperties,
    TReferenceLayerMap,
    TReferenceFeatureGroups,
} from '@/services/river-runner/types';
import { RiverRunnerStateService } from '@/services/river-runner/river-runner.state';
import LoadingManager from '@/managers/loading.manager';
import NotificationManager from '@/managers/notification.manager';
import { RiverRunnerDataService } from '@/services/river-runner/river-runner.data';
import {
    Feature,
    FeatureCollection,
    LineString,
    Point,
    Position,
} from 'geojson';
import {
    along,
    bbox,
    centroid,
    distance,
    feature,
    featureCollection,
    lineString,
    point,
} from '@turf/turf';
import { getFeatureGroups } from '@/services/river-runner/utils/getFeatureGroups';
import { getElevationsMapQuery } from '@/services/river-runner/utils/getElevationsMapQuery';
import { pathSmoother } from '@/services/river-runner/utils/pathSmoother';
import {
    bearingBetween,
    findArtificialCameraPoint,
} from '@/services/river-runner/utils/findArtificialCameraPoint';
import { pathDistance } from '@/services/river-runner/utils/pathDistance';
import { calculatePitch } from '@/services/river-runner/utils/calculatePitch';
import { positionCamera } from '@/services/river-runner/utils/positionCamera';
import { getDataBounds } from '@/services/river-runner/utils/getDataBounds';
import { LOADING_TYPE } from '@/lib/state/loading/types';
import type { InitialState as TMainInitialState } from '@/lib/state/main/types';
import { getLayerDefinition, MAP_ID } from '@/app/features/MainMap/config';
import {
    SourceId,
    LayerId,
    SubLayerId,
    TERRAIN_EXAGGERATION,
} from '@/app/features/MainMap/consts';
import { SourceId as MiniMapSourceId } from '@/app/features/RiverRunner/MiniMap/config';
import { BasemapId, BasemapStyles } from '@/app/components/Map/types';
import { basemaps } from '@/app/components/Map/consts';
import { getDefaultGeojson } from '@/lib/state/utils';
import { DEFAULT_DRIVER, TDriver } from '@/lib/state/river-runner/types';
import { NOTIFICATION_TYPE } from '@/lib/state/notifications/types';
import { MainstemData } from '@/app/types';
import { clipLine } from '@/services/river-runner/utils/clipLine';
import { findClosestFeatureToPoint } from '@/services/river-runner/utils/findClosestFeatureToPoint';
import {
    getFeatureId,
    getLayerId,
    getReferenceFeatureGroups,
    isTFeaturePair,
} from './utils/getReferenceFeatureGroups';
import { findNearestFeature } from './utils/findNearestFeature';
import { Root } from 'react-dom/client';
import { showRiverRunnerPopup } from '@/app/features/RiverRunner/Popup/show';

export type TRiverRunnerDependencies = {
    loadingManager: LoadingManager;
    notificationManager: NotificationManager;
    stateService: RiverRunnerStateService;
    dataService: RiverRunnerDataService;
};

const MAPBOX_CTRL_CLASSES = [
    '.mapboxgl-ctrl-zoom-in',
    '.mapboxgl-ctrl-zoom-out',
    '.mapboxgl-ctrl-compass',
    '.mapboxgl-ctrl-scale',
];

export class RiverRunnerService {
    private deps: TRiverRunnerDependencies;
    protected map: Map | null = null;
    protected miniMap: Map | null = null;
    protected popup: Popup | null = null;
    protected root: Root | null = null;
    protected container: HTMLDivElement | null = null;
    private advanced: boolean;
    private visibleLayers: TMainInitialState['visibleLayers'] | null = null;
    private originalStyle: BasemapStyles | null = null;
    private referenceFeatureGroups: TReferenceFeatureGroups | null = null;
    private activePopupSourceId: string | null = null;

    constructor(
        deps: TRiverRunnerDependencies,
        advanced: boolean = false,
        driver: TDriver = DEFAULT_DRIVER
    ) {
        this.deps = deps;
        this.advanced = advanced;
        this.deps.stateService.setDriver(structuredClone(driver));
    }

    private disableLayers() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        this.visibleLayers = this.deps.stateService.getLayerVisiblity();
        this.deps.stateService.setLayerVisiblity({
            [LayerId.MajorRivers]: false,
            [LayerId.HUC2]: false,
            [LayerId.Mainstems]: false,
            [SubLayerId.HUC2Labels]: false,
            [LayerId.AssociatedData]: false,
            [SubLayerId.AssociatedDataClusterCount]: false,
            [SubLayerId.AssociatedDataClusters]: false,
            [SubLayerId.AssociatedDataUnclustered]: false,
        });
    }

    private enableLayers() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        if (this.visibleLayers) {
            this.deps.stateService.setLayerVisiblity(this.visibleLayers);
            this.visibleLayers = null;
        }
    }

    private setRiverRunnerStyle() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }
        this.map.setTerrain({
            source: SourceId.Terrain,
            exaggeration: TERRAIN_EXAGGERATION,
        });

        const originalStyle = this.deps.stateService.getBasemap();
        if (originalStyle !== basemaps[BasemapId.Satellite]) {
            // Use optimize flag to reduce background tile size
            this.deps.stateService.setBasemap(
                (basemaps[BasemapId.Satellite] +
                    '?optimize=true') as BasemapStyles
            );
            this.originalStyle = originalStyle;
        }
    }

    private undoRiverRunnerStyle() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        this.map.setTerrain(null);

        if (this.originalStyle) {
            this.deps.stateService.setBasemap(this.originalStyle);
        }
    }

    // Making this an arrow function keeps the 'this' context explicit
    getPreviousPopup() {
        if (!this.activePopupSourceId || !this.referenceFeatureGroups) {
            console.error('Missing active group or feature Id.');
            return;
        }

        const referenceFeature = this.deps.stateService.getReferenceFeature();

        if (!referenceFeature) {
            const nextFeature =
                this.referenceFeatureGroups.pointLayers[
                    this.activePopupSourceId
                ][0] ??
                this.referenceFeatureGroups.polygonLayers[
                    this.activePopupSourceId
                ][0] ??
                null;

            this.deps.stateService.setReferenceFeature(
                feature(nextFeature.geometry, nextFeature.properties)
            );
            return;
        }

        const pointLayers =
            this.referenceFeatureGroups.pointLayers[this.activePopupSourceId];

        if (pointLayers && pointLayers.length > 0) {
            const currentIndex = pointLayers.findIndex(
                (l) => getFeatureId(l) === getFeatureId(referenceFeature)
            );

            if (currentIndex !== -1) {
                const nextIndex =
                    currentIndex === 0
                        ? pointLayers.length - 1
                        : currentIndex - 1;

                const nextFeature = pointLayers[nextIndex];
                this.deps.stateService.setReferenceFeature(
                    feature(nextFeature.geometry, nextFeature.properties)
                );
            } else {
                console.error('Unable to find next popup feature index.');
            }
        }

        const polygonLayers =
            this.referenceFeatureGroups.polygonLayers[this.activePopupSourceId];

        if (polygonLayers && polygonLayers.length > 0) {
            const currentIndex = polygonLayers.findIndex(
                (l) => getFeatureId(l) === getFeatureId(referenceFeature)
            );

            if (currentIndex !== -1) {
                const nextIndex =
                    currentIndex === 0
                        ? polygonLayers.length - 1
                        : currentIndex - 1;
                const nextFeature = polygonLayers[nextIndex];
                this.deps.stateService.setReferenceFeature(
                    feature(nextFeature.geometry, nextFeature.properties)
                );
            } else {
                console.error('Unable to find next popup feature index.');
            }
        }

        this.showPopup();
    }

    getNextPopup() {
        if (!this.activePopupSourceId || !this.referenceFeatureGroups) {
            console.error('Missing active group or feature Id.');
            return;
        }

        const referenceFeature = this.deps.stateService.getReferenceFeature();

        if (!referenceFeature) {
            const nextFeature =
                this.referenceFeatureGroups.pointLayers[
                    this.activePopupSourceId
                ][0] ??
                this.referenceFeatureGroups.polygonLayers[
                    this.activePopupSourceId
                ][0] ??
                null;

            this.deps.stateService.setReferenceFeature(
                feature(nextFeature.geometry, nextFeature.properties)
            );
            return;
        }

        const pointLayers =
            this.referenceFeatureGroups.pointLayers[this.activePopupSourceId];

        if (pointLayers && pointLayers.length > 0) {
            const currentIndex = pointLayers.findIndex(
                (l) => getFeatureId(l) === getFeatureId(referenceFeature)
            );

            if (currentIndex !== -1) {
                const nextIndex =
                    currentIndex === pointLayers.length - 1
                        ? 0
                        : currentIndex + 1;

                const nextFeature = pointLayers[nextIndex];
                this.deps.stateService.setReferenceFeature(
                    feature(nextFeature.geometry, nextFeature.properties)
                );
            } else {
                console.error('Unable to find next popup feature index.');
            }
        }

        const polygonLayers =
            this.referenceFeatureGroups.polygonLayers[this.activePopupSourceId];

        if (polygonLayers && polygonLayers.length > 0) {
            const currentIndex = polygonLayers.findIndex(
                (l) => getFeatureId(l) === getFeatureId(referenceFeature)
            );

            if (currentIndex !== -1) {
                const nextIndex =
                    currentIndex === polygonLayers.length - 1
                        ? 0
                        : currentIndex + 1;
                const nextFeature = polygonLayers[nextIndex];
                this.deps.stateService.setReferenceFeature(
                    feature(nextFeature.geometry, nextFeature.properties)
                );
            } else {
                console.error('Unable to find next popup feature index.');
            }
        }

        this.showPopup();
    }

    private showPopup() {
        if (!this.activePopupSourceId || !this.referenceFeatureGroups) {
            console.error('Missing active group or feature Id.');
            return;
        }

        if (!this.hasMap()) {
            return;
        }

        if (!this.hasPopup()) {
            return;
        }

        if (!this.hasRoot()) {
            return;
        }

        if (!this.hasContainer()) {
            return;
        }

        const feature = this.deps.stateService.getReferenceFeature();

        if (!feature) {
            console.error('Unable to locate feature for popup.');
            return;
        }

        showRiverRunnerPopup(
            this.map,
            feature,
            this.activePopupSourceId as LayerId,
            this.root,
            this.container,
            this.popup,
            true
        );
    }

    setMap(map: Map) {
        this.map = map;

        return Boolean(this.map);
    }

    private hasMap(): this is this & { map: Map } {
        return this.map !== null;
    }

    setMiniMap(miniMap: Map) {
        this.miniMap = miniMap;

        return Boolean(this.miniMap);
    }

    private hasMiniMap(): this is this & { miniMap: Map } {
        return this.miniMap !== null;
    }

    setPopup(popup: Popup) {
        this.popup = popup;

        return Boolean(this.popup);
    }

    private hasPopup(): this is this & { popup: Popup } {
        return this.popup !== null;
    }

    setRoot(root: Root) {
        this.root = root;

        return Boolean(this.root);
    }

    private hasRoot(): this is this & { root: Root } {
        return this.root !== null;
    }

    setContainer(container: HTMLDivElement) {
        this.container = container;

        return Boolean(this.container);
    }

    private hasContainer(): this is this & { container: HTMLDivElement } {
        return this.container !== null;
    }

    private async manage<T>(fetcher: () => Promise<T>): Promise<T | undefined> {
        try {
            return await fetcher();
        } catch (error) {
            console.error(error);
            this.reset();
            this.deps.notificationManager.show(
                'Critical data request failed. Cancelling river run.',
                NOTIFICATION_TYPE.Error,
                8000
            );
        }
    }

    setDriver(driver: Partial<TDriver>) {
        this.deps.stateService.setDriver(driver);
    }

    reset() {
        if (!this.hasMap()) {
            return;
        }

        if (!this.hasPopup()) {
            return;
        }

        this.deps.stateService.setStatus('external');
        this.deps.stateService.setFlag({
            abort: false,
            error: false,
            paused: false,
        });
        this.deps.stateService.setRiverFeatures([]);
        this.deps.stateService.setRunSettings(null);
        this.deps.stateService.setFrameSettings(null);
        this.clearFlowlineVisual();

        for (const layerId of this.deps.stateService.getReferenceLayers()) {
            const layerDefinition = getLayerDefinition(layerId);
            if (this.map.getLayer(layerId)) {
                this.map.setLayoutProperty(layerId, 'visibility', 'none');
            }

            if (
                layerDefinition?.subLayers &&
                layerDefinition.subLayers.length > 0
            ) {
                for (const subLayer of layerDefinition.subLayers) {
                    if (this.map.getLayer(subLayer.id)) {
                        this.map.setLayoutProperty(
                            subLayer.id,
                            'visibility',
                            'none'
                        );
                    }
                }
            }
        }

        this.activePopupSourceId = null;
        this.referenceFeatureGroups = null;
        this.popup.remove();
        this.deps.stateService.setReferenceFeature(null);
        this.enableMapInteractions();
        this.enableLayers();
        this.undoRiverRunnerStyle();
    }

    private addCurrentPositionToMiniMap(
        featureCollection: FeatureCollection<Point>
    ) {
        if (!this.hasMiniMap()) {
            return;
        }

        const source = this.miniMap.getSource<GeoJSONSource>(
            MiniMapSourceId.CurrentPosition
        );

        if (source) {
            source.setData(featureCollection);
        }
    }

    private addRiverToMiniMap(
        featureCollection: FeatureCollection<LineString>
    ): LngLatBoundsLike | undefined {
        if (!this.hasMiniMap()) {
            return;
        }

        const source = this.miniMap.getSource<GeoJSONSource>(
            MiniMapSourceId.Flowlines
        );

        if (source) {
            const bounds = bbox(featureCollection) as LngLatBoundsLike;

            this.miniMap.fitBounds(bounds, {
                animate: false,
                padding: 10,
                retainPadding: false,
            });
            source.setData(featureCollection);

            return bounds;
        }
    }

    private disableMapInteractions() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        if (document) {
            const mapElement = document.getElementById(
                `map-container-${MAP_ID}`
            );
            if (mapElement) {
                for (const ctrl of MAPBOX_CTRL_CLASSES) {
                    mapElement
                        .querySelector(ctrl)
                        ?.setAttribute('style', 'display:none;');
                }
            }
        }

        this.map._interactive = false;
        this.map.scrollZoom.disable();
    }

    private enableMapInteractions() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        if (document) {
            const mapElement = document.getElementById(
                `map-container-${MAP_ID}`
            );
            if (mapElement) {
                for (const ctrl of MAPBOX_CTRL_CLASSES) {
                    mapElement.querySelector(ctrl)?.setAttribute('style', '');
                }
            }
        }

        this.map._interactive = true;
        this.map.scrollZoom.enable();
    }

    private setFlowlineVisual(
        featureCollection: FeatureCollection<LineString>
    ) {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const source = this.map.getSource<GeoJSONSource>(
            SourceId.RiverRunnerFlowlines
        );

        if (source) {
            source.setData(featureCollection);
        }
    }

    private clearFlowlineVisual() {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const source = this.map.getSource<GeoJSONSource>(
            SourceId.RiverRunnerFlowlines
        );

        if (source) {
            source.setData(getDefaultGeojson());
        }
    }

    /**
     * The smoothing coefficient determines the rate at which we sample coordinates from the
     * path. The higher the coefficient, the greater the distance between samples. Meaning
     * resultant geometry will contain less coordinates
     *
     * @private
     * @param {number} pathLength
     * @returns {number}
     */
    private getSmoothingCoefficient(pathLength: number) {
        const driver = this.deps.stateService.getDriver();
        return Math.min(
            Math.floor(5 * driver.altitudeMultiplier),
            Math.floor(pathLength / 4)
        );
    }

    private async createDownstreamFeatures(
        feature: Feature<LineString, MainstemData>,
        signal?: AbortSignal
    ): Promise<FeatureCollection<LineString, MainstemData>> {
        let hasDownstreamMainstemId =
            feature.properties.downstream_mainstem_id.length !== 0;
        const features: Array<Feature<LineString, MainstemData>> = [feature];
        let limit = 0;
        while (hasDownstreamMainstemId && limit < 5) {
            const f = await this.deps.dataService.getDownstreamMainstem(
                features[features.length - 1],
                signal
            );
            if (f) {
                // Get the ending coordinate of the previous mainstem
                const downstreamCoordinate =
                    features[features.length - 1].geometry.coordinates.at(-1)!;

                // Clip any upstream geometry of the last ending coordinate
                const cleanLine = lineString(
                    clipLine(f, downstreamCoordinate).geometry.coordinates,
                    f.properties
                );

                features.push(cleanLine);

                // There is a downstream mainstem
                hasDownstreamMainstemId =
                    f.properties.downstream_mainstem_id.length !== 0;
            } else {
                hasDownstreamMainstemId = false;
            }
            limit += 1;
        }

        return featureCollection(features);
    }

    private saveRiverFeatures(riverFeatures: TRiverProperties[]) {
        // Omit geometry, unused outside of river runner
        this.deps.stateService.setRiverFeatures(
            riverFeatures.map((r) => ({
                feature_data_index: r.feature_data_index,
                progress: r.progress,
                name: r.name,
                uri: r.uri,
                distance_from_destination: r.distance_from_destination,
                stream_level: r.stream_level,
                length_km: r.length_km,
                stop_point: r.stop_point,
            }))
        );
    }

    private async getElevations(
        coordinatePath: Position[],
        arrayStep: number = 10
    ) {
        const elevationCoordinates = coordinatePath.filter((element, index) => {
            return index % arrayStep === 0;
        });

        const responses = await Promise.all(
            elevationCoordinates.map(([lng, lat]) =>
                this.deps.dataService.getElevationAtPosition({ lng, lat })
            )
        );

        // TODO: handle undefined responses

        const data = responses
            .flatMap((res) =>
                res ? [res.features.slice(-1)[0].properties.ele] : []
            )
            .map((d, i, n) => {
                if (d) {
                    return d;
                } else if (i === 0) {
                    return n[i + 1];
                } else {
                    return n[i - 1];
                }
            });

        return data;
    }

    private precalculateInitialCamera({
        initialElevation,
        cameraPitch,
        smoothedPath,
        distanceGap,
        routeDistance,
    }: {
        initialElevation: number;
        cameraPitch: number;
        smoothedPath: Position[];
        distanceGap: number;
        routeDistance: number;
    }): { zoom: number; center: LngLat } {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return { zoom: -1, center: { lng: -1, lat: -1 } as LngLat };
        }

        // SL: Store current camera info
        const currentZoom = this.map.getZoom();
        const currentCenter = this.map.getCenter();
        const currentBearing = this.map.getBearing();
        const currentPitch = this.map.getPitch();

        let alongTarget = along(
            lineString(smoothedPath),
            routeDistance * 0.000005
        ).geometry.coordinates;

        if (alongTarget === smoothedPath[0]) {
            alongTarget = smoothedPath[1];
        }

        const driver = this.deps.stateService.getDriver();

        const alongCamera = findArtificialCameraPoint({
            distanceGap: driver.altitudeMultiplier * distanceGap,
            originPoint: smoothedPath[0],
            targetPoint: alongTarget,
        });

        const bearing = bearingBetween(alongCamera, alongTarget);

        // SL: Position the camera how it will be positioned on the first tick of the run
        positionCamera({
            map: this.map,
            cameraCoordinates: alongCamera,
            elevation: initialElevation,
            bearing,
            pitch: cameraPitch,
        });

        // SL: Log the zoom/center
        const zoom = this.map.getZoom();
        const center = this.map.getCenter();

        // SL: Send the camera back to where it came from, without user seeing anything
        this.map.jumpTo({
            zoom: currentZoom,
            center: currentCenter,
            bearing: currentBearing,
            pitch: currentPitch,
        });

        // SL: Return zoom and center so that we can fly to the exact start point and it won't be jarring when the run starts
        return { zoom, center };
    }

    private async getMainstems(
        coords: LngLat,
        signal?: AbortSignal
    ): Promise<FeatureCollection<LineString, MainstemData> | undefined> {
        // Locate the closest mainstems to the coordinates
        const closestFeatureCollection = await this.manage(() =>
            this.deps.dataService.getNearestMainstem(coords, signal)
        );

        if (this.deps.stateService.hasAborted()) {
            return;
        }

        if (
            !closestFeatureCollection ||
            closestFeatureCollection.features.length === 0
        ) {
            this.deps.stateService.setStatus('error');
            return;
        }

        // If more than one mainstem is found, locate the mainstem closest to the original point
        const closestFeature = findClosestFeatureToPoint(
            [coords.lng, coords.lat],
            closestFeatureCollection
        );

        if (!closestFeature) {
            return;
        }

        // Clip any upstream geometry so the start is close to the point
        const clippedFeature = lineString(
            clipLine(closestFeature, [coords.lng, coords.lat]).geometry
                .coordinates,
            closestFeature.properties
        );

        // Locate all downstream features, clipping geometry upstream of the intersection
        const mainstemCollection = await this.manage(() =>
            this.createDownstreamFeatures(clippedFeature, signal)
        );

        return mainstemCollection;
    }

    private processGeometry(
        mainstemCollection: FeatureCollection<LineString, MainstemData>
    ): {
        miniMapBounds: LngLatBoundsLike | undefined;
        coordinatePath: Position[];
    } {
        // SL: Find start and end points
        const startRiver = structuredClone(mainstemCollection.features[0]);
        const originPoint = startRiver.geometry.coordinates[0];

        // SL: Update props used by child components
        const currentLocation = featureCollection([point(originPoint)]);

        this.setFlowlineVisual(mainstemCollection);
        const miniMapBounds = this.addRiverToMiniMap(mainstemCollection);
        this.addCurrentPositionToMiniMap(currentLocation);

        // SL: Construct full coordinate path by taking the first coordinate in each flowline (each coordinate in the flowline is an unnecessary level of detail)
        return {
            miniMapBounds,
            coordinatePath: mainstemCollection.features
                .map((feature) => feature.geometry.coordinates)
                .flat()
                .filter((d, i) => i === 0 || i % 5 === 0),
        };
    }

    private async createRunSettings(
        coordinatePath: Position[],
        miniMapBounds: LngLatBoundsLike | undefined,
        riverFeatures: TRiverProperties[]
    ): Promise<TRunSettings | undefined> {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        let terrainElevationMultiplier = 1;
        let cameraBaseAltitude = 3600;
        const elevationArrayStep = Math.min(coordinatePath.length / 2 - 1, 100);

        let elevations = getElevationsMapQuery(
            coordinatePath,
            this.map,
            elevationArrayStep
        );

        if (elevations.includes(null)) {
            elevations = await this.getElevations(
                coordinatePath,
                elevationArrayStep
            );
            cameraBaseAltitude = 4300;
            terrainElevationMultiplier = TERRAIN_EXAGGERATION + 0.25;
        }

        const safeElevations = elevations.flatMap((e) =>
            typeof e === 'number' ? [e] : []
        );

        const driver = this.deps.stateService.getDriver();

        // SL: Take base altitude and then adjust up based on the elevation of the first coordinate
        // The multiplier is necessary for higher elevations since they tend to be mountainous areas, as well, requiring additional height for the camera
        const initialElevation =
            cameraBaseAltitude +
            driver.altitudeMultiplier *
                terrainElevationMultiplier *
                Math.round(safeElevations[0]);

        const targetPitch = 69;
        const distanceGap =
            (initialElevation * Math.tan((targetPitch * Math.PI) / 180)) / 1000;

        // SL: Create smoothed path by averaging coordinates with their neighbors. This helps reduce horizontal movement with bendy rivers.
        const smoothedPath = pathSmoother(
            coordinatePath,
            this.getSmoothingCoefficient(coordinatePath.length)
        );

        const routeDistance = pathDistance(smoothedPath);
        // const trueRouteDistance = pathDistance(coordinatePath);

        let firstBearingPoint = along(
            lineString(smoothedPath),
            routeDistance * 0.00005
        ).geometry.coordinates;

        if (firstBearingPoint === smoothedPath[0]) {
            firstBearingPoint = smoothedPath[1];
        }
        const cameraStart = findArtificialCameraPoint({
            distanceGap: driver.altitudeMultiplier * distanceGap,
            originPoint: smoothedPath[0],
            targetPoint: firstBearingPoint,
        });

        const initialBearing = bearingBetween(cameraStart, smoothedPath[0]);

        // SL: We'll calculate the pitch based on the altitude/distance from camera to target
        const cameraPitch = calculatePitch(
            initialElevation,
            1000 * distance(cameraStart, smoothedPath[0])
        );

        // SL: Pre-calculate initial camera center/zoom based on starting coordinates, so that flyTo function can end in correct place
        const { zoom, center } = this.precalculateInitialCamera({
            initialElevation,
            cameraPitch,
            smoothedPath,
            distanceGap,
            routeDistance,
        });

        // SL: Maintain a consistent speed using the route distance. The higher the speed coefficient, the slower the runner will move.
        const speedCoefficient =
            smoothedPath.length < 50 ? 200 : 185 - 5 * (cameraPitch - 70);
        const animationDuration = Math.round(speedCoefficient * routeDistance);

        return {
            zoom,
            center: {
                lng: center.lng,
                lat: center.lat,
            },
            miniMapBounds,

            cameraBaseAltitude,
            pitch: cameraPitch,
            initialBearing,

            paths: {
                coordinate: coordinatePath,
                smoothed: smoothedPath,
            },

            distance: routeDistance,
            gap: distanceGap,

            terrain: {
                elevations: safeElevations,
                multiplier: terrainElevationMultiplier,
            },

            features: riverFeatures,
            duration: animationDuration,
        };
    }

    async initialize(e: TMapInteraction) {
        this.deps.stateService.setStatus('unitialized');
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        if (!this.deps.dataService.hasAccessToken()) {
            // TODO: handling
            console.error('Missing access token');
            return;
        }

        // Currently processing a previous click
        // _interactive can be undefined, which is valid for running RR
        if (this.map._interactive === false) {
            console.warn('Duplicate call to initialize River Runner');
            return;
        }

        this.disableMapInteractions();
        this.disableLayers();
        this.setRiverRunnerStyle();

        const loadingInstance = this.deps.loadingManager.add(
            'Initializing River Run',
            LOADING_TYPE.RiverRunnerInit
        );

        const mainstemCollection = await this.manage(() =>
            this.getMainstems(e.lngLat)
        );

        if (!mainstemCollection || !mainstemCollection.features) {
            this.deps.notificationManager.show(
                'Unable to locate any nearby mainstems',
                NOTIFICATION_TYPE.Error
            );
            this.reset();
            return;
        }

        const riverFeatures = getFeatureGroups(mainstemCollection);
        const { coordinatePath, miniMapBounds } =
            this.processGeometry(mainstemCollection);

        this.deps.stateService.setStatus('calculating');

        const runSettings = await this.manage(() =>
            this.createRunSettings(coordinatePath, miniMapBounds, riverFeatures)
        );

        if (!runSettings) {
            this.deps.notificationManager.show(
                'An error occurred proccessing this River Run',
                NOTIFICATION_TYPE.Error
            );
            this.reset();
            return;
        }

        this.saveRiverFeatures(riverFeatures);
        this.deps.stateService.setRunSettings(runSettings);

        this.deps.stateService.setStatus('overview');

        this.deps.loadingManager.remove(loadingInstance);
    }

    startRun(settings: TRunSettings) {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        // TODO: why not disable _interactive
        this.map.scrollZoom.disable();

        // Use default playback speed and altitude multiplier
        this.deps.stateService.setDriver(DEFAULT_DRIVER);
        this.deps.stateService.setFlag({ paused: false });

        // SL: Fly to clicked point and pitch camera (initial "raindrop" animation)
        this.map.flyTo({
            center: settings.center,
            zoom: settings.zoom,
            speed: 0.9,
            curve: 1,
            pitch: settings.pitch,
            bearing: settings.initialBearing,
            easing(t) {
                return t;
            },
        });

        this.deps.stateService.setStatus('running');

        this.map.once('moveend', () => {
            this.map._interactive = true;

            for (const layerId of this.deps.stateService.getReferenceLayers()) {
                const layerDefinition = getLayerDefinition(layerId);
                if (this.map.getLayer(layerId)) {
                    this.map.setLayoutProperty(
                        layerId,
                        'visibility',
                        'visible'
                    );
                }

                if (
                    layerDefinition?.subLayers &&
                    layerDefinition.subLayers.length > 0
                ) {
                    for (const subLayer of layerDefinition.subLayers) {
                        if (this.map.getLayer(subLayer.id)) {
                            this.map.setLayoutProperty(
                                subLayer.id,
                                'visibility',
                                'visible'
                            );
                        }
                    }
                }
            }
            // SL: When "raindrop" animation (flyto) is finished, begin the river run
            this.runRiver(settings);
        });
    }

    /**
     * Attempt to modify mapbox camera internal settings. Handles fallback if unable to modify the
     * camera elevation reference.
     *
     * @private
     */
    private setCameraReferenceToSeaLevel() {
        // If the camera's elevation reference is set to ground, the Free Camera API will use the terrain as
        // an offset resulting in the camera Z-position being: "Camera Height" + "Specified Altitude". This
        // introduces an undesired camera jitter as it moves over geography.

        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const transform = this.map?.transform;

        // Confirm that this private property still exists and supports the data type we expect
        if (
            transform &&
            transform?.cameraElevationReference &&
            typeof transform.cameraElevationReference === 'string'
        ) {
            transform.cameraElevationReference = 'sea';
        } else {
            // If we are unable to modify the elevation reference, the terrain will
            // cause the camera to shake during the run
            this.map.setTerrain(null);
            this.deps.notificationManager.show(
                'An issue has occurred, disabling 3D terrain.',
                NOTIFICATION_TYPE.Error,
                5000
            );
        }
    }

    private runRiver(settings: TRunSettings) {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const startPoints = settings.features.map((d) => d.progress);
        const start = startPoints[0];

        const stopPoints = settings.features.map((d) => d.stop_point);
        const stop = stopPoints[0] ?? null; // reduce to just number or null
        this.deps.stateService.setActiveFeatureIndex(0);

        const driver = this.deps.stateService.getDriver();

        // Letting this live outside so that we dont create new copies every frame
        let route = pathSmoother(
            settings.paths.smoothed,
            this.getSmoothingCoefficient(settings.paths.coordinate.length)
        );

        const distance = pathDistance(route);
        const frameSettings: TFrameSettings = {
            startTime: undefined,
            phase: 0,
            tick: 0,
            lastTime: undefined,
            phaseGap: settings.gap / distance,
            segment: {
                start,
                stop,
            },
            distance,
            // SL: This adjusts the run speed based on the altitude. It seems *very* complicated, but it's the closest I've come to keeping perceptual speed consistent.
            speedCoefficient:
                1 /
                Math.pow(1 + 1.1 * Math.log(driver.altitudeMultiplier), 1.25),
        };

        this.setCameraReferenceToSeaLevel();

        let lastStoreUpdate = 0;
        let lastAltitudeMultiplier = driver.altitudeMultiplier;
        const frame = (time: number) => {
            if (frameSettings.startTime === undefined) {
                frameSettings.startTime = frameSettings.lastTime = time;
            }

            let activeFeatureIndex =
                this.deps.stateService.getActiveFeatureIndex();

            if (activeFeatureIndex === null) {
                return;
            }

            const driver = this.deps.stateService.getDriver();

            // SL: If a user has clicked one of the features in the navigation box, we'll need to adjust the "phase" to jump to that feature
            const phaseJump = this.deps.stateService.getPhaseJump();
            if (phaseJump !== null) {
                this.deps.stateService.setPhaseJump(null);
                const nextIndex = this.deps.stateService
                    .getRiverFeatures()
                    .findIndex((r) => r.progress ?? 0 >= phaseJump);
                if (nextIndex > -1) {
                    this.deps.stateService.setActiveFeatureIndex(nextIndex);
                    activeFeatureIndex =
                        this.deps.stateService.getActiveFeatureIndex();
                    frameSettings.phase = phaseJump;
                    frameSettings.segment.start = startPoints[nextIndex];
                    frameSettings.segment.stop = stopPoints[nextIndex] ?? null;

                    this.deps.stateService.setPhaseJump(null);
                }
            }

            if (lastAltitudeMultiplier !== driver.altitudeMultiplier) {
                route = pathSmoother(
                    settings.paths.coordinate,
                    this.getSmoothingCoefficient(
                        settings.paths.coordinate.length
                    )
                );
                frameSettings.distance = pathDistance(route);

                frameSettings.phaseGap = settings.gap / frameSettings.distance;

                // SL: This adjusts the run speed based on the altitude. It seems *very* complicated, but it's the closest I've come to keeping perceptual speed consistent.
                frameSettings.speedCoefficient =
                    1 /
                    Math.pow(
                        1 + 1.1 * Math.log(driver.altitudeMultiplier),
                        1.25
                    );

                lastAltitudeMultiplier = driver.altitudeMultiplier;
            }

            // SL: phase determines how far through the animation we are
            if (!this.deps.stateService.hasPaused()) {
                frameSettings.phase +=
                    driver.playbackSpeed *
                    ((time - (frameSettings.lastTime ?? 0)) /
                        (settings.duration * frameSettings.speedCoefficient));
            }

            // SL: If rewinding and user rewinds past the start, this will puase it and keep it from bugging out
            if (frameSettings.phase < 0) {
                frameSettings.phase = 0;
                driver.playbackSpeed = 1;

                this.deps.stateService.setFlag({ paused: true });
            }

            frameSettings.lastTime = time;

            // SL: When finished, exit animation loop and zoom out to show ending point
            if (
                frameSettings.phase > 1 ||
                this.deps.stateService.hasAborted()
            ) {
                this.exitNavigation({
                    coordinatePath: settings.paths.coordinate,
                });
                return;
            }

            // SL: When you hit next feature group, adjust index
            if (
                frameSettings.segment.stop &&
                frameSettings.phase >= frameSettings.segment.stop
            ) {
                this.deps.stateService.setActiveFeatureIndex(
                    activeFeatureIndex + 1
                );
                activeFeatureIndex =
                    this.deps.stateService.getActiveFeatureIndex();
                frameSettings.segment.start = frameSettings.segment.stop;
                frameSettings.segment.stop =
                    stopPoints[activeFeatureIndex] ?? null;
            }

            // SL: If winding in reverse, and encountering a feature group change, do the reverse
            if (
                frameSettings.segment.start &&
                frameSettings.phase <= frameSettings.segment.start
            ) {
                this.deps.stateService.setActiveFeatureIndex(
                    activeFeatureIndex - 1
                );
                activeFeatureIndex =
                    this.deps.stateService.getActiveFeatureIndex();
                frameSettings.segment.stop = frameSettings.segment.start;
                frameSettings.segment.start = startPoints[activeFeatureIndex];
            }

            // SL: Calculate camera elevation using the base elevation and the elevation at the specific coordinate point
            const elevationLast =
                settings.terrain.elevations[
                    Math.floor(
                        settings.terrain.elevations.length * frameSettings.phase
                    )
                ];
            const elevationNext =
                settings.terrain.elevations[
                    Math.ceil(
                        settings.terrain.elevations.length * frameSettings.phase
                    )
                ] ||
                settings.terrain.elevations[
                    Math.ceil(
                        settings.terrain.elevations.length * frameSettings.phase
                    ) - 1
                ];
            const elevationStepProgress =
                settings.terrain.elevations.length * frameSettings.phase -
                Math.floor(
                    settings.terrain.elevations.length * frameSettings.phase
                );

            const elevationEstimate =
                elevationLast +
                (elevationNext - elevationLast) * elevationStepProgress;
            const tickElevation =
                settings.cameraBaseAltitude +
                driver.altitudeMultiplier *
                    settings.terrain.multiplier *
                    Math.round(elevationEstimate);

            let alongTarget = along(
                lineString(route),
                frameSettings.distance *
                    (frameSettings.phase === 0 ? 0.000005 : frameSettings.phase)
            ).geometry.coordinates;

            if (alongTarget === route[0]) {
                alongTarget = route[1];
            }

            const alongCamera =
                frameSettings.phase -
                    driver.altitudeMultiplier * frameSettings.phaseGap <
                0
                    ? findArtificialCameraPoint({
                          distanceGap: driver.altitudeMultiplier * settings.gap,
                          originPoint: route[0],
                          targetPoint: alongTarget,
                      })
                    : along(
                          lineString(route),
                          frameSettings.distance *
                              (frameSettings.phase -
                                  driver.altitudeMultiplier *
                                      frameSettings.phaseGap)
                      ).geometry.coordinates;

            const bearing = bearingBetween(alongCamera, alongTarget);

            // SL: Generate/position a camera along route, pointed in direction of target point at set pitch
            positionCamera({
                map: this.map,
                cameraCoordinates: alongCamera,
                elevation: tickElevation,
                pitch: settings.pitch ?? 70,
                bearing,
            });

            // SL: This will update the location of the marker on the locator map
            // Update tracked settings 4 times per sec (every 250ms)
            if (time - lastStoreUpdate > 250) {
                this.deps.stateService.setFrameSettings(
                    structuredClone(frameSettings)
                );
                const currentLocation = featureCollection([point(alongTarget)]);
                this.addCurrentPositionToMiniMap(currentLocation);
                this.exposeReferenceFeatures(alongTarget);

                lastStoreUpdate = time;
            }
            frameSettings.tick = frameSettings.tick + 1;

            window?.requestAnimationFrame(frame);
        };

        window?.requestAnimationFrame(frame);
    }

    // export type TReferenceLayerMap = {
    //     renderedFeaturesList: Array<LayerId | SubLayerId>;
    //     layerDefinitions: MainLayerDefinition[];
    // };
    private createLayerMap(): TReferenceLayerMap | undefined {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const referenceLayers = this.deps.stateService.getReferenceLayers();

        const referenceLayerMap: TReferenceLayerMap = {
            renderedFeaturesList: [],
            layerDefinitions: [],
        };

        for (const layerId of referenceLayers) {
            const layerDefinition = getLayerDefinition(layerId);

            if (layerDefinition) {
                let existInMap = false;
                if (this.map?.getLayer(layerId)) {
                    referenceLayerMap.renderedFeaturesList.push(layerId);
                    existInMap = true;
                }

                for (const { id } of layerDefinition?.subLayers ?? []) {
                    if (this.map?.getLayer(id)) {
                        referenceLayerMap.renderedFeaturesList.push(
                            id as SubLayerId
                        );
                        existInMap = true;
                    }
                }

                if (existInMap) {
                    referenceLayerMap.layerDefinitions.push(layerDefinition);
                } else {
                    console.warn(
                        'No layers or sub-layers found in map for reference layer: ',
                        layerId
                    );
                }
            } else {
                console.warn(
                    'Unable to locate layer definition for reference layer: ',
                    layerId
                );
            }
        }

        return referenceLayerMap;
    }

    private exposeReferenceFeatures(position: Position) {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        const layerMap = this.createLayerMap();

        if (!layerMap) {
            console.error('Unable to create a layer map.');
            return;
        }

        // Add 100px padding to not grab features near the edge of the screen
        const padding = 100;

        const canvas = this.map.getCanvas();

        const features = this.map.queryRenderedFeatures(
            [
                [padding, padding],
                [canvas.width - padding, canvas.height - padding],
            ],
            {
                layers: layerMap.renderedFeaturesList,
            }
        );

        // No features visible, non-issue
        if (features.length === 0) {
            this.deps.stateService.setReferenceFeature(null);
            return;
        }

        const closestFeature = findNearestFeature(position, features);
        if (!closestFeature) {
            console.error('Unable to locate closest feature');
            return;
        }

        const referenceFeature = this.deps.stateService.getReferenceFeature();

        const featureGroups = getReferenceFeatureGroups(features);

        if (!featureGroups) {
            return;
        }

        this.referenceFeatureGroups = featureGroups;

        // The popup for the current feature is still visible
        // Returning at this point will allow the feature groups
        // to update regardless

        if (referenceFeature && this.activePopupSourceId) {
            // Move the reference feature
            if (this.hasPopup()) {
                // Is there another tiled feature we can replace the current with?
                const onScreenFeatures = features.filter(
                    (f) =>
                        getLayerId(f.layer) === this.activePopupSourceId &&
                        getFeatureId(f) === getFeatureId(referenceFeature)
                );

                // Is our specific feature still on screen
                const onScreenFeature = onScreenFeatures.find(
                    (f) =>
                        f?.properties?.fid === referenceFeature?.properties?.fid
                );

                // Is our popup still visible
                if (
                    onScreenFeature &&
                    this.map.getBounds().contains(this.popup.getLngLat())
                ) {
                    return;
                }

                const closestFeature = findNearestFeature(
                    position,
                    onScreenFeatures
                );
                if (closestFeature) {
                    this.popup.setLngLat(
                        centroid(closestFeature).geometry.coordinates as [
                            number,
                            number,
                        ]
                    );
                    this.deps.stateService.setReferenceFeature(
                        feature(
                            closestFeature.geometry,
                            closestFeature.properties
                        )
                    );

                    return;
                }
            }
        }

        const entries = [
            ...Object.entries(this.referenceFeatureGroups.pointLayers),
            ...Object.entries(this.referenceFeatureGroups.polygonLayers),
        ];

        const firstGroupId = entries.find(([, features]) =>
            features.some((feature) =>
                isTFeaturePair(feature)
                    ? getFeatureId(feature.fill) ===
                          getFeatureId(closestFeature) ||
                      getFeatureId(feature.outline) ===
                          getFeatureId(closestFeature)
                    : getFeatureId(feature) === getFeatureId(closestFeature)
            )
        )?.[0];

        if (!firstGroupId) {
            console.error('Unable to locate first feature group.');
            return;
        }

        this.activePopupSourceId = firstGroupId;
        // this.activePopupFeatureId = getFeatureId(closestFeature);
        this.deps.stateService.setReferenceFeature(
            feature(closestFeature.geometry, closestFeature.properties)
        );

        // Show first popup
        this.showPopup();
    }

    private exitNavigation({ coordinatePath }: { coordinatePath: Position[] }) {
        if (!this.hasMap()) {
            // TODO: handling
            console.error('No map provided');
            return;
        }

        if (this.deps.stateService.hasAborted()) {
            this.deps.stateService.setActiveFeatureIndex(-1);
        } else {
            const activeFeatureIndex =
                this.deps.stateService.getActiveFeatureIndex();
            this.deps.stateService.setActiveFeatureIndex(
                (activeFeatureIndex ?? 0) + 1
            );
        }

        this.deps.stateService.setFlag({ abort: false });

        const bounds = getDataBounds(coordinatePath);

        this.map.fitBounds(bounds, {
            bearing: 0,
            pitch: 0,
            padding: 70,
            maxZoom: 12,
            //   offset: window.innerWidth < 600 ? [0, -20] : [0, 0], // On mobile, the search bar will get in the way so we actually want it a little off center
        });

        this.map.once('moveend', () => {
            this.deps.stateService.setStatus('external');
            // TODO
            // postRun = true;

            this.reset();
        });
    }

    load(map: Map, accessToken: string) {
        const results = [];
        results.push(this.deps.dataService.setAccessToken(accessToken));
        results.push(this.setMap(map));

        return results.every((r) => r);
    }

    toggle() {
        this.deps.stateService.setFlag({
            paused: !this.deps.stateService.hasPaused(),
        });
    }

    abort() {
        this.deps.stateService.setFlag({
            abort: true,
        });
    }
}
