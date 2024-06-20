export const SLIDE_TEMPLATE = [
	[
		'la/slide',
		{
			layout: {
				type: 'flex',
				orientation: 'vertical',
				justifyContent: 'center',
				verticalAlignment: 'center',
			},
			style: {
				spacing: {
					padding: {
						bottom: 'var:preset|spacing|30',
						left: 'var:preset|spacing|50',
						right: 'var:preset|spacing|50',
						top: 'var:preset|spacing|30',
					},
				},
				background: {
					backgroundPosition: '50% 50%',
					backgroundRepeat: 'no-repeat',
					backgroundSize: 'cover',
				},
			},
		},
		[
			[ 'core/heading' ],
			[ 'core/paragraph', { placeholder: 'Just another Slide!' } ],
			[
				'core/buttons',
				{
					layout: {
						type: 'flex',
						orientation: 'vertical',
						justifyContent: 'left',
						verticalAlignment: 'top',
					},
				},
				[ [ 'core/button' ] ],
			],
		],
	],
];

export const QUERY_SLIDES_TEMPLATE = [
	[
		'la/query-slides',
		{
			layout: {
				type: 'flex',
				orientation: 'vertical',
				justifyContent: 'center',
				verticalAlignment: 'center',
			},
			style: {
				spacing: {
					padding: {
						bottom: 'var:preset|spacing|30',
						left: 'var:preset|spacing|50',
						right: 'var:preset|spacing|50',
						top: 'var:preset|spacing|30',
					},
				},
				background: {
					backgroundPosition: '50% 50%',
					backgroundRepeat: 'no-repeat',
					backgroundSize: 'cover',
				},
			},
		},
		[
			[ 'core/post-title' ],
			[
				'core/post-excerpt',
				{ excerptLength: 15, showMoreOnNewLine: false },
			],
			[
				'core/read-more',
				{
					className: 'wp-element-button',
				},
			],
		],
	],
];
