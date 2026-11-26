import { __ } from '@wordpress/i18n';

import { InspectorControls } from '@wordpress/block-editor';

import { useState, useEffect } from '@wordpress/element';
import {
    MASKS_DROPDOWNMENU_PROPS,
    UNITS_MASKS_HEIGHT,
    UNITS_MASKS_HEIGHT_RANGE_CONTROL,
    UNITS_MASKS_WIDTH,
    UNITS_MASKS_WIDTH_RANGE_CONTROL,
    UNITS_MASKS_POSITION,
    UNITS_MASKS_POSITION_RANGE_CONTROL
} from './constants';

import {
    Flex,
    FlexItem,
    SelectControl,
    RangeControl,
	__experimentalSpacer as Spacer,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
	__experimentalUnitControl as UnitControl,
	__experimentalText as Text
} from '@wordpress/components';

import { parseValue } from './utils';

import wavesTop from '../../public/img/waves-top.svg';
import wavesBottom from '../../public/img/waves-bottom.svg';
import waveTop from '../../public/img/wave-top.svg';
import waveBottom from '../../public/img/wave-bottom.svg';
import fanTop from '../../public/img/fan-top.svg';
import fanBottom from '../../public/img/fan-bottom.svg';
import triangleTop from '../../public/img/triangle-top.svg';
import triangleBottom from '../../public/img/triangle-bottom.svg';
import paintTop from '../../public/img/paint-top.svg';
import paintBottom from '../../public/img/paint-bottom.svg';


export function getStylesForMasks(topMask, bottomMask) {

    if (!(topMask || bottomMask)) {
        return {};
    }

    const baseMask = {
        maskImage: `linear-gradient(#000 0 0)`,
        maskPosition: '50% 50%',
        maskSize: '100% 100%'
    }

    const masks = [];
    
    if (topMask) {
        masks.push(getStyleForMask(topMask, 'top'));
    }
    if (bottomMask) {
        masks.push(getStyleForMask(bottomMask, 'bottom'));
	}
	masks.push(baseMask);

    const maskImage = [];
    const maskPosition = [];
    const maskSize = [];
    masks.forEach((mask) => {
        maskImage.push(mask.maskImage);
        maskPosition.push(mask.maskPosition);
        maskSize.push(mask.maskSize);
    });

    return {
        maskImage: maskImage.join(", "),
        maskPosition: maskPosition.join(", "),
		maskSize: maskSize.join(", ")
    }
}

function getStyleForMask(mask, pos) {
    const verticalAlign = (pos === 'top') ? '0%' : '100%'; // evtl TODO: eg 100% -> calc(100% + 2px)
    
    return {
        maskImage: `url("${getMaskSVG(mask.type, pos)}")`,
        maskPosition: [mask.position, verticalAlign].join(" "),
        maskSize: [mask.width, mask.height].join(" "),
    }
}

function getMaskSVG(type, pos) {

	switch (type) {
		case 'waves':
			return (pos === 'top') ? wavesTop : wavesBottom;
		case 'wave':
			return (pos === 'top') ? waveTop : waveBottom;
		case 'fan':
			return (pos === 'top') ? fanTop : fanBottom;
		case 'triangle':
			return (pos === 'top') ? triangleTop : triangleBottom;
		case 'paint':
			return (pos === 'top') ? paintTop : paintBottom;
		default:
			break;
	}
}


export function Masks({children, setAttributes, topMask, bottomMask}) {

    const resetAll = () => {
        setAttributes({topMask: undefined, bottomMask: undefined});
    }

    const getDefault = (pos) => {
        const def = {
            type: MASKS_DROPDOWNMENU_PROPS[0].value,
            height: UNITS_MASKS_HEIGHT[0].default + UNITS_MASKS_HEIGHT[0].value,
            width: UNITS_MASKS_WIDTH[1].default+UNITS_MASKS_WIDTH[1].value,
            position: UNITS_MASKS_POSITION[0].default+UNITS_MASKS_POSITION[0].value
        };
        if (pos === 'top') {
            setAttributes({ topMask: def });
        } else {
            setAttributes({ bottomMask: def });
        }
    }

    const [styles, setStyles] = useState({});
  
    useEffect(() => { 
        setStyles(getStylesForMasks(topMask, bottomMask));
	}, [topMask, bottomMask]);

    return (
        <>  
			<div className="mask" style={styles}>
				{children}
            </div>
            <InspectorControls group="styles">

                <ToolsPanel
                    label={ __('Masks', 'easy-slider2') }
                    resetAll={ resetAll }
                >
                    <ToolsPanelItem
                        label={ __( 'Top', 'easy-slider2' ) }
                        hasValue={ () => !!topMask }
                        onDeselect={() => setAttributes({topMask: undefined}) }
                        onSelect={ () => getDefault('top') }
                    >
                        <SelectControl
                            __nextHasNoMarginBottom
                            __next40pxDefaultSize
                            label={__('Top', 'easy-slider2')}
                            options={MASKS_DROPDOWNMENU_PROPS}
                            value={topMask?.type}
                            onChange={(type) => setAttributes({ topMask: { ...topMask, type } })}
                        />
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ topMask?.height }
									units={ UNITS_MASKS_HEIGHT }
									onChange={(height) => height ?
										setAttributes({ topMask: { ...topMask, height } }) :
										setAttributes({ topMask: { ...topMask, height: ["0", parseValue(topMask.height).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ topMask: { ...topMask, height : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Height', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(topMask?.height) }
										min={ 0 }
										max={ (topMask) ? UNITS_MASKS_HEIGHT_RANGE_CONTROL[ parseValue(topMask.height).unit ].max : 100 }
										step={ (topMask) ? UNITS_MASKS_HEIGHT_RANGE_CONTROL[ parseValue(topMask.height).unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ topMask : {...topMask, height: [value, parseValue(topMask.height).unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Height', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ topMask?.width }
									units={ UNITS_MASKS_WIDTH }
									onChange={(width) => width ?
										setAttributes({ topMask: { ...topMask, width } }) :
										setAttributes({ topMask: { ...topMask, width: ["0", parseValue(topMask.width).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ topMask: { ...topMask, width : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Width', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(topMask?.width) }
										min={ 0 }
										max={ (topMask) ? UNITS_MASKS_WIDTH_RANGE_CONTROL[ parseValue(topMask?.width)?.unit ].max : 100 }
										step={ (topMask) ? UNITS_MASKS_WIDTH_RANGE_CONTROL[ parseValue(topMask?.width)?.unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ topMask : {...topMask, width: [value, parseValue(topMask?.width)?.unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Width', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ topMask?.position }
									units={ UNITS_MASKS_POSITION }
									onChange={(position) => position ?
										setAttributes({ topMask: { ...topMask, position } }) :
										setAttributes({ topMask: { ...topMask, position: ["0", parseValue(topMask.position).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ topMask: { ...topMask, position : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Position', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(topMask?.position) }
										min={ 0 }
										max={ (topMask) ? UNITS_MASKS_POSITION_RANGE_CONTROL[ parseValue(topMask?.position)?.unit ].max : 100 }
										step={ (topMask) ? UNITS_MASKS_POSITION_RANGE_CONTROL[ parseValue(topMask?.position)?.unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ topMask : {...topMask, position: [value, parseValue(topMask?.position)?.unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Position', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
						<Flex>
							<FlexItem>
								<Text color={"#757575"}>
									{ __('Position can only have an effect if the width of the mask is not set to 100%!', 'easy-slider2') }
								</Text>
							</FlexItem>
						</Flex>
                    </ToolsPanelItem>

                    <ToolsPanelItem
                        label={ __( 'Bottom', 'easy-slider2' ) }
                        hasValue={ () => !!bottomMask }
                        onDeselect={ () => setAttributes({bottomMask: undefined}) }
                        onSelect={ () => getDefault('bottom') }
                    >
                        <SelectControl
                            __nextHasNoMarginBottom
                            __next40pxDefaultSize
                            label={__('Bottom', 'easy-slider2')}
                            options={MASKS_DROPDOWNMENU_PROPS}
                            value={bottomMask?.type}
                            onChange={(type) => setAttributes({ bottomMask: { ...bottomMask, type } })}
                        />
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ bottomMask?.height }
									units={ UNITS_MASKS_HEIGHT }
									onChange={(height) => height ?
										setAttributes({ bottomMask: { ...bottomMask, height } }) :
										setAttributes({ bottomMask: { ...bottomMask, height: ["0", parseValue(bottomMask.height).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ bottomMask: { ...bottomMask, height : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Height', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(bottomMask?.height) }
										min={ 0 }
										max={ (bottomMask) ? UNITS_MASKS_HEIGHT_RANGE_CONTROL[ parseValue(bottomMask.height).unit ].max : 100 }
										step={ (bottomMask) ? UNITS_MASKS_HEIGHT_RANGE_CONTROL[ parseValue(bottomMask.height).unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ bottomMask : {...bottomMask, height: [value, parseValue(bottomMask.height).unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Height', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ bottomMask?.width }
									units={ UNITS_MASKS_WIDTH }
									onChange={(width) => width ?
										setAttributes({ bottomMask: { ...bottomMask, width } }) :
										setAttributes({ bottomMask: { ...bottomMask, width: ["0", parseValue(bottomMask.width).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ bottomMask: { ...bottomMask, width : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Width', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(bottomMask?.width) }
										min={ 0 }
										max={ (bottomMask) ? UNITS_MASKS_WIDTH_RANGE_CONTROL[ parseValue(bottomMask?.width)?.unit ].max : 100 }
										step={ (bottomMask) ? UNITS_MASKS_WIDTH_RANGE_CONTROL[ parseValue(bottomMask?.width)?.unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ bottomMask : {...bottomMask, width: [value, parseValue(bottomMask?.width)?.unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Width', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
                        <Spacer marginTop={ 4 }/>
                        <Flex>
							<FlexItem isBlock>
								<UnitControl
									value={ bottomMask?.position }
									units={ UNITS_MASKS_POSITION }
									onChange={(position) => position ?
										setAttributes({ bottomMask: { ...bottomMask, position } }) :
										setAttributes({ bottomMask: { ...bottomMask, position: ["0", parseValue(bottomMask.position).unit].join("") } })}
									onUnitChange={
                                        (unit, event) => setAttributes({ bottomMask: { ...bottomMask, position : event.data.default + unit } })
									}
									min={ 0 }
									size={ '__unstable-large' }
									label={__('Position', 'easy-slider2')}
								/>
							</FlexItem>
							<FlexItem isBlock>
								<Spacer marginX={ 2 } marginBottom={ -6 }>
									<RangeControl
										value={ parseFloat(bottomMask?.position) }
										min={ 0 }
										max={ (bottomMask) ? UNITS_MASKS_POSITION_RANGE_CONTROL[ parseValue(bottomMask?.position)?.unit ].max : 100 }
										step={ (bottomMask) ? UNITS_MASKS_POSITION_RANGE_CONTROL[ parseValue(bottomMask?.position)?.unit ].step : 1 }
										withInputField={ false }
										onChange={(value) => { setAttributes({ bottomMask : {...bottomMask, position: [value, parseValue(bottomMask?.position)?.unit].join("") } })  } }
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __( 'Position', 'easy-slider2' ) }
										hideLabelFromVision
									/>
								</Spacer>
							</FlexItem>
						</Flex>
						<Flex>
							<FlexItem>
								<Text color={"#757575"}>
									{ __('Position can only have an effect if the width of the mask is not set to 100%!', 'easy-slider2') }
								</Text>
							</FlexItem>
						</Flex>
                    </ToolsPanelItem>



                </ToolsPanel>
            </InspectorControls>
        </>
    )
}