import { __ } from '@wordpress/i18n';
import { useState, useRef, useEffect } from '@wordpress/element';
import { useSelect, dispatch, select } from '@wordpress/data';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	BlockControls,
} from '@wordpress/block-editor';

import {
	Panel,
	PanelBody,
	ToggleControl,
	ToolbarGroup,
	ToolbarButton,
	SelectControl,
	Flex,
	FlexItem,
	RangeControl,
	__experimentalSpacer as Spacer,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';

import { createBlocksFromInnerBlocksTemplate } from '@wordpress/blocks';
import { Controls } from './controls';
import { Masks } from './masks';
import { convertS2MS, parseValue, getPrevId, getNextId } from './utils';
import { SLIDE_TEMPLATE, QUERY_SLIDES_TEMPLATE } from './templates';
import {
	HTML_ELEMENT_MESSAGES,
	UNITS_HEIGHT,
	UNITS_HEIGHT_RANGE_CONTROL,
	UNITS_SPEED,
	UNITS_TRANSITION_SPEED_RANGE_CONTROL,
	UNITS_SLIDER_SPEED_RANGE_CONTROL,
	TRANSITION_TYPES
} from './constants';

import './editor.scss';

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const { hasSelected, selectedBlockClientId, blockOrder, innerBlocks } =
		useSelect( ( select ) => ( {
			hasSelected: select( 'core/block-editor' ).hasSelectedInnerBlock( clientId,	true ),
			selectedBlockClientId: select( 'core/block-editor' ).getSelectedBlockClientId(),
			blockOrder: select( 'core/block-editor' ).getBlockOrder( clientId ),
			innerBlocks: select( 'core/block-editor' ).getBlocks( clientId ),
		} ) );

	useEffect( () => {
		//Create the slidesList: A map to find out what the real index of each slide is
		const slidesList = [];
		let dirty = false; // on ungrouping inner Blocks it triggered an endless loop / so just setAttribute if array has changed
		let i = 0;
		innerBlocks.forEach( ( block ) => {
			if ( block.name === 'la/query-slides' ) {
				for ( let j = 0; j < block.attributes.countSlides; j++ ) {
					if ( attributes.slidesList[ slidesList.length ] !== i ) {
						dirty = true;
					}
					slidesList.push( i );
				}
				i++;
			} else if ( block.name === 'la/slide' ) {
				if ( attributes.slidesList[ slidesList.length ] !== i ) {
					dirty = true;
				}
				slidesList.push( i );
				i++;
			}
		} );
		if ( attributes.slidesList.length !== slidesList.length ) {
			dirty = true;
		}
		if ( dirty ) {
			setAttributes( { slidesList } );
		}

		/**
		 * If a Slide is selected or has selected inner Blocks,
		 * get index of inner Block and sort slides to show the selected
		 */
		if ( hasSelected && selectedBlockClientId ) {
			let index = -1;
			index = innerBlocks.findIndex( ( block ) =>
				select( 'core/block-editor' ).isBlockSelected( block.clientId )
			);
			if ( index === -1 ) {
				index = innerBlocks.findIndex( ( block ) =>
					select( 'core/block-editor' ).hasSelectedInnerBlock( block.clientId, true )
				);
			}
			const slideIndex = slidesList.findIndex(
				( number ) => number === index
			);
			newVisibleIdRef.current = slideIndex;
			sortSlides( slideIndex, slidesList.length );
		}
	}, [ selectedBlockClientId, blockOrder, innerBlocks ] );

	/** On start sort visible, next, and prev slide and set transitionStyle */
	useEffect( () => {
		sortSlides(0, attributes.slidesList.length);
	}, [] );

	const sortSlides = ( newVisibleId, count ) => {
		setAttributes( {
			visibleId: newVisibleId,
			nextId: getNextId( newVisibleId, count ),
			prevId: getPrevId( newVisibleId, count ),
		} );
	};

	const [transition, setTransition] = useState(false);
	const directionRef = useRef('');
	const transitionStyleRef = useRef( {} );
	const newVisibleIdRef = useRef( 0 );
	const carouselRef = useRef( null );

	const handleTransition = (newVisibleId, direction = 'left', distance = 1) => {
		
		// Special case if only two slides
		if ( direction === 'right' && attributes.slidesList.length === 2 ) {
			setAttributes( { prevId: newVisibleId, nextId: -1 } );
		}

		if ( distance > 1 ) {
			if ( direction === 'left' ) {
				setAttributes( { nextId: newVisibleId, prevId: -1 } );
			} else {
				setAttributes( { prevId: newVisibleId, nextId: -1 } );
			}
		}
		newVisibleIdRef.current = newVisibleId;

		// NO TRANSITION
		if (Object.keys(transitionStyleRef.current).length === 0) {
			sortSlides( newVisibleIdRef.current, attributes.slidesList.length );
		} else { // TRANSITION
			directionRef.current = direction;
			setTransition( true );
		}	
	};

	const transitionend = (e) => {
		e.stopPropagation();
		e.preventDefault();	
		sortSlides(newVisibleIdRef.current, attributes.slidesList.length);
		directionRef.current = '';
		setTransition( false );
	};

	// Add transitionend EventListener
	useEffect( () => {
		if ( carouselRef.current ) {
			carouselRef.current.addEventListener( 'transitionend', transitionend );
		}
		return () => {
			carouselRef.current?.removeEventListener( 'transitionend', transitionend );
		};
	}, [ carouselRef, attributes.slidesList.length ] );

	// build transition Style
	useEffect(() => {
		if (attributes.transitionType === 'none') {
			transitionStyleRef.current = {};
		} else {
			// find the css property to animate // empty "", left, opacity
			const property = TRANSITION_TYPES.find(
				(obj) => { return obj.value === attributes.transitionType }
			).property;
			transitionStyleRef.current = { transition: [property, attributes.transitionSpeed, 'ease-in-out'].join(" ") };
		}
	}, [attributes.transitionType, attributes.transitionSpeed]);

	// Create the Slide Template
	const addSlide = ( template ) => {
		if ( isSelected ) {
			const slideBlock = createBlocksFromInnerBlocksTemplate( template );
			dispatch( 'core/block-editor' ).insertBlocks( slideBlock, undefined, clientId );
		}
	};

	const blockProps = useBlockProps({
		style: { height: attributes.height },
	} );
	const { children, ...innerBlocksProps } = useInnerBlocksProps( {
		className: [
			'carousel',
			attributes.transitionType,
			directionRef.current
		],
		style: (transition && directionRef.current) ? transitionStyleRef.current : {},
	});

	return (
		<>
			<div {...blockProps}>
				<Masks
					setAttributes={setAttributes}
					topMask={attributes.topMask}
					bottomMask={attributes.bottomMask}
				>
					<div { ...innerBlocksProps } ref={ carouselRef }>
						{ children }
					</div>
				</Masks>
				<Controls
					attributes={ attributes }
					onHandleTransition={handleTransition}
					isSelected={ isSelected }
					hasSelected={ hasSelected }
					newVisibleIdRef={ newVisibleIdRef }
				/>
			</div>

			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon="plus"
						className="add-slide-btn"
						onClick={ () => addSlide( SLIDE_TEMPLATE ) }
					>
						{ __( 'Add Slide', 'easy-slider2' ) }
					</ToolbarButton>
				</ToolbarGroup>
				<ToolbarGroup>
					<ToolbarButton
						icon="plus"
						className="add-query-slides-btn"
						onClick={ () => addSlide( QUERY_SLIDES_TEMPLATE ) }
					>
						{ __( 'Add Query Slides', 'easy-slider2' ) }
					</ToolbarButton>
				</ToolbarGroup>
			</BlockControls>

			<InspectorControls>
				<Panel>
					<PanelBody title={__('Settings', 'easy-slider2')}>
						<Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ attributes.height }
									units={ UNITS_HEIGHT }
									onChange={(height) => height ?
										setAttributes({ height }) : 
										setAttributes({ height: ["0", parseValue(attributes.height).unit].join("") } )}
									onUnitChange={
										(unit, event) => setAttributes({ height: event.data.default + unit })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Height', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(attributes.height) }
										min={ 0 }
										max={ UNITS_HEIGHT_RANGE_CONTROL[ parseValue(attributes.height).unit ].max }
										step={ UNITS_HEIGHT_RANGE_CONTROL[ parseValue(attributes.height).unit ].step }
										withInputField={ false }
										onChange={(value) => { setAttributes({height : [value, parseValue(attributes.height).unit].join("") })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Height', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>

						<Flex>
							<FlexItem isBlock>
								<Spacer marginTop={ 4 }>
									<SelectControl
										label={ __('Transition type', 'easy-slider2') }
										options={ TRANSITION_TYPES }
										value={ attributes.transitionType }
										onChange={(transitionType) => setAttributes({ transitionType })}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</Spacer>
							</FlexItem>
						</Flex>
						{
							!(attributes.transitionType === 'none') &&
							<Flex>
								<FlexItem isBlock>
									<UnitControl
										value={ attributes.transitionSpeed }
										units={ UNITS_SPEED }
										onChange={(transitionSpeed) => {
											const unit = parseValue(attributes.transitionSpeed).unit;
											const min = UNITS_TRANSITION_SPEED_RANGE_CONTROL[unit].min;
											(transitionSpeed && parseValue(transitionSpeed).value >= min)
												? setAttributes({ transitionSpeed })
												: setAttributes({ transitionSpeed: [min, unit].join("") });
										}}
										onUnitChange={
											( unit ) =>	setAttributes( { transitionSpeed: convertS2MS( attributes.transitionSpeed, unit	) } )
										}
										min={ 0 }
										size={ '__unstable-large' }
										label={__('Transition speed', 'easy-slider2')}
									/>
								</FlexItem>
								<FlexItem isBlock>
									<Spacer marginX={ 2 } marginBottom={ -6 }>
										<RangeControl
											value={ parseFloat(attributes.transitionSpeed) }
											min={ UNITS_TRANSITION_SPEED_RANGE_CONTROL[ parseValue(attributes.transitionSpeed).unit ].min }
											max={ UNITS_TRANSITION_SPEED_RANGE_CONTROL[ parseValue(attributes.transitionSpeed).unit ].max }
											step={ UNITS_TRANSITION_SPEED_RANGE_CONTROL[ parseValue(attributes.transitionSpeed).unit ].step }
											withInputField={ false }
											onChange={(value) => { setAttributes({transitionSpeed : [value, parseValue(attributes.transitionSpeed).unit].join("") })  } }
											__nextHasNoMarginBottom
											__next40pxDefaultSize
											label={ __( 'Transition speed', 'easy-slider2' ) }
											hideLabelFromVision
										/>
									</Spacer>
								</FlexItem>
							</Flex>
						}

						<Flex>
							<FlexItem isBlock>
								<Spacer marginTop={ 5 }>
									<ToggleControl
										label={ __( 'Show next/previous buttons', 'easy-slider2' ) }
										checked={ attributes.isShowNextPrevBtns }
										onChange={ ( isShowNextPrevBtns ) =>
											setAttributes( { isShowNextPrevBtns } )
										}
										__nextHasNoMarginBottom
									/>
								</Spacer>
							</FlexItem>
						</Flex>
						<Flex>
							<FlexItem isBlock>
								<Spacer marginTop={3}>
									<ToggleControl
										label={ __( 'Show dots', 'easy-slider2' ) }
										checked={ attributes.isShowDots }
										onChange={ ( isShowDots ) =>
											setAttributes( { isShowDots } )
										}
										__nextHasNoMarginBottom
									/>
								</Spacer>
							</FlexItem>
						</Flex>
					</PanelBody>

					<PanelBody title={ __( 'Autoplay', 'easy-slider2' ) }>

						<Flex>
							<FlexItem isBlock>
								<Spacer marginBottom={5}>
									<ToggleControl
										label={ __( 'Autoplay', 'easy-slider2' ) }
										checked={ attributes.isAutoplay }
										onChange={ ( isAutoplay ) =>
											setAttributes( { isAutoplay } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</Spacer>
							</FlexItem>
						</Flex>

						{ attributes.isAutoplay && (
							<>
								<Flex>
									<FlexItem isBlock>
										<UnitControl
											value={ attributes.sliderSpeed }
											units={ UNITS_SPEED }
											onChange={(sliderSpeed) => sliderSpeed ?
												setAttributes({ sliderSpeed }) : 
												setAttributes({ sliderSpeed: ["0", parseValue(attributes.sliderSpeed).unit].join("") } )}
											onUnitChange={
												( unit ) =>	setAttributes( { sliderSpeed: convertS2MS( attributes.sliderSpeed, unit	) } )
											}
											min={ 0 }
											size={ '__unstable-large' }
											label={__('Slider speed', 'easy-slider2')}
										/>
									</FlexItem>
									<FlexItem isBlock>
										<Spacer marginX={ 2 } marginBottom={ -6 }>
											<RangeControl
												value={ parseFloat(attributes.sliderSpeed) }
												min={ UNITS_SLIDER_SPEED_RANGE_CONTROL[ parseValue(attributes.sliderSpeed).unit ].min }
												max={ UNITS_SLIDER_SPEED_RANGE_CONTROL[ parseValue(attributes.sliderSpeed).unit ].max }
												step={ UNITS_SLIDER_SPEED_RANGE_CONTROL[ parseValue(attributes.sliderSpeed).unit ].step }
												withInputField={ false }
												onChange={(value) => { setAttributes({sliderSpeed : [value, parseValue(attributes.sliderSpeed).unit].join("") })  } }
												__nextHasNoMarginBottom
												__next40pxDefaultSize
												label={ __( 'Slider speed', 'easy-slider2' ) }
												hideLabelFromVision
											/>
										</Spacer>
									</FlexItem>
								</Flex>
								<Flex>
									<FlexItem isBlock>
										<Spacer marginTop={3}>
											<ToggleControl
												label={ __( 'Show pause/play button', 'easy-slider2' ) }
												checked={ attributes.isShowPauseBtn }
												onChange={ ( isShowPauseBtn ) =>
													setAttributes( { isShowPauseBtn } )
												}
												__nextHasNoMarginBottom
												__next40pxDefaultSize
											/>
										</Spacer>
									</FlexItem>
								</Flex>
								<Flex>
									<FlexItem isBlock>
										<Spacer marginTop={3}>
											<ToggleControl
												label={ __( 'Show spinner',	'easy-slider2' ) }
												checked={ attributes.isShowSpinner }
												onChange={ ( isShowSpinner ) =>
													setAttributes( { isShowSpinner } )
												}
												__nextHasNoMarginBottom
												__next40pxDefaultSize
											/>
										</Spacer>
									</FlexItem>
								</Flex>
							</>
						) }
					</PanelBody>
				</Panel>
			</InspectorControls>

			<InspectorControls group="advanced">
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'HTML element', 'easy-slider2' ) }
					options={ [
						{ label: __( 'Default (<div>)', 'easy-slider2' ), value: 'div' },
						{ label: '<main>', value: 'main' },
						{ label: '<section>', value: 'section' },
						{ label: '<aside>', value: 'aside' },
					] }
					value={ attributes.tagName }
					onChange={ ( value ) =>
						setAttributes( { tagName: value } )
					}
					help={ HTML_ELEMENT_MESSAGES[ attributes.tagName ] }
				/>
			</InspectorControls>
		</>
	);
}
