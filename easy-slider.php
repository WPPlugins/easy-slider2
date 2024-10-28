<?php
/**
 * Plugin Name:       Easy Slider
 * Description:       Just another slider for Gutenberg. Customize your slides with core blocks or automatically generate them from posts or custom post types.
 * Requires at least: 6.5
 * Requires PHP:      7.2
 * Version:           0.9.5
 * Author:            Jürgen Müller
 * Author URI:		  https://www.layart.org
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       easy-slider2
 *
 * @package LayArt
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

function laes_easy_slider_block_init() {
	register_block_type( __DIR__ . '/build/slider' );
	register_block_type( __DIR__ . '/build/slide' );
	register_block_type( __DIR__ . '/build/query-slides' );
}
add_action( 'init', 'laes_easy_slider_block_init' );
