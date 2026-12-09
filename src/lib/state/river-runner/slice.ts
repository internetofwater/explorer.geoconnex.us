'use client';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
    initialState,
    TRunHistory,
    type TInitialState,
} from '@/lib/state/river-runner/types';

export const riverRunner = createSlice({
    name: 'river-runner',
    initialState: initialState,
    reducers: {
        setStatus: (state, action: PayloadAction<TInitialState['status']>) => {
            state.status = action.payload;
        },
        setFlag: (
            state,
            action: PayloadAction<Partial<TInitialState['flags']>>
        ) => {
            state.flags = { ...state.flags, ...action.payload };
        },
        setStart: (
            state,
            action: PayloadAction<Partial<TInitialState['segment']['start']>>
        ) => {
            state.segment.start = action.payload;
        },
        setStop: (
            state,
            action: PayloadAction<Partial<TInitialState['segment']['stop']>>
        ) => {
            state.segment.stop = action.payload;
        },
        setPerspective: (
            state,
            action: PayloadAction<TInitialState['scale']>
        ) => {
            state.scale = action.payload;
        },
        saveRun: (state, action: PayloadAction<TRunHistory>) => {
            state.history.push(action.payload);
        },
        setActiveFeatureIndex: (
            state,
            action: PayloadAction<TInitialState['featureIndex']>
        ) => {
            state.featureIndex = action.payload;
        },
        setPhaseJump: (
            state,
            action: PayloadAction<TInitialState['phaseJump']>
        ) => {
            state.phaseJump = action.payload;
        },
        setRiverFeatures: (
            state,
            action: PayloadAction<TInitialState['riverFeatures']>
        ) => {
            state.riverFeatures = action.payload;
        },
        setFrameSettings: (
            state,
            action: PayloadAction<TInitialState['frameSettings']>
        ) => {
            state.frameSettings = action.payload;
        },
        setRunSettings: (
            state,
            action: PayloadAction<TInitialState['runSettings']>
        ) => {
            state.runSettings = action.payload;
        },
        setReferenceLayers: (
            state,
            action: PayloadAction<TInitialState['referenceLayers']>
        ) => {
            state.referenceLayers = action.payload;
        },
        setReferenceFeature: (
            state,
            action: PayloadAction<TInitialState['referenceFeature']>
        ) => {
            state.referenceFeature = action.payload;
        },
        setReferenceSourceId: (
            state,
            action: PayloadAction<TInitialState['referenceSourceId']>
        ) => {
            state.referenceSourceId = action.payload;
        },
        setDriver: (
            state,
            action: PayloadAction<Partial<TInitialState['driver']>>
        ) => {
            state.driver = {
                ...state.driver,
                ...action.payload,
            };
        },
    },
});

export const {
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
    setReferenceLayers,
    setReferenceFeature,
    setReferenceSourceId,
    setDriver,
} = riverRunner.actions;

export default riverRunner.reducer;
