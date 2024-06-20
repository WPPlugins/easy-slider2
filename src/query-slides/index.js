/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import Edit from './edit';
import save from './save';
import metadata from './block.json';
import variations from './variations';

const { name } = metadata;
export { metadata, name };

registerBlockType( metadata.name, {
	edit: Edit,
	save,
	variations,
} );
