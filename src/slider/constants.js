import { __ } from '@wordpress/i18n';

export const HTML_ELEMENT_MESSAGES = {
	main: __(
		'The <main> element should be used for the primary content of your document only.',
		'easy-slider2'
	),
	section: __(
		"The <section> element should represent a standalone portion of the document that can't be better represented by another element.",
		'easy-slider2'
	),
	aside: __(
		"The <aside> element should represent a portion of a document whose content is only indirectly related to the document's main content.",
		'easy-slider2'
	),
};

export const UNITS_HEIGHT = [
	{ value: 'px', label: 'px', default: 500 },
	{ value: 'em', label: 'em', default: 50 },
	{ value: 'rem', label: 'rem', default: 50 },
	{ value: 'vh', label: 'vh', default: 50 },
	{ value: 'vw', label: 'vw', default: 56.25 },
];

export const UNITS_HEIGHT_RANGE_CONTROL = {
	px: { max: 1280, step: 1 },
	em: { max: 100, step: 0.25 },
	rem: { max: 100, step: 0.25 },
	vh: { max: 100, step: 0.25 },
	vw: { max: 100, step: 0.25 },
};

export const UNITS_SPEED = [
	{ value: 's', label: 's', default: 1 },
	{ value: 'ms', label: 'ms', default: 1000 },
];

export const UNITS_TRANSITION_SPEED_RANGE_CONTROL = {
	s: { min: 0.1, max: 1, step: 0.05 },
	ms: { min: 100, max: 1000, step: 50 },
};

export const UNITS_SLIDER_SPEED_RANGE_CONTROL = {
	s: { min: 1, max: 10, step: 0.1 },
	ms: { min: 1000, max: 10000, step: 100 },
};

export const TRANSITION_TYPES = [
	{ label: __( 'None', 'easy-slider2' ), value: 'none', property: '' },
	{ label: __( 'Slide', 'easy-slider2' ), value: 'slide', property: 'left' },
	{ label: __( 'Fade', 'easy-slider2' ), value: 'fade', property: 'opacity' },
];

export const MASKS_DROPDOWNMENU_PROPS = [
	{ label: __('Waves', 'easy-slider2'), value: 'waves' },
	{ label: __('Wave', 'easy-slider2'), value: 'wave' },
	{ label: __('Fan', 'easy-slider2'), value: 'fan' },
	{ label: __('Triangle', 'easy-slider2'), value: 'triangle' },
	{ label: __('Paint', 'easy-slider2'), value: 'paint' },
];

export const UNITS_MASKS_HEIGHT = [
	{ value: 'px', label: 'px', default: 50 },
	{ value: '%', label: '%', default: 20 },
	{ value: 'em', label: 'em', default: 5 },
	{ value: 'rem', label: 'rem', default: 5 },
	{ value: 'vh', label: 'vh', default: 10 },
	{ value: 'vw', label: 'vw', default: 10 },
];

export const UNITS_MASKS_HEIGHT_RANGE_CONTROL = {
	px: { max: 100, step: 1 },
	'%': { max: 40, step: 1 },
	em: { max: 10, step: 0.25 },
	rem: { max: 10, step: 0.25 },
	vh: { max: 20, step: 0.25 },
	vw: { max: 20, step: 0.25 },
};

export const UNITS_MASKS_WIDTH = [
	{ value: 'px', label: 'px', default: 1000 },
	{ value: '%', label: '%', default: 100 },
	{ value: 'em', label: 'em', default: 50 },
	{ value: 'rem', label: 'rem', default: 50 },
	{ value: 'vh', label: 'vh', default: 50 },
	{ value: 'vw', label: 'vw', default: 56.25 },
];

export const UNITS_MASKS_WIDTH_RANGE_CONTROL = {
	px: { max: 2000, step: 5 },
	'%': { max: 200, step: 0.5 },
	em: { max: 100, step: 0.5 },
	rem: { max: 100, step: 0.5 },
	vh: { max: 200, step: 0.25 },
	vw: { max: 200, step: 0.5 },
};

export const UNITS_MASKS_POSITION = [
	{ value: '%', label: '%', default: 50 },
];

export const UNITS_MASKS_POSITION_RANGE_CONTROL = {
	'%': { max: 100, step: 1 },
};
