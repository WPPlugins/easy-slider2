/**
 * WordPress Easy Slider2 Block Editor Component
 * 
 * This component handles the editing interface for the Easy Slider2 block.
 * It provides functionality for:
 * - Managing slides and their order
 * - Handling slide transitions with different animation types
 * - Configuring slider settings (autoplay, navigation, timing)
 * - Managing UI state during transitions without triggering editor dirty state
 * 
 * @package easy-slider2
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useEffect } from '@wordpress/element';
import { useSelect, useDispatch, dispatch, select } from '@wordpress/data';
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

/**
 * Main editor component for the slider block
 * 
 * @param {Object} props               Component props
 * @param {Object} props.attributes    Block attributes
 * @param {Function} props.setAttributes Function to update block attributes
 * @param {string} props.clientId      Block client ID
 * @param {boolean} props.isSelected   Whether the block is selected
 * @return {JSX.Element}               Component to render
 */
export default function Edit({
    attributes,
    setAttributes,
    clientId,
    isSelected,
}) {
    // Get editor selection state and inner blocks for managing slides
    const { hasSelected, selectedBlockClientId, blockOrder, innerBlocks } =
        useSelect((select) => ({
            hasSelected: select('core/block-editor').hasSelectedInnerBlock(clientId, true),
            selectedBlockClientId: select('core/block-editor').getSelectedBlockClientId(),
            blockOrder: select('core/block-editor').getBlockOrder(clientId),
            innerBlocks: select('core/block-editor').getBlocks(clientId),
        }));
    
    // Access special non-persistent attribute changes API to prevent dirty state
    const { __unstableMarkNextChangeAsNotPersistent } = useDispatch('core/block-editor');

    /**
     * Effect to manage slides list and selection state
     * 
     * This handles:
     * 1. Building the slidesList map to track slide indexes
     * 2. Showing the selected slide when a user selects an inner block
     */
    useEffect(() => {
        //Create the slidesList: A map to find out what the real index of each slide is
        const slidesList = [];
        let dirty = false; // on ungrouping inner Blocks it triggered an endless loop / so just setAttribute if array has changed
        let i = 0;
        innerBlocks.forEach((block) => {
            if (block.name === 'la/query-slides') {
                for (let j = 0; j < block.attributes.countSlides; j++) {
                    if (attributes.slidesList[slidesList.length] !== i) {
                        dirty = true;
                    }
                    slidesList.push(i);
                }
                i++;
            } else if (block.name === 'la/slide') {
                if (attributes.slidesList[slidesList.length] !== i) {
                    dirty = true;
                }
                slidesList.push(i);
                i++;
            }
        });
        if (attributes.slidesList.length !== slidesList.length) {
            dirty = true;
        }
        if (dirty) {
            // Use non-persistent change to prevent unnecessary dirty state
            __unstableMarkNextChangeAsNotPersistent();
            setAttributes({ slidesList });
        }

        /**
         * If a Slide is selected or has selected inner Blocks,
         * get index of inner Block and sort slides to show the selected
         */
        if (hasSelected && selectedBlockClientId) {
            let index = -1;
            index = innerBlocks.findIndex((block) =>
                select('core/block-editor').isBlockSelected(block.clientId)
            );
            if (index === -1) {
                index = innerBlocks.findIndex((block) =>
                    select('core/block-editor').hasSelectedInnerBlock(block.clientId, true)
                );
            }
            const slideIndex = slidesList.findIndex(
                (number) => number === index
            );
            newVisibleIdRef.current = slideIndex;
            sortSlides(slideIndex, slidesList.length);
        }
    }, [selectedBlockClientId, blockOrder, innerBlocks]);

    /** Initialize the slider by sorting slides on component mount */
    useEffect(() => {
        sortSlides(0, attributes.slidesList.length);
    }, []);

    /**
     * Updates the visible, next and previous slide IDs
     * 
     * @param {number} newVisibleId - Index of slide to make visible
     * @param {number} count - Total count of slides
     */
    const sortSlides = (newVisibleId, count) => {
        // Mark this change as non-persistent (won't trigger dirty state)
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({
            visibleId: newVisibleId,
            nextId: getNextId(newVisibleId, count),
            prevId: getPrevId(newVisibleId, count),
        });
    };

    // State and refs for managing transitions
    const [transition, setTransition] = useState(false);
    const directionRef = useRef('');
    const transitionStyleRef = useRef({});
    const newVisibleIdRef = useRef(0);
    const carouselRef = useRef(null);

    /**
     * Handles slide transitions with optional animation
     * 
     * @param {number} newVisibleId - Index of slide to transition to
     * @param {string} direction - Direction of transition ('left' or 'right')
     * @param {number} distance - Number of slides to move
     */
    const handleTransition = (newVisibleId, direction = 'left', distance = 1) => {
        
        // Special case if only two slides
        if (direction === 'right' && attributes.slidesList.length === 2) {
            __unstableMarkNextChangeAsNotPersistent();
            setAttributes({ prevId: newVisibleId, nextId: -1 });
        }

        if (distance > 1) {
            __unstableMarkNextChangeAsNotPersistent();
            if (direction === 'left') {
                setAttributes({ nextId: newVisibleId, prevId: -1 });
            } else {
                setAttributes({ prevId: newVisibleId, nextId: -1 });
            }
        }
        newVisibleIdRef.current = newVisibleId;

        // Determine if we need a transition animation
        if (Object.keys(transitionStyleRef.current).length === 0) {
            // NO TRANSITION
            sortSlides(newVisibleIdRef.current, attributes.slidesList.length);
        } else {
            // WITH TRANSITION
            directionRef.current = direction;
            setTransition(true);
        }	
    };

    /**
     * Event handler for the transition end event
     * Updates the slide order after transition completes
     * 
     * @param {Event} e - TransitionEnd event object
     */
    const transitionend = (e) => {
        e.stopPropagation();
        e.preventDefault();	
        sortSlides(newVisibleIdRef.current, attributes.slidesList.length);
        directionRef.current = '';
        setTransition(false);
    };

    /**
     * Effect to add/remove the transitionend event listener
     * Ensures proper cleanup on unmount
	 * Dependency, attributes.slidesList.length -> !important to remove stutter transitioning between first and last slide after slides are added or deleted!
     */
	useEffect(() => {
		if (carouselRef.current) {
			carouselRef.current.addEventListener('transitionend', transitionend);
		}
		return () => {
			carouselRef.current?.removeEventListener('transitionend', transitionend);
		};
	}, [carouselRef, attributes.slidesList.length]);

    /**
     * Effect to build the CSS transition style based on transition type and speed
     */
    useEffect(() => {
        if (attributes.transitionType === 'none') {
            transitionStyleRef.current = {};
        } else {
            // Find the CSS property to animate (empty "", left, opacity)
            const property = TRANSITION_TYPES.find(
                (obj) => { return obj.value === attributes.transitionType }
            ).property;
            transitionStyleRef.current = { transition: [property, attributes.transitionSpeed, 'ease-in-out'].join(" ") };
        }
    }, [attributes.transitionType, attributes.transitionSpeed]);

    /**
     * Adds a new slide or query slides block to the slider
     * 
     * @param {Array} template - Block template configuration
     */
    const addSlide = (template) => {
        if (isSelected) {
            const slideBlock = createBlocksFromInnerBlocksTemplate(template);
            dispatch('core/block-editor').insertBlocks(slideBlock, undefined, clientId);
        }
    };

    // Setup block props and inner blocks props
    const blockProps = useBlockProps({
        style: { height: attributes.height },
    });
    const { children, ...innerBlocksProps } = useInnerBlocksProps({
        className: [
            'carousel',
            attributes.transitionType,
            directionRef.current
        ],
        style: (transition && directionRef.current) ? transitionStyleRef.current : {},
    });

    // Component render with controls, masks, and inspector panels
    return (
        <>
            {/* Main slider container */}
            <div {...blockProps}>
                <Masks
                    setAttributes={setAttributes}
                    topMask={attributes.topMask}
                    bottomMask={attributes.bottomMask}
                >
                    <div {...innerBlocksProps} ref={carouselRef}>
                        {children}
                    </div>
                </Masks>
                <Controls
                    attributes={attributes}
                    onHandleTransition={handleTransition}
                    isSelected={isSelected}
                    hasSelected={hasSelected}
                    newVisibleIdRef={newVisibleIdRef}
                />
            </div>

            {/* Block toolbar controls for adding slides */}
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

            {/* Inspector sidebar controls for slider settings */}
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
