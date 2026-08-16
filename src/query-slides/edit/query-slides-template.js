/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useMemo, useEffect, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import apiFetch from '@wordpress/api-fetch';
import {
	BlockContextProvider,
	__experimentalUseBlockPreview as useBlockPreview,
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { Spinner } from '@wordpress/components';
import noImg from '../../../public/img/no-image-found.webp';

function SlideTemplateInnerBlocks( props ) {
	const {
		blocks,
		index,
		postIndex,
		isSelected,
		hasSelected,
		context,
		backgroundImage,
		backgroundId,
		useFeaturedImgAsBackground,
	} = props;
	const { visibleId, nextId, prevId, slidesList } = context;
	const [ objectPosition, setObjectPosition ] = useState( null );

	const slideIndex =
		slidesList?.findIndex( ( number ) => number === index ) + postIndex;
	const classNames = ['wp-block-la-slide'];

	if (
		visibleId === slideIndex ||
		( isSelected && postIndex === 0 ) ||
		( hasSelected && postIndex === 0 )
	) {
		classNames.push( 'visible' );
	} else {
		if ( nextId === slideIndex ) {
			classNames.push( 'next' );
		}
		if ( prevId === slideIndex ) {
			classNames.push( 'prev' );
		}
	}

	// Support Easy Architect: read background image ID and its object-position meta
	useEffect( () => {
        if ( ! backgroundId ) {
            setObjectPosition( null );
            return;
        }
        apiFetch( {
            path: `/wp/v2/media/${ backgroundId }?_fields=meta.eaar_object_position`,
        } ).then( ( data ) => {
            setObjectPosition( data?.meta?.eaar_object_position || null );
        } );
    }, [ backgroundId ] );

	const blockProps = useBlockProps( {
		className: classNames,
		style: useFeaturedImgAsBackground
			? { backgroundImage: "url('" + backgroundImage + "')", backgroundPosition: objectPosition }
			: {},
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps );
	const blockPreview = useBlockPreview({ blocks, props: innerBlocksProps });

	if ( postIndex === 0 ) {
		return <div
			{...innerBlocksProps}
		/>;
	}
	return (
		<div
			{ ...blockPreview }
			tabIndex={ 0 }
			// eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
			role="button"
		/>
	);
}

export default function SlideTemplateEdit( {
	attributes,
	setAttributes,
	context,
	clientId,
	isSelected,
} ) {
	const {
		perPage,
		offset = 0,
		postType,
		order,
		orderBy,
		author,
		search,
		exclude,
		sticky,
		inherit,
		taxQuery,
		parents,
	} = attributes.query;
	const { templateSlug } = context;

	const { index, hasSelected } = useSelect(
		( select ) => ( {
			index: select( 'core/block-editor' ).getBlockIndex( clientId ),
			hasSelected: select( 'core/block-editor' ).hasSelectedInnerBlock(
				clientId,
				true
			),
		} ),
		[]
	);

	const { posts, blocks } = useSelect(
		( select ) => {
			const { getEntityRecords, getTaxonomies } = select( coreStore );
			const { getBlocks } = select( blockEditorStore );
			const templateCategory =
				inherit &&
				templateSlug?.startsWith( 'category-' ) &&
				getEntityRecords( 'taxonomy', 'category', {
					context: 'view',
					per_page: 1,
					_fields: [ 'id' ],
					slug: templateSlug.replace( 'category-', '' ),
				} );
			const query = {
				offset: offset || 0,
				order,
				orderby: orderBy,
			};
			// There is no need to build the taxQuery if we inherit.
			if ( taxQuery && ! inherit ) {
				const taxonomies = getTaxonomies( {
					type: postType,
					per_page: -1,
					context: 'view',
				} );
				// We have to build the tax query for the REST API and use as
				// keys the taxonomies `rest_base` with the `term ids` as values.
				const builtTaxQuery = Object.entries( taxQuery ).reduce(
					( accumulator, [ taxonomySlug, terms ] ) => {
						const taxonomy = taxonomies?.find(
							( { slug } ) => slug === taxonomySlug
						);
						if ( taxonomy?.rest_base ) {
							accumulator[ taxonomy?.rest_base ] = terms;
						}
						return accumulator;
					},
					{}
				);
				if ( !! Object.keys( builtTaxQuery ).length ) {
					Object.assign( query, builtTaxQuery );
				}
			}
			if ( perPage ) {
				query.per_page = perPage;
			}
			if ( author ) {
				query.author = author;
			}
			if ( search ) {
				query.search = search;
			}
			if ( exclude?.length ) {
				query.exclude = exclude;
			}
			if ( parents?.length ) {
				query.parent = parents;
			}
			// If sticky is not set, it will return all posts in the results.
			// If sticky is set to `only`, it will limit the results to sticky posts only.
			// If it is anything else, it will exclude sticky posts from results. For the record the value stored is `exclude`.
			if ( sticky ) {
				query.sticky = sticky === 'only';
			}
			// If `inherit` is truthy, adjust conditionally the query to create a better preview.
			if ( inherit ) {
				// Change the post-type if needed.
				if ( templateSlug?.startsWith( 'archive-' ) ) {
					query.postType = templateSlug.replace( 'archive-', '' );
					postType = query.postType;
				} else if ( templateCategory ) {
					query.categories = templateCategory[ 0 ]?.id;
				}
			}
			// When we preview Query Loop blocks we should prefer the current
			// block's postType, which is passed through block context.
			const usedPostType = postType;
			return {
				posts: getEntityRecords( 'postType', usedPostType, {
					...query,
					_embed: true,
				} ),
				blocks: getBlocks( clientId ),
			};
		},
		[
			clientId,
			perPage,
			offset,
			order,
			orderBy,
			author,
			search,
			postType,
			exclude,
			sticky,
			inherit,
			taxQuery,
			parents,
		]
	);

	const blockContexts = useMemo(
		() =>
			posts?.map( ( post, postIndex ) => ( {
				postType: post.type,
				postId: post.id,
				permalink: post.link,
				featuredImage: post._embedded[ 'wp:featuredmedia' ]
					? post._embedded[ 'wp:featuredmedia' ][ 0 ].source_url
					: noImg,
				featuredId: post.featured_media,
			} ) ),
		[ posts ]
	);

	const blockProps = useBlockProps( { className: 'visible' } ); // visible because of spinner
	const innerBlocksProps = useInnerBlocksProps( blockProps );

	if ( ! posts ) {
		return (
			<p { ...innerBlocksProps }>
				<Spinner />
			</p>
		);
	}
	if ( ! posts.length ) {
		setAttributes( { countSlides: 1 } );
		return (
			<p { ...innerBlocksProps }>
				{ ' ' }
				{ __( 'No results found.', 'easy-slider2' ) }
			</p>
		);
	} else if ( attributes.countSlides !== posts.length ) {
		setAttributes( { countSlides: posts.length } );
	}

	return (
		<>
			{isSelected && blockContexts &&
				blockContexts.slice(0,1).map ( ( blockContext, i ) => (
					<BlockContextProvider
						key={ blockContext.postId }
						value={blockContext}
					>
						<SlideTemplateInnerBlocks
							blocks={ blocks }
							index={ index }
							context={ context }
							postIndex={ i }
							isSelected={ isSelected }
							hasSelected={hasSelected}
							backgroundImage={blockContext.featuredImage}
							backgroundId={blockContext.featuredId}
							useFeaturedImgAsBackground={
								attributes.useFeaturedImgAsBackground
							}
						/>
					</BlockContextProvider>
				))
			}
			
			{!isSelected && blockContexts &&
				blockContexts.map( ( blockContext, i ) => (
					<BlockContextProvider
						key={ blockContext.postId }
						value={blockContext}
					>
						<SlideTemplateInnerBlocks
							blocks={ blocks }
							index={ index }
							context={ context }
							postIndex={ i }
							isSelected={ isSelected }
							hasSelected={ hasSelected }
							backgroundImage={blockContext.featuredImage}
							backgroundId={blockContext.featuredId}
							useFeaturedImgAsBackground={
								attributes.useFeaturedImgAsBackground
							}
						/>
					</BlockContextProvider>
				))
			}
		</>
	);
}
