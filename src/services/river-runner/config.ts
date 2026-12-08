import { SubLayerId } from '@/app/features/MainMap/consts';

export const CONFIG = {
    simple: {
        featureTypes: ['flowlines'],
    },
    advanced: {
        featureTypes: ['flowlines', 'nwissite', 'ca_gages', 'wqp', 'wade'],
    },
} as const;

export type TRiverRunnerConfig = typeof CONFIG;

export const REFERENCE_LAYERS = [
    [
        SubLayerId.HUC2Fill,
        SubLayerId.HUC2Outline,
        SubLayerId.HUC4Fill,
        SubLayerId.HUC4Outline,
        SubLayerId.HUC6Fill,
        SubLayerId.HUC6Outline,
        SubLayerId.HUC8Fill,
        SubLayerId.HUC8Outline,
        SubLayerId.HUC10Fill,
        SubLayerId.HUC10Outline,
        SubLayerId.HUC12Fill,
        SubLayerId.HUC12Outline,
        SubLayerId.PublicWaterSystemsFill,
        SubLayerId.PublicWaterSystemsOutline,
        SubLayerId.StateFill,
        SubLayerId.StateOutline,
        SubLayerId.CountiesFill,
        SubLayerId.CountiesOutline,
        SubLayerId.AIANNHFill,
        SubLayerId.AIANNHOutline,
        SubLayerId.CoreBasedStatisticalAreasFill,
        SubLayerId.CoreBasedStatisticalAreasOutline,
        SubLayerId.UrbanAreasFill,
        SubLayerId.UrbanAreasOutline,
        SubLayerId.PlacesFill,
        SubLayerId.PlacesOutline,
        SubLayerId.Level3EcoregionsFill,
        SubLayerId.Level3EcoregionsOutline,
    ],
];
