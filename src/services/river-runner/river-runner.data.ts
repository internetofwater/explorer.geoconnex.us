import { TReverseGeocodeFeatureCollection } from '@/services/river-runner/types';
import { TSuperFetchArgs } from '@/utils/superFetch/types';
import { superFetch } from '@/utils/superFetch';
import { LngLat } from 'mapbox-gl';
import { RiverRunnerStateService } from '@/services/river-runner/river-runner.state';
import NotificationManager from '@/managers/notification.manager';
import LoadingManager from '@/managers/loading.manager';
import { NOTIFICATION_TYPE } from '@/lib/state/notifications/types';
import { Feature, FeatureCollection, LineString, Point } from 'geojson';
import { bbox, buffer, point } from '@turf/turf';
import { MainstemData } from '@/app/types';

export type TDataServiceDependencies = {
    stateService: RiverRunnerStateService;
    loadingManager: LoadingManager;
    notificationManager: NotificationManager;
};

export class RiverRunnerDataService {
    private deps: TDataServiceDependencies;
    private cache: Map<string, unknown>;
    protected accessToken: string | null = null;

    constructor(deps: TDataServiceDependencies) {
        this.deps = deps;
        this.cache = new Map<string, unknown>();
    }

    setAccessToken(accessToken: string) {
        this.accessToken = accessToken;

        return Boolean(this.accessToken);
    }

    hasAccessToken(): this is this & { accessToken: string } {
        return this.accessToken !== null && this.accessToken.length > 0;
    }

    private async fetch<T>(
        config: Omit<TSuperFetchArgs<T>, 'cache'>
    ): Promise<T | undefined> {
        // Prevent unnecessary fetches in error state
        if (this.deps.stateService.hasError()) {
            return undefined;
        }

        return superFetch<T>({
            ...config,
            cache: this.cache,
            onCatch:
                config.onCatch ??
                ((error) => {
                    console.error(error);
                    this.deps.stateService.setFlag({ error: true });
                    this.deps.notificationManager.show(
                        'An error occurred in the River Runner Data Service. Check the console for more details',
                        NOTIFICATION_TYPE.Error,
                        5000
                    );
                }),
        });
    }

    async getPlaces(
        coords: LngLat,
        signal?: AbortSignal
    ): Promise<TReverseGeocodeFeatureCollection | undefined> {
        if (!this.hasAccessToken()) {
            return;
        }

        const url = new URL('https://api.mapbox.com/search/geocode/v6/reverse');

        const { lng: longitude, lat: latitude } = coords;

        url.search = new URLSearchParams({
            longitude: String(longitude),
            latitude: String(latitude),
            language: 'en', // Return results in english
            country: 'us,ca,mx', // Return results for US, Canada, and Mexico
            types: 'place', // Return only places
            worldview: 'us', // Return results for a US audience
            access_token: this.accessToken,
        }).toString();

        return await this.fetch({
            url: url.toString(),
            init: {
                signal,
            },
            parse: async (r) => {
                const result =
                    (await r.json()) as TReverseGeocodeFeatureCollection;
                console.log('Mapbox Geocoding API ' + result.attribution); // Include provided attribution
                return result;
            },
            getKey: () => `geocode-api-places-${longitude}-${latitude}`,
        });
    }

    async getNearestMainstem(
        coords: LngLat,
        signal?: AbortSignal
    ): Promise<FeatureCollection<LineString, MainstemData> | undefined> {
        let bufferedPoint = buffer(point([coords.lng, coords.lat]), 1);

        if (!bufferedPoint) {
            return;
        }

        let pointCoords = bbox(bufferedPoint).join(',');
        const url = new URL(
            'https://reference.geoconnex.us/collections/mainstems_v3/items'
        );
        const params = new URLSearchParams({
            bbox: pointCoords,
        });
        url.search = params.toString();

        const radii = [1, 5, 10, 15];

        let featureCollection;
        for (const radius of radii) {
            featureCollection = await this.fetch({
                url: url.toString(),
                init: {
                    signal,
                },
                parse: async (r) => {
                    return (await r.json()) as FeatureCollection<
                        LineString,
                        MainstemData
                    >;
                },
                getKey: () =>
                    `nearest-mainstem-${pointCoords.split(',').join('-')}`,
            });

            bufferedPoint = buffer(point([coords.lng, coords.lat]), radius);

            if (!bufferedPoint) {
                throw new Error(
                    'Unable to create geometry to locate mainstems.'
                );
            }
            pointCoords = bbox(bufferedPoint).join(',');
            params.set('bbox', pointCoords);
            url.search = params.toString();

            if (featureCollection && featureCollection.features.length > 0) {
                break;
            }
        }

        return featureCollection;
    }

    async getDownstreamMainstem(
        feature: Feature<LineString, MainstemData>,
        signal?: AbortSignal
    ): Promise<Feature<LineString, MainstemData> | undefined> {
        const url = new URL(feature.properties.downstream_mainstem_id);

        return await this.fetch({
            url: url.toString(),
            init: {
                headers: {
                    Accept: 'application/json',
                },
                signal,
            },
            parse: async (r) => {
                return (await r.json()) as Feature<LineString, MainstemData>;
            },
            getKey: () => `downstream-mainstem-${url.toString()}`,
        });
    }

    async getElevationAtPosition(
        { lng, lat }: { lng: number; lat: number },
        signal?: AbortSignal
    ) {
        if (!this.hasAccessToken()) {
            throw new Error('No Mapbox Access Token provided');
        }

        const url = new URL(
            `https://api.mapbox.com/v4/mapbox.mapbox-terrain-v2/tilequery/${lng},${lat}.json`
        );

        const params = new URLSearchParams({
            access_token: this.accessToken,
        });
        url.search = params.toString();

        return await this.fetch({
            url: url.toString(),
            init: {
                headers: {
                    'Content-Type': 'application/json',
                },
                signal,
            },
            parse: async (r) => {
                return (await r.json()) as FeatureCollection<
                    Point,
                    {
                        ele: number;
                        index: number;
                        tilequery: {
                            distance: number;
                            geometry: 'polygon'; // This may be incomplete
                            layer: 'contour'; // This may be incomplete
                        };
                    }
                >;
            },
            getKey: () => `position-elevation-${lng}-${lat}`,
        });
    }
}
