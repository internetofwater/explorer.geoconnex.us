import reducer, {
    setStatus,
    setFlag,
    setStart,
    setStop,
    setPerspective,
    saveRun,
    setActiveFeatureIndex,
    setPhaseJump,
    setRiverFeatures,
    setFrameSettings,
    setRunSettings,
    setDriver,
} from '@/lib/state/river-runner/slice';

import {
    DEFAULT_DRIVER,
    initialState,
    STATUS_TYPE,
    TScale,
} from '@/lib/state/river-runner/types';

import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';

const TYPE = TestType.GlobalState;
const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: river-runner`, () => {
    it('should return the initial state', () => {
        expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle setStatus', () => {
        const state = reducer(initialState, setStatus(STATUS_TYPE.Running));

        expect(state.status).toBe(STATUS_TYPE.Running);
    });

    describe('setFlag', () => {
        it('should update a single flag', () => {
            const state = reducer(initialState, setFlag({ paused: true }));

            expect(state.flags).toEqual({
                abort: false,
                paused: true,
                error: false,
                hasMoreThanOneFeature: false,
                hasMoreThanOneFeatureGroup: false,
            });
        });

        it('should merge flags without overwriting unrelated values', () => {
            const state = reducer(
                {
                    ...initialState,
                    flags: {
                        abort: true,
                        paused: false,
                        error: true,
                        hasMoreThanOneFeature: false,
                        hasMoreThanOneFeatureGroup: false,
                    },
                },
                setFlag({ paused: true })
            );

            expect(state.flags).toEqual({
                abort: true,
                paused: true,
                error: true,
                hasMoreThanOneFeature: false,
                hasMoreThanOneFeatureGroup: false,
            });
        });
    });

    it('should handle setStart', () => {
        const state = reducer(initialState, setStart('Portland'));

        expect(state.segment.start).toBe('Portland');
    });

    it('should handle setStop', () => {
        const state = reducer(initialState, setStop('Astoria'));

        expect(state.segment.stop).toBe('Astoria');
    });

    it('should handle setPerspective', () => {
        const perspective: TScale = {
            type: 'state' as const,
            coordinates: [-124, 42, -116, 46],
        };

        const state = reducer(initialState, setPerspective(perspective));

        expect(state.scale).toEqual(perspective);
    });

    describe('saveRun', () => {
        it('should add a run to history', () => {
            const run = {
                coordinates: [-122.5, 45.5],
                mainstem: 'Willamette River',
            };

            const state = reducer(initialState, saveRun(run));

            expect(state.history).toEqual([run]);
        });

        it('should append to existing history', () => {
            const existing = {
                coordinates: [-122, 45],
                mainstem: 'Columbia River',
            };

            const next = {
                coordinates: [-123, 46],
                mainstem: 'Willamette River',
            };

            const state = reducer(
                {
                    ...initialState,
                    history: [existing],
                },
                saveRun(next)
            );

            expect(state.history).toEqual([existing, next]);
        });
    });

    it('should handle setActiveFeatureIndex', () => {
        const state = reducer(initialState, setActiveFeatureIndex(5));

        expect(state.featureIndex).toBe(5);
    });

    it('should handle setPhaseJump', () => {
        const state = reducer(initialState, setPhaseJump(3));

        expect(state.phaseJump).toBe(3);
    });

    it('should handle setRiverFeatures', () => {
        const riverFeatures = [{ name: 'Missouri River' }] as any;

        const state = reducer(initialState, setRiverFeatures(riverFeatures));

        expect(state.riverFeatures).toEqual(riverFeatures);
    });

    it('should handle setFrameSettings', () => {
        const frameSettings = {
            fps: 60,
        } as any;

        const state = reducer(initialState, setFrameSettings(frameSettings));

        expect(state.frameSettings).toEqual(frameSettings);
    });

    it('should handle setRunSettings', () => {
        const runSettings = {
            id: 'run-1',
        } as any;

        const state = reducer(initialState, setRunSettings(runSettings));

        expect(state.runSettings).toEqual(runSettings);
    });

    describe('setDriver', () => {
        it('should update altitudeMultiplier', () => {
            const state = reducer(
                initialState,
                setDriver({
                    altitudeMultiplier: 2,
                })
            );

            expect(state.driver).toEqual({
                altitudeMultiplier: 2,
                playbackSpeed: DEFAULT_DRIVER.playbackSpeed,
            });
        });

        it('should update playbackSpeed', () => {
            const state = reducer(
                initialState,
                setDriver({
                    playbackSpeed: 4,
                })
            );

            expect(state.driver).toEqual({
                altitudeMultiplier: DEFAULT_DRIVER.altitudeMultiplier,
                playbackSpeed: 4,
            });
        });

        it('should merge driver values', () => {
            const state = reducer(
                initialState,
                setDriver({
                    altitudeMultiplier: 2,
                    playbackSpeed: 4,
                })
            );

            expect(state.driver).toEqual({
                altitudeMultiplier: 2,
                playbackSpeed: 4,
            });
        });
    });
});
