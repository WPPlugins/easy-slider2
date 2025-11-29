class Timer {
	interval;
	isPlaying;
	target;

	#timeoutId;
	#restInterval = 0;
	#timerStart = Date.now();
	#tickEvent = new Event( 'tick' );
	#statusEvent = new CustomEvent( 'status', {
		detail: {
			status: 0,
		},
	} );

	/**
	 * Create a Timer with start/pause/resume function
	 * Dispatches Event 'tick' and 'status'
	 * @param {integer} #interval in ms
	 * @param {boolean} #switch on Event 'status'
	 */
	constructor( interval = 2500, sendStatus = true, target = document ) {
		this.interval = interval;
		this.isPlaying = false;
		if ( sendStatus ) {
			this.#sendStatus();
		}
		this.target = target;
	}

	/**
	 * Start or Restart Timer
	 * Sending Event 'tick'
	 */
	start() {
		// SAVE TIME
		clearTimeout( this.#timeoutId );
		this.#timerStart = Date.now();
		this.#restInterval = 0;
		this.#timeoutId = setTimeout( () => {
			this.target.dispatchEvent( this.#tickEvent );
			this.start();
		}, this.interval );

		this.isPlaying = true;
	}

	restart() {
		this.start();
	}

	/**
	 * Pause Timer
	 */
	pause() {
		clearTimeout( this.#timeoutId );
		this.isPlaying = false;
		this.#restInterval =
			( this.#restInterval || this.interval ) -
			( Date.now() - this.#timerStart );
	}

	/**
	 * Resume Timer
	 * Sending Event 'tick'
	 */
	resume() {
		clearTimeout( this.#timeoutId );
		this.#timerStart = Date.now();
		this.#timeoutId = setTimeout( () => {
			this.target.dispatchEvent( this.#tickEvent );
			this.start();
		}, this.#restInterval || this.interval );
		this.isPlaying = true;
	}

	/**
	 * Sending Event "status" in Percent
	 */
	#sendStatus() {
		setInterval( () => {
			let result = 0;
			if ( this.isPlaying ) {
				result =
					1 -
					( ( this.#restInterval || this.interval ) -
						( Date.now() - this.#timerStart ) ) /
						this.interval;
			} else {
				result = 1 - this.#restInterval / this.interval;
			}
			result = Math.round( result * 100 );
			if ( this.#statusEvent.detail.status === result ) {
				return;
			}

			this.#statusEvent.detail.status = result;
			this.target.dispatchEvent( this.#statusEvent );
		}, this.interval / 100 );
	}
}


class Carousel {
	#visibleId = 0;

	#count = 0;
	#lock = false;

	#wrapper; // Base node
	#carousel; // Node with images as child of wrapper
	#nextPrevBtns; // Nodes Button
	#spinner; // Node
	#pausePlayBtn; // Node
	#dots; // Nodes

	#timer; // Class Timer

	#isAutoplay = true;
	#isShowDots = true;
	#sliderSpeed = 3000; // in ms
	#transitionSpeed = 0.5; // in s
	#transitionProperty = "none";
	#transitionStyle = "";

	#isDragging = false;
	#dragStartX = 0;
	#dragStartY = 0;

	/**
	 * Create a Carousel
	 * @param {Node}    wrapper                 // A wrapper Node with a <div class='carousel'><div class="slide image-01"></div><div class="slide image-02"> etc... </div></div>  inside
	 * @param {boolean} isAutoplay              // Autoplay on or off   default = true
	 * @param {boolean} isShowDots			    // Show dots?
	 * @param {integer} sliderSpeed             // The speed in ms till next Slide is shown (only relevant in autoplay mode) default = 3000
	 * @param {number}  transitionSpeed         // The transition duration in seconds  default: 0.5
	 */
	constructor(
		wrapper,
		isAutoplay = true,
		isShowDots = true,
		sliderSpeed = 3000,
		transitionSpeed = '500ms'
	) {
		this.#wrapper = wrapper;
		this.#isAutoplay = isAutoplay;
		this.#isShowDots = isShowDots;
		this.#sliderSpeed = sliderSpeed;
		this.#transitionSpeed = transitionSpeed;

		this.#carousel = this.#wrapper.querySelector( '.carousel' );
		if ( ! this.#carousel ) {
			return; // nothing to do no slides found
		}

		this.#count = this.#carousel.children.length;
		if ( this.#count < 1 ) {
			return; // no slides in carousel div
		}

		if ( this.#count === 1 ) {
			// only one image show it but no carousel possible
			this.#carousel.children[0].classList.add( 'visible' );
			return;
		}

		// more than one image – LETS START :)
		this.#init();
	}

	#init() {
		this.#initTransition();

		this.#initMouseAndTouch();
		this.#initArrowKeys();
		this.#initNextPrevBtns();

		if (this.#isShowDots) {
			this.#initDots();
		}

		if (this.#isAutoplay) {
			this.#initSpinner();
			this.#initPausePlayBtn();
			this.#initTimer();
		}

		this.#initLinks();

		this.#sortSlides();
		this.#setActiveDot();
	}

	#initTransition() {
		if (this.#carousel.classList.contains('slide')) {
			this.#transitionProperty = 'left';
		} else if (this.#carousel.classList.contains('fade')) {
			this.#transitionProperty = 'opacity';
		}

		if (this.#transitionProperty !== "none") {
			this.#transitionStyle = [this.#transitionProperty, this.#transitionSpeed, 'ease-in-out'].join(" ");
			this.#carousel.addEventListener( 'transitionend', () => {
				Array.from( this.#carousel.children ).forEach( ( slide ) => {
					slide.classList.remove( 'visible', 'prev', 'next' );
				} );
				this.#carousel.style.transition = '';
				this.#carousel.classList.remove( 'right', 'left' );
				this.#sortSlides();
				this.#lock = false;
			});
		}
	}

	/**
	 * Initializes Mouse and Mobile Events
	 */
	#initMouseAndTouch() {
		// MOUSE
		this.#carousel.addEventListener( 'mousedown', ( e ) => {
			this.#dragStart( e );
		} );
		this.#carousel.addEventListener( 'mousemove', ( e ) => {
			this.#dragging( e );
		} );
		document.addEventListener( 'mouseup', () => {
			this.#dragStop();
		} );
		// MOBILE
		this.#carousel.addEventListener( 'touchstart', ( e ) => {
			this.#dragStart( e );
		} );
		this.#carousel.addEventListener( 'touchmove', ( e ) => {
			this.#dragging( e );
		} );
		document.addEventListener( 'touchend', () => {
			this.#dragStop();
		} );
	}

	#initArrowKeys() {
		document.onkeydown = ( e ) => {
			if ( e.key === 'ArrowLeft' || e.key === 'ArrowRight' ) {
				if ( e.key === 'ArrowLeft' ) {
					this.#transition( 'left' );
				} else if ( e.key === 'ArrowRight' ) {
					this.#transition( 'right' );
				}
			}
		};
	}

	/**
	 * Initializes Next/Previous Buttons and Event Listeners
	 */
	#initNextPrevBtns() {
		this.#nextPrevBtns = this.#wrapper.querySelectorAll('.la-arrow');

		// EventListeners for nextPrevBtns if they are present
		this.#nextPrevBtns.forEach((btn, index) => {
			btn.addEventListener( 'click', () => {
				const direction = index === 0 ? 'left' : 'right';
				this.#transition( direction );
			} );
		} );		
	}

	/**
	 * Initializes Dots and EventListeners for them
	 */
	#initDots() {
		this.#dots = document.createElement('div');
		this.#dots.classList.add('dots');
	
		for (let index = 0; index < this.#count; index++) {
			let dot = document.createElement('span');
			dot.classList.add('la-dot');
			this.#dots.appendChild(dot);
		}
		this.#wrapper.appendChild(this.#dots);
		this.#dots = this.#dots.childNodes;
		
		// EVENT LISTENER FOR DOTS
		this.#dots.forEach( ( dot, index ) => {
			dot.addEventListener( 'click', ( e ) => {
				if ( this.#visibleId === index ) {
					return;
				}
				const direction = index > this.#visibleId ? 'left' : 'right';
				const distance = Math.abs( this.#visibleId - index );

				this.#transition( direction, distance );
			} );
		} );
	}

	/**
	 * Initializes Spinner and EventListeners
	 */
	#initSpinner() {
		this.#spinner = this.#wrapper.querySelector( '.la-spinner' );

		if (this.#spinner) {
			// EVENT LISTENER FOR SPINNER
			this.#carousel.addEventListener( 'status', ( e ) => {
				this.#spinner.childNodes[0].setAttribute("stroke-dasharray", e.detail.status + ' 100');
			} );
		}
	}

	/**
	 * Initializes Pause/Play Button and EventListener
	 */
	#initPausePlayBtn() {

		this.#pausePlayBtn = this.#wrapper.querySelector( '.la-button' );

		// PAUSE/PLAY Button
		if ( this.#pausePlayBtn ) {
			// EVENT LISTENER FOR PAUSE/PLAY BUTTON
			this.#pausePlayBtn.addEventListener( 'click', () => {
				if ( this.#timer.isPlaying ) {
					this.#pausePlayBtn.classList.replace( 'pause', 'play' );
					this.#timer.pause();
				} else {
					this.#pausePlayBtn.classList.replace( 'play', 'pause' );
					this.#timer.resume();
				}
			} );
		}
	}

	/**
	 * Initializes Timer
	 */
	#initTimer() {
		const sendStatus = (this.#spinner) ? true : false;

		// TIMER
		this.#timer = new Timer( this.#sliderSpeed, sendStatus, this.#carousel );
				
		this.#carousel.addEventListener( 'tick', () => {
			this.#transition();
		} );

		this.#timer.start();
	}

	/**
	 * Initializes Slide Links and add EventListeners
	 */
	#initLinks() {
		Array.from( this.#carousel.children ).forEach( ( element ) => {
			if ( element.dataset.slideLink ) {
				element.addEventListener( 'mouseup', () => {
					if ( ! this.#lock ) {
						location.assign( element.dataset.slideLink );
					}
				} );
				element.addEventListener( 'touchend', () => {
					if ( ! this.#lock ) {
						location.assign( element.dataset.slideLink );
					}
				} );
			}
		} );
	}

	/**
	 * Transition 'right' = la-button prev  or  'left' = la-button next
	 *
	 * @param {string} [direction='left'] 'right' or 'left'
	 * @param {integer} [distance=1] How many slides to the left or right // only used by dots
	 */
	#transition( direction = 'left', distance = 1 ) {
		if ( this.#lock ) {
			return;
		}
		this.#lock = true;

		// Special case if only two slides
		if ( direction === 'right' && this.#count === 2 ) {
			this.#carousel.querySelector( '.next' )?.classList.remove( 'next', 'visible' );
		}
		// When click on a Dot and Distance > 1
		if ( distance > 1 ) {
			this.#carousel.children[ this.#next() ].classList.remove( 'next', 'prev' );
			this.#carousel.children[ this.#prev() ].classList.remove( 'prev', 'next' );
			if ( direction === 'left' ) {
				// change next
				this.#visibleId = this.#next( distance );
				this.#carousel.children[ this.#visibleId ].classList.add( 'next' );
			} else {
				// change previous
				this.#visibleId = this.#prev( distance );
				this.#carousel.children[ this.#visibleId ].classList.add( 'prev' );
			}
		} else {
			this.#visibleId =
				direction === 'left' ? this.#next() : this.#prev();
		}
		
		// IF TRANSITION
		if (this.#transitionStyle) {
			this.#carousel.classList.remove('left', 'right'); // first clear special case
			this.#carousel.style.transition = this.#transitionStyle;
			this.#carousel.classList.add(direction);
		} else {
			// IF NO TRANSITION
			Array.from( this.#carousel.children ).forEach( ( slide ) => {
				slide.classList.remove( 'visible', 'prev', 'next' );
			} );
			this.#sortSlides();
			this.#lock = false;
		}

		this.#setActiveDot();
		if ( this.#timer?.isPlaying ) {
			this.#timer.restart();
		}
	}

	/**
	 * Returns the next Slide ID
	 *
	 * @param {integer} [distance=1]
	 * @returns {integer}
	 */
	#next( distance = 1 ) {
		return ( this.#visibleId + distance ) % this.#count;
	}

	/**
	 * Returns the prev Slide ID
	 *
	 * @param {integer} [distance=1]
	 * @returns {integer}
	 */
	#prev( distance = 1 ) {
		return this.#visibleId - distance < 0
			? this.#count - distance
			: this.#visibleId - distance;
	}

	/**
	 * Sort Slides and add css class for 'visible', 'prev' and 'next'
	 * grid-column: 2 = visible
	 * grid-column: 1 = prev
	 * grid-column: 3 = next
	 */
	#sortSlides() {
		this.#carousel.children[ this.#visibleId ].classList.add( 'visible' );
		this.#carousel.children[ this.#prev() ].classList.add( 'prev' );
		this.#carousel.children[ this.#next() ].classList.add( 'next' );
	}

	/**
	 * Change the Active Dot to this.#visibleId
	 */
	#setActiveDot() {
		if (!this.#dots) {
			return;
		}
		this.#dots.forEach( ( dot ) => {
			if ( dot.classList.contains( 'active' ) ) {
				dot.classList.remove( 'active' );
			}
		} );
		this.#dots[ this.#visibleId ].classList.add( 'active' );
	}

	/**
	 * Handles 'mousedown' and 'touchstart' Events
	 * @param {Event} e
	 */
	#dragStart(e) {
		this.#isDragging = true;
		this.#dragStartX = e.clientX || e.touches[0].clientX;
		this.#dragStartY = e.clientY || e.touches[0].clientY;
	}

	/**
	 * Handles 'mousemove' and 'touchmove' Events
	 * @param {Event} e
	 */
	#dragging(e) {
		if ( ! this.#isDragging ) {
			return;
		}
		const movementX = ( e.clientX || e.touches[0].clientX ) - this.#dragStartX;
		const percentageX = ( movementX / e.target.offsetWidth ) * 100;
		const movementY = (e.clientY || e.touches[0].clientY) - this.#dragStartY;

		if (Math.abs(movementX) > Math.abs(movementY)) {
			if (Math.abs(percentageX) > 1) {
				e.preventDefault();
				this.#isDragging = false;
				this.#carousel.style.left = '';
				if ( percentageX > 0 ) {
					this.#transition( 'right' );
				} else {
					this.#transition( 'left' );
				}
			}
		}
	}

	/**
	 * Handles 'mouseup' and 'touchend' event
	 */
	#dragStop() {
		this.#isDragging = false;
	}
}

function getValueInMS( valueWithUnit = '3s' ) {
	return valueWithUnit.endsWith( 'ms' )
		? parseInt( valueWithUnit )
		: parseFloat( valueWithUnit ) * 1000;
}
function string2boolean( str ) {
	return str === '0' ? false : true;
}

const allSlider = document.querySelectorAll( '.wp-block-la-slider' );

allSlider.forEach((slider) => {
	new Carousel(
		slider,
		string2boolean(slider.dataset.isAutoplay),
		string2boolean(slider.dataset.isShowDots),
		getValueInMS(slider.dataset.sliderSpeed),
		slider.dataset.transitionSpeed
	);
} );
