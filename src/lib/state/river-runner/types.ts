import { LayerId, SubLayerId } from '@/app/features/MainMap/consts';
import {
    TFrameSettings,
    TRiverStoreProperties,
    TRunSettings,
} from '@/services/river-runner/types';
import { Feature, Position } from 'geojson';
import { LngLatBoundsLike } from 'mapbox-gl';

export const STATUS_TYPE = {
    External: 'external', // We are outside the river runner
    Uninitialized: 'unitialized', // Pre run but within river runner
    Calculating: 'calculating', // Performing key calculations/fetches NOTE: should this all be within loading manager?
    Overview: 'overview', // High level view of the run, last pre-run status
    Running: 'running', // We are in an active river run
    Error: 'error',
} as const;

export type TStatusType = (typeof STATUS_TYPE)[keyof typeof STATUS_TYPE];

type TFlags = {
    abort: boolean; // Cancel the run
    // NOTE: this functionality continues to execute animation frames and create function contexts while paused
    paused: boolean; // Block animation frames
    error: boolean; // Something went wrong
    hasMoreThanOneFeature: boolean; // Include controls for reference feature navigation
    hasMoreThanOneFeatureGroup: boolean; // Include controls for reference feature group navigation
};

export const SCALE_TYPE = {
    National: 'national',
    State: 'state',
    County: 'county',
};

export type TScaleType = (typeof SCALE_TYPE)[keyof typeof SCALE_TYPE];

export type TScale = {
    type: TScaleType;
    coordinates: LngLatBoundsLike; // TODO: confirm correct type
};

type TSegment = {
    stop: string | null; // This is the feature name that we are working towards
    start: string | null; // This is the placename that we are starting from, result of mapbox reverse geocoding
};

export type TRunHistory = {
    coordinates: Position;
    mainstem: string;
};

// SL: Zoom level won't be adjustable on mobile, but it will be set slightly higher to avoid jiterriness
// const DEFAULT_ALTITUDE_MULTIPLIER = window?.innerWidth < 600 ? 1.1 : 0.8;
const DEFAULT_ALTITUDE_MULTIPLIER = 0.9;

export const ALITITUDE_MULTIPLIER_RANGE = {
    min: 0.4,
    max: 3,
};

export const DEFAULT_DRIVER = {
    altitudeMultiplier: DEFAULT_ALTITUDE_MULTIPLIER,
    playbackSpeed: 1,
};

export type TDriver = typeof DEFAULT_DRIVER;

export type TInitialState = {
    status: TStatusType;
    flags: TFlags;
    segment: TSegment;
    scale: TScale | null; // The current view in the minimap
    history: TRunHistory[]; // This will be a simplified history of any runs already taken, TODO
    featureIndex: number; // What feature are we actively viewing
    phaseJump: number | null; // Allow users to jump ahead in the viewing
    riverFeatures: TRiverStoreProperties[]; // Meta information that provides the stages of the run
    frameSettings: TFrameSettings | null;
    runSettings: TRunSettings | null;
    referenceLayers: Array<LayerId>;
    referenceFeature: Feature | null; // Differs from map type, no accessors
    referenceLayerId: (LayerId | SubLayerId) | null;
    driver: TDriver;
};

export const initialState: TInitialState = {
    status: 'external',
    flags: {
        abort: false,
        paused: false,
        error: false,
        hasMoreThanOneFeature: false,
        hasMoreThanOneFeatureGroup: false,
    },
    segment: {
        stop: null,
        start: null,
    },
    scale: null,
    history: [],
    featureIndex: -1,
    phaseJump: null,
    riverFeatures: [],
    frameSettings: null,
    runSettings: null,
    referenceLayers: [],
    referenceFeature: null,
    referenceLayerId: null,
    driver: DEFAULT_DRIVER,
};
