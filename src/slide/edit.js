import { useSelect } from '@wordpress/data';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { usePresetBackgroundObjectPosition } from '../utils';

export default function Edit( { attributes, setAttributes, context, clientId, isSelected } ) {
    // Context from Query Loop
    const { visibleId, nextId, prevId, slidesList } = context;

    // Support Easy Architect: read background image ID and its object-position meta
    usePresetBackgroundObjectPosition( attributes, setAttributes );

    // Block editor state: current block index and selection status
    const { index, hasSelected } = useSelect( ( select ) => ( {
        index: select( 'core/block-editor' ).getBlockIndex( clientId ),
        hasSelected: select( 'core/block-editor' ).hasSelectedInnerBlock( clientId, true ),
    } ), [ clientId ] );

    const slideIndex = slidesList.findIndex( ( number ) => number === index );

    // Derive slider classes for animation/visibility
    const classNames = [];
    if ( visibleId === slideIndex || hasSelected || isSelected ) {
        classNames.push( 'visible' );
    } else {
        if ( nextId === slideIndex ) classNames.push( 'next' );
        if ( prevId === slideIndex ) classNames.push( 'prev' );
    }

    const blockProps = useBlockProps( { className: classNames.join( ' ' ) } );
    const { children, ...innerBlocksProps } = useInnerBlocksProps( blockProps );

    return <div { ...innerBlocksProps }>{ children }</div>;
}
