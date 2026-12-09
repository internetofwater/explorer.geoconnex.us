import { LayerId } from '@/app/features/MainMap/consts';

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
    LayerId.Gages, // Reference Gages
    LayerId.Dams, // Reference Dams

    LayerId.HUC2, // Two-digit Hydrologic Regions (HU02)
    LayerId.HUC4, // Four-digit Hydrologic Subregion (HU04)
    LayerId.HUC6, // Six-digit Hydrologic Basins (HU06)
    LayerId.HUC8, // Eight-digit Hydrologic Subbasins (HU08)
    LayerId.HUC10, // Ten-digit Watersheds (HU10)
    LayerId.HUC12, // Twelve-digit Subwatershed (HU12)

    LayerId.USGSNationalAquifers, // USGS National Aquifers
    LayerId.USGSPrincipalAquifers, // USGS Principal Aquifers
    LayerId.USGSSecondaryHydrogeologicRegions, // USGS Secondary Hydrogeologic Regions

    LayerId.PublicWaterSystems, // Public Water Systems
    LayerId.States, // States
    LayerId.Counties, // Counties

    LayerId.AIANNH, // American Indian/Alaska Native Areas/Hawaiian Home Lands (AIANNH)
    LayerId.CoreBasedStatisticalAreas, // Core-based statistical areas
    LayerId.UrbanAreas, // Urban Areas
    LayerId.Places, // Places
    LayerId.Level3Ecoregions, // Level III Ecoregions
];
