import { SVG, Rect, Path, G, Circle } from '@wordpress/components';

export const PausePlayBtn = ({ isPlaying = true, onClick }) => {
    return (
        <SVG
            onClick={onClick}
            className={isPlaying ? 'la-button pause' : 'la-button play'}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 500 500"
            width="5rem"
            height="5rem">
            <G className='pause'>
                <Rect
                    x="290"
                    y="140"
                    width="50"
                    height="220"
                    stroke="black"
                />
                <Rect
                    x="160"
                    y="140"
                    width="50"
                    height="220"
                    stroke="black"
                />
            </G>
            <Path
                className="play"
                d="M 180 140 L 370 250 L 180 360 L 180 140 Z"
            />
        </SVG>
    );
};


export const Spinner = ({ percentage = 0 }) => {
    return (
        <SVG className="la-spinner" viewBox="0 0 48 48">
            <Circle
                cx="24"
                cy="24"
                r="15.91549"
                fill="none"
                stroke="rgb(160,160,160)"
                strokeWidth="15.91549"
                strokeDasharray={ percentage + ' 100' }
            />
        </SVG>
    );
};

export const NextPrevBtns = ({ onClick }) => {

    const buttons = [
        { type: 'next', d: "M215 140 325 250 215 360" },
        { type: 'prev', d: "M285 140 175 250 285 360" }
    ];

    return (
        buttons.map((button) => {
            const handleClick = (e) => onClick(e, button.type);
            return (
                <SVG
                    onClick={handleClick}
                    className={"la-arrow " + button.type}
                    viewBox="0 0 500 500"
                    xmlns="http://www.w3.org/2000/svg"
                    width="40"
                    height="40"
                    style={{ cursor: 'pointer' }}
                >
                    <Path
                        stroke="black"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="66px"
                        d={button.d}
                    />
                </SVG>
            )
        })
    );
}

export const Dots = ( { count = 0, active = 0, onClick } ) => {

	const getDots = () => {
		const content = [];
		for ( let index = 0; index < count; index++ ) {
			content.push(
				<span
					className={	active === index ? 'la-dot active' : 'la-dot' }
					onClick={ () => { onClick( index );	} }
				></span>
			);
		}
		return content;
	};
	return <div className="dots">{ getDots() }</div>;
}
