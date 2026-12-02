import { riverRunnerService } from '@/services/init/init';
import { Map } from 'mapbox-gl';
import { useEffect } from 'react';

export const useRiverRunnerLoader = (map: Map | null, accessToken: string) => {
    useEffect(() => {
        if (!map) {
            return;
        }

        // River Runner has no initial data needs
        riverRunnerService.load(map, accessToken);
    }, [map]);
};
