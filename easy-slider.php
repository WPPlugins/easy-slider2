<?php
/**
 * Plugin Name:       Easy Slider
 * Description:       Just another slider for Gutenberg. Customize your slides with core blocks or automatically generate them from posts or custom post types.
 * Requires at least: 6.5
 * Requires PHP:      7.2
 * Version:           1.0.2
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

/**
 * Admin Notice on Classic Themes.
 *
 * @return void
 */
function laes_easy_slider_admin_notice() {
	if ( wp_is_block_theme() ) {
		return;
	}
	global $pagenow;
	if ($pagenow !== 'plugins.php' && $pagenow !== 'themes.php') {
		return;
	}

	echo '<div class="notice notice-warning">';
	echo '<p>';
	esc_html_e( 'Warning: The Plugin "Easy Slider" was built for Wordpress Block Themes (e.g. Twenty Twenty-Five) and may won\'t work properly with your Classic Theme.', 'easy-slider2' );
	echo '</p>';
	echo '</div>';
}
add_action( 'admin_notices', 'laes_easy_slider_admin_notice' );


/**
 * Add Theme Support for Classic Themes // Experimental
 *
 * @return void
 */
function laes_easy_slider_theme_setup() {
	if ( wp_is_block_theme() ) {
		return;
	}
    add_theme_support( 'appearance-tools' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'custom-spacing' );
}

add_action('after_setup_theme','laes_easy_slider_theme_setup');
