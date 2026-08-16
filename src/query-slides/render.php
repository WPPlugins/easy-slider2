<?php
/**
 * Server-side rendering of the `la/query-slides` block.
 *
 * @package LayArt
 */

 if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

// if not added there would be no background attributes rendered
if ($attributes['useFeaturedImgAsBackground']) {
    $block->parsed_block['attrs']['style']['background']['backgroundImage']['source'] = 'file';
    $block->parsed_block['attrs']['style']['background']['backgroundImage']['url'] = "#";
}

$wrapper_attributes = get_block_wrapper_attributes();

echo sprintf(
    '<%1$s %2$s>%3$s</%1$s>',
    'div',
    wp_kses_data($wrapper_attributes),
    "||-->giveittome<--||"
);

if (!function_exists('laes_render_block_query_slides')) {
    function laes_render_block_query_slides($block_content, $parsed_block, $block) {

        $attributes = $block->attributes;
        
        // Use global query if needed.
        $use_global_query = ( isset( $attributes['query']['inherit'] ) && $attributes['query']['inherit'] );
        if ( $use_global_query ) {
            global $wp_query;
    
            /*
            * If already in the main query loop, duplicate the query instance to not tamper with the main instance.
            * Since this is a nested query, it should start at the beginning, therefore rewind posts.
            * Otherwise, the main query loop has not started yet and this block is responsible for doing so.
            */
            if ( in_the_loop() ) {
                $query = clone $wp_query;
                $query->rewind_posts();
            } else {
                $query = $wp_query;
            }
        } else {
            $block->context['query'] = $attributes['query'];
            $query_args = build_query_vars_from_query_block( $block, 1 );
            $query      = new WP_Query( $query_args );
        }
    
        if ( ! $query->have_posts() ) {
            return '';
        }
    
        update_post_thumbnail_cache( $query );
    
        $original_block_content = $block_content;
        $block_content = '';
    
        while ( $query->have_posts() ) {
            $query->the_post();
            $block_instance = $block->parsed_block;
            $block_instance['blockName'] = 'la/null';
    
            $post_id              = get_the_ID();
            $post_type            = get_post_type();
            
            $filter_block_context = static function ( $context ) use ( $post_id, $post_type ) {
                $context['postType'] = $post_type;
                $context['postId']   = $post_id;
                return $context;
            };
    
            add_filter( 'render_block_context', $filter_block_context, 1 );
            $inner_block_content = ( new WP_Block( $block_instance ) )->render( array( 'dynamic' => false ) );
            remove_filter( 'render_block_context', $filter_block_context, 1 );
    
            $query_slide = '';

            $processor = new WP_HTML_Tag_Processor( $original_block_content );

            if ( $processor->next_tag() ) {
                // If using featured image as background, set image URL and object-position
                if ( $attributes['useFeaturedImgAsBackground'] ) {
                    $thumbnail_id = get_post_thumbnail_id( $post_id );
                    $attachment_object_position = $thumbnail_id
                        ? get_post_meta( $thumbnail_id, 'eaar_object_position', true )
                        : '';

                    $image_source = get_the_post_thumbnail_url( $post_id );
                    $style = $processor->get_attribute( 'style' ) ?? '';

                    // Always strip existing background-image
                    $style = preg_replace( '/background-image\s*:[^;]+;?/i', '', $style );
                    $style .= "background-image:url('" . esc_attr( $image_source ) . "');";

                    if ( $attachment_object_position ) {
                        // Support for Easy Architect object_position
                        // Only strip background-position if we have custom object-position to replace it
                        $style = preg_replace( '/background-position\s*:[^;]+;?/i', '', $style );
                        $style .= 'background-position:' . esc_attr( $attachment_object_position ) . ';';
                    }

                    $processor->set_attribute( 'style', trim( $style ) );
                }

                // Always ensure slide class
                $processor->add_class( 'wp-block-la-slide' );

                // Add slide permalink if enabled
                if ( $attributes['makeSlideLink'] ) {
                    $permalink = get_permalink( $post_id );
                    $processor->set_attribute( 'data-slide-link', $permalink );
                }
            }

            $query_slide = $processor->get_updated_html();

            // insert inner Blocks
            $block_content .= str_replace("||-->giveittome<--||", $inner_block_content, $query_slide);
        }
    
        /*
         * Use this function to restore the context of the template tags
         * from a secondary query loop back to the main query loop.
         * Since we use two custom loops, it's safest to always restore.
        */
        wp_reset_postdata();
    
        return $block_content;
    }
}

add_filter("render_block_la/query-slides", "laes_render_block_query_slides", 10, 3);
