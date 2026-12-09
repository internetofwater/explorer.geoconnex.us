import type { Store } from '@/lib/state/store';
import {
    saveRun,
    setActiveFeatureIndex,
    setDriver,
    setFlag,
    setFrameSettings,
    setPhaseJump,
    setReferenceFeature,
    setReferenceLayers,
    setReferenceSourceId,
    setRiverFeatures,
    setRunSettings,
    setStart,
    setStatus,
    setStop,
} from '@/lib/state/river-runner/slice';
import { TInitialState, TRunHistory } from '@/lib/state/river-runner/types';
import { setSelectedBasemap } from '@/lib/state/main/slice';
import type { InitialState as TMainInitialState } from '@/lib/state/main/types';
import { setLayerVisibility } from '@/lib/state/main/slice';
import { BasemapStyles } from '@/app/components/Map/types';
import { TRunSettings } from '@/services/river-runner/types';

export class RiverRunnerStateService {
    private store: Store;
    constructor(store: Store) {
        this.store = store;
    }

    getLayerVisiblity() {
        return this.store.getState().main.visibleLayers;
    }
    setLayerVisiblity(payload: Partial<TMainInitialState['visibleLayers']>) {
        this.store.dispatch(setLayerVisibility(payload));
    }

    getBasemap() {
        return this.store.getState().main.selectedBasemap;
    }
    setBasemap(payload: BasemapStyles) {
        return this.store.dispatch(setSelectedBasemap(payload));
    }

    // Flags
    hasAborted() {
        return this.store.getState().riverRunner.flags.abort;
    }
    hasPaused() {
        return this.store.getState().riverRunner.flags.paused;
    }
    hasError() {
        return this.store.getState().riverRunner.flags.error;
    }
    setFlag(payload: Partial<TInitialState['flags']>) {
        this.store.dispatch(setFlag(payload));
    }

    // Status
    getStatus() {
        return this.store.getState().riverRunner.status;
    }
    setStatus(payload: Partial<TInitialState['status']>) {
        this.store.dispatch(setStatus(payload));
    }

    setStart(payload: TInitialState['segment']['start']) {
        this.store.dispatch(setStart(payload));
    }
    setStop(payload: TInitialState['segment']['stop']) {
        this.store.dispatch(setStop(payload));
    }

    // Run History
    // TODO: reduce object size here?
    saveRun(payload: TRunHistory) {
        this.store.dispatch(saveRun(payload));
    }

    // Active Feature Index
    getActiveFeatureIndex() {
        return this.store.getState().riverRunner.featureIndex;
    }
    setActiveFeatureIndex(payload: TInitialState['featureIndex']) {
        this.store.dispatch(setActiveFeatureIndex(payload));
    }

    // Phase Jump
    getPhaseJump() {
        return this.store.getState().riverRunner.phaseJump;
    }
    setPhaseJump(payload: TInitialState['phaseJump']) {
        this.store.dispatch(setPhaseJump(payload));
    }

    // Reference Layers
    getReferenceLayers() {
        return this.store.getState().riverRunner.referenceLayers;
    }
    setReferenceLayers(payload: TInitialState['referenceLayers']) {
        this.store.dispatch(setReferenceLayers(payload));
    }
    getReferenceFeature() {
        return this.store.getState().riverRunner.referenceFeature;
    }
    setReferenceFeature(payload: TInitialState['referenceFeature']) {
        this.store.dispatch(setReferenceFeature(payload));
    }
    getReferenceSourceId() {
        return this.store.getState().riverRunner.referenceSourceId;
    }
    setReferenceSourceId(payload: TInitialState['referenceSourceId']) {
        this.store.dispatch(setReferenceSourceId(payload));
    }

    getRiverFeatures() {
        return this.store.getState().riverRunner.riverFeatures;
    }
    setRiverFeatures(payload: TInitialState['riverFeatures']) {
        this.store.dispatch(setRiverFeatures(payload));
    }

    setRunSettings(payload: TInitialState['runSettings']) {
        if (payload !== null) {
            const safePayload: TRunSettings = {
                ...payload,
                // Remove accessors
                center: {
                    lng: payload.center.lng,
                    lat: payload.center.lat,
                },
            };
            this.store.dispatch(
                setRunSettings({
                    ...safePayload,
                } as TRunSettings)
            );
        } else {
            this.store.dispatch(setRunSettings(payload));
        }
    }
    setFrameSettings(payload: TInitialState['frameSettings']) {
        this.store.dispatch(setFrameSettings(payload));
    }

    // Driver
    getDriver() {
        return this.store.getState().riverRunner.driver;
    }
    setDriver(payload: Partial<TInitialState['driver']>) {
        this.store.dispatch(setDriver(payload));
    }
}
