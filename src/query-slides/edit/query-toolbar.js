/**
 * WordPress dependencies
 */
import {
	ToolbarGroup,
	Dropdown,
	ToolbarButton,
	BaseControl,
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { settings } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { usePatterns } from '../utils';

/**
 * Toolbar component for Query Slides block providing display settings and pattern replacement.
 * 
 * @param {Object}   props                        Component props
 * @param {Object}   props.attributes             Block attributes
 * @param {Object}   props.attributes.query       Query configuration object
 * @param {Function} props.setQuery               Function to update query settings
 * @param {Function} props.openPatternSelectionModal Function to open pattern selection modal
 * @param {string}   props.name                   Block name
 * @param {string}   props.clientId               Block client ID
 */
export default function QueryToolbar( {
	attributes: { query },
	setQuery,
	openPatternSelectionModal,
	name,
	clientId,
} ) {
	// Check if block patterns are available for this block type
	const hasPatterns = !! usePatterns( clientId, name ).length;

	/**
	 * Handles number input changes with validation
	 * @param {number} value - The new value
	 * @param {string} field - The field name to update (perPage or offset)
	 * @param {number} min - Minimum allowed value
	 * @param {number} max - Maximum allowed value
	 */
	const handleNumberChange = ( value, field, min, max ) => {
		// Convert to number and validate range
		const numValue = parseInt( value, 10 );
		if ( isNaN( numValue ) || numValue < min || numValue > max ) {
			return;
		}
		setQuery( { [field]: numValue } );
	};

	return (
		<>
			{/* Display settings - only shown when not inheriting from global query */}
			{ ! query.inherit && (
				<ToolbarGroup>
					<Dropdown
						contentClassName="block-library-query-toolbar__popover"
						renderToggle={ ( { onToggle } ) => (
							<ToolbarButton
								icon={ settings }
								label={ __( 'Display settings', 'easy-slider2' ) }
								onClick={ onToggle }
							/>
						) }
						renderContent={ () => (
							<>
								{/* Number of slides control */}
								<BaseControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								>
									<NumberControl
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										__unstableInputWidth="60px"
										label={ __( 'Number of Slides', 'easy-slider2' ) }
										labelPosition="edge"
										min={ 1 }
										max={ 100 }
										onChange={ ( value ) => 
											handleNumberChange( value, 'perPage', 1, 100 )
										}
										step="1"
										value={ query.perPage }
										isDragEnabled={ false }
									/>
								</BaseControl>

								{/* Offset control - skips first X posts */}
								<BaseControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								>
									<NumberControl
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										__unstableInputWidth="60px"
										label={ __( 'Offset', 'easy-slider2' ) }
										labelPosition="edge"
										min={ 0 }
										max={ 100 }
										onChange={ ( value ) => 
											handleNumberChange( value, 'offset', 0, 100 )
										}
										step="1"
										value={ query.offset }
										isDragEnabled={ false }
									/>
								</BaseControl>
							</>
						) }
					/>
				</ToolbarGroup>
			) }

			{/* Pattern replacement button - only shown when patterns are available */}
			{ hasPatterns && (
				<ToolbarGroup className="wp-block-template-part__block-control-group">
					<ToolbarButton onClick={ openPatternSelectionModal }>
						{ __( 'Replace', 'easy-slider2' ) }
					</ToolbarButton>
				</ToolbarGroup>
			) }
		</>
	);
}
