/**
 * Copyright 2025 Lincoln Institute of Land Policy
 * SPDX-License-Identifier: Apache-2.0
 */

import { Map, MapMouseEvent, Popup as PopupType } from 'mapbox-gl';
import { Root } from 'react-dom/client';
import { MainstemData } from '@/app/types';
import InitializationPopup from '@/app/features/RiverRunner/Popups/InitializationPopup';
import { LOCATION_IDENTIFIER } from '@/app/features/MainMap/consts';

export const showPopup = (
    map: Map,
    e: MapMouseEvent,
    root: Root,
    container: HTMLDivElement,
    persistentPopup: PopupType,
    checkIdentifier = false,
    featureProperties?: MainstemData
) => {
    const identifier = JSON.stringify({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    const currentIdentifier = container.getAttribute(LOCATION_IDENTIFIER);
    // Dont recreate the same popup for the same feature
    if (!checkIdentifier || identifier !== currentIdentifier) {
        container.setAttribute(LOCATION_IDENTIFIER, identifier);
        container.setAttribute('data-custom-popup', 'true');

        const close = () => {
            persistentPopup.remove();
        };

        root.render(
            <InitializationPopup
                e={e}
                close={close}
                name={featureProperties?.name_at_outlet}
            />
        );

        persistentPopup
            .setLngLat(e.lngLat)
            .setDOMContent(container)
            .setMaxWidth('fit-content')
            .addTo(map);
    }
};
