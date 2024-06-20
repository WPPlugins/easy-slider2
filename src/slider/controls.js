import { useState, useRef, useEffect } from 'react';
import { getValueInMS, getNextId, getPrevId } from './utils';
import { PausePlayBtn, Spinner, NextPrevBtns, Dots } from './buttons';

export function Controls({ attributes, onHandleTransition, isSelected, hasSelected, newVisibleIdRef }) {
	
	const { isAutoplay, isShowNextPrevBtns, isShowDots, isShowPauseBtn, isShowSpinner, visibleId } = attributes;

	const count = attributes.slidesList.length;
	const sliderSpeedValue = getValueInMS( attributes.sliderSpeed );

	const [ restart, setRestart ] = useState( false );
	const [ isPlaying, setIsPlaying ] = useState( false );
	const [ percentage, setPercentage ] = useState( 0 );

	const timeoutId = useRef( null );
	const intervalId = useRef( null );

	/** Stop the timer */
	const stop = () => {
		clearTimeout( timeoutId.current );
		clearInterval( intervalId.current );
		setIsPlaying( false );
	};

	if ( hasSelected && isAutoplay && isPlaying ) {
		stop();
	}

	// Set up Timers for percentage and sliderSpeed
	useEffect( () => {
		if (!isAutoplay) { return; }
		
		let counter = 0;
		setIsPlaying(true);
		
		intervalId.current = setInterval( () => {
				setPercentage( counter++ );
			}, (sliderSpeedValue / 100)
		);

		timeoutId.current = setTimeout( () => {
			onHandleTransition(getNextId(visibleId, count));
		}, sliderSpeedValue);
		
		return () => {
			stop();
		};
	}, [ restart, visibleId, isAutoplay, isSelected ] );


	const handleClickNextPrevButton = (e, type) => {
		const newVisibleId =
			type === 'next'
				? getNextId( visibleId, count )
				: getPrevId( visibleId, count );
		const direction = type === 'next' ? 'left' : 'right';
		onHandleTransition( newVisibleId, direction );
	};


	const handleClickPauseButton = () => {
		if ( isPlaying ) {
			stop();
		} else {
			setRestart( ! restart );
		}
	};

	const handleClickDots = (index) => {
		if ( index === newVisibleIdRef.current ) {
			return;
		}
		const direction = index > newVisibleIdRef.current ? 'left' : 'right';
		const distance = Math.abs( newVisibleIdRef.current - index );
		onHandleTransition( index, direction, distance );
		newVisibleIdRef.current = index;
	}

	return (
		<>
			{isShowDots && (
				<Dots
					count={ count }
					active={ newVisibleIdRef.current }
					onClick={ handleClickDots }
				/>
			) }
			{isShowNextPrevBtns && (
				<NextPrevBtns
					onClick={ handleClickNextPrevButton }
				/>
			) }
			{ isAutoplay && isShowPauseBtn && (
				<PausePlayBtn
					isPlaying={ isPlaying }
					onClick={ handleClickPauseButton }
				/>
			) }
			{ isAutoplay && isShowSpinner && (
				<Spinner
					percentage={percentage}
				/>
			)}
			
		</>
	);
}
