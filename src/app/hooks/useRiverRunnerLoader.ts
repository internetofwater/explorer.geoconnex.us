import { riverRunnerService } from '@/services/init/init';
import { Map, Popup } from 'mapbox-gl';
import { useEffect } from 'react';
import { Root } from 'react-dom/client';

export const useRiverRunnerLoader = (
    map: Map | null,
    persistentPopup: Popup | null,
    root: Root | null,
    container: HTMLDivElement | null,
    accessToken: string
) => {
    useEffect(() => {
        if (!map) {
            return;
        }

        // River Runner has no initial data needs
        riverRunnerService.load(map, accessToken);
    }, [map]);

    useEffect(() => {
        if (!persistentPopup) {
            return;
        }

        riverRunnerService.setPopup(persistentPopup);
    }, [persistentPopup]);

    useEffect(() => {
        if (!root) {
            return;
        }

        riverRunnerService.setRoot(root);
    }, [root]);

    useEffect(() => {
        if (!container) {
            return;
        }

        riverRunnerService.setContainer(container);
    }, [container]);
};
