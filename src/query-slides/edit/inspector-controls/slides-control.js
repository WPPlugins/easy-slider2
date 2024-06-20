import { __ } from '@wordpress/i18n';

import { ToggleControl } from '@wordpress/components';

export default function SlidesControl( {
	attributes: { useFeaturedImgAsBackground, makeSlideLink },
	setAttributes,
} ) {
	return (
		<>
			<ToggleControl
				label={ __( 'Use featured image', 'easy-slider' ) }
				checked={ useFeaturedImgAsBackground }
				onChange={ ( checked ) =>
					setAttributes( { useFeaturedImgAsBackground: checked } )
				}
			/>
			<ToggleControl
				label={ __( 'Make slide a link ', 'easy-slider' ) }
				checked={ makeSlideLink }
				onChange={ ( checked ) =>
					setAttributes( { makeSlideLink: checked } )
				}
			/>
		</>
	);
}
