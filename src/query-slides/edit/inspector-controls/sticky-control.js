/**
 * WordPress dependencies
 */
import { SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const stickyOptions = [
	{ label: __( 'Include', 'easy-slider2' ), value: '' },
	{ label: __( 'Exclude', 'easy-slider2' ), value: 'exclude' },
	{ label: __( 'Only', 'easy-slider2' ), value: 'only' },
];

export default function StickyControl( { value, onChange } ) {
	return (
		<SelectControl
			__nextHasNoMarginBottom
			__next40pxDefaultSize
			label={ __( 'Sticky posts', 'easy-slider2' ) }
			options={ stickyOptions }
			value={ value }
			onChange={ onChange }
			help={ __(
				'Blog posts can be “stickied”, a feature that places them at the top of the front page of posts, keeping it there until new sticky posts are published.',
				'easy-slider2'
			) }
		/>
	);
}
