import { useSelect } from '@wordpress/data';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

export default function Edit( { context, clientId, isSelected } ) {
	const { visibleId, nextId, prevId, slidesList } = context;

	const { index, hasSelected } = useSelect( ( select ) => ( {
		index: select( 'core/block-editor' ).getBlockIndex( clientId ),
		hasSelected: select( 'core/block-editor' ).hasSelectedInnerBlock(
			clientId,
			true
		),
	} ) );

	const slideIndex = slidesList.findIndex( ( number ) => number === index );

	const classNames = [];
	if ( visibleId === slideIndex || hasSelected || isSelected ) {
		classNames.push( 'visible' );
	} else {
		nextId === slideIndex ? classNames.push( 'next' ) : '';
		prevId === slideIndex ? classNames.push( 'prev' ) : '';
	}

	const blockProps = useBlockProps( { className: classNames } );
	const { children, ...innerBlocksProps } = useInnerBlocksProps( blockProps );

	return <div { ...innerBlocksProps }>{ children }</div>;
}
