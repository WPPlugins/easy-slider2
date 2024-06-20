import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { PausePlayBtn, Spinner, NextPrevBtns } from './buttons';
import { getStylesForMasks } from './masks';

export default function save( {
	attributes,
	attributes: { tagName: Tag = 'div' },
} ) {
	const blockProps = useBlockProps.save({
		style: { height: attributes.height },
		'data-is-autoplay': attributes.isAutoplay ? 1 : 0,
		'data-is-show-dots': attributes.isShowDots ? 1 : 0,
		'data-slider-speed': attributes.sliderSpeed,
		'data-transition-speed': attributes.transitionSpeed
	});

	const styles = getStylesForMasks(attributes.topMask, attributes.bottomMask);
	const render = (attributes.topMask || attributes.bottomMask)
		? <div className="mask" style={styles}>
			<div className={["carousel", attributes.transitionType].join(" ")}>
				<InnerBlocks.Content />
			</div>
		</div>
		: <div className={["carousel", attributes.transitionType].join(" ")}>
			<InnerBlocks.Content />
		</div>;

	return (
		<Tag {...blockProps}>
			{render}
			{attributes.slidesList.length > 1 && attributes.isAutoplay && attributes.isShowPauseBtn && <PausePlayBtn />}
			{attributes.slidesList.length > 1 && attributes.isAutoplay && attributes.isShowSpinner && <Spinner />}
			{attributes.slidesList.length > 1 && attributes.isShowNextPrevBtns && <NextPrevBtns />}
		</Tag>
	);
}
