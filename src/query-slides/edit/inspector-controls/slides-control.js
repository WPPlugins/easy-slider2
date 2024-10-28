import { __ } from '@wordpress/i18n';

import { ToggleControl } from '@wordpress/components';

export default function SlidesControl( {
	attributes: { useFeaturedImgAsBackground, makeSlideLink },
	setAttributes,
} ) {
	return (
		<>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Use featured image', 'easy-slider2' ) }
				checked={ useFeaturedImgAsBackground }
				onChange={ ( checked ) =>
					setAttributes( { useFeaturedImgAsBackground: checked } )
				}
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Make slide a link ', 'easy-slider2' ) }
				checked={ makeSlideLink }
				onChange={ ( checked ) =>
					setAttributes( { makeSlideLink: checked } )
				}
			/>
		</>
	);
}
