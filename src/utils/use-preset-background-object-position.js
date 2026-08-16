import { useEffect, useRef, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

/**
 * Preset background-position from attachment meta once,
 * when a background image is selected and no position exists yet.
 */
export const usePresetBackgroundObjectPosition = (
    attributes,
    setAttributes
) => {
    const backgroundId =
        attributes?.style?.background?.backgroundImage?.id;

    const hasAppliedRef = useRef( false );
    const [ objectPosition, setObjectPosition ] = useState( null );

    // Fetch fresh meta when background image changes
    useEffect( () => {
        if ( ! backgroundId ) {
            setObjectPosition( null );
            hasAppliedRef.current = false;
            return;
        }

        apiFetch( {
            path: `/wp/v2/media/${ backgroundId }?_fields=meta.eaar_object_position`,
        } ).then( ( data ) => {
            setObjectPosition( data?.meta?.eaar_object_position || null );
        } );
    }, [ backgroundId ] );

    // Apply once
    useEffect( () => {
        if (
            ! backgroundId ||
            ! objectPosition ||
            hasAppliedRef.current
        ) {
            return;
        }

        const bg = attributes?.style?.background;

        // Respect user/core UI
        if ( bg?.backgroundPosition ) {
            hasAppliedRef.current = true;
            return;
        }

        setAttributes( {
            style: {
                ...attributes.style,
                background: {
                    ...bg,
                    backgroundPosition: objectPosition,
                },
            },
        } );

        hasAppliedRef.current = true;
    }, [ backgroundId, objectPosition ] );
};
