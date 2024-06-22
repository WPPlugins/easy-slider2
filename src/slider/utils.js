/**
 * Convert time strings to value in milliseconds
 * Converts a string like '3s' to 3000
 * Converts a string like '3000ms' to 3000
 *
 * @param {string} [valueWithUnit='3s'] (only 's' or 'ms')
 * @returns {number}
 */
export const getValueInMS = ( valueWithUnit = '3s' ) => {
	return valueWithUnit.endsWith( 'ms' )
		? parseInt( valueWithUnit )
		: parseFloat( valueWithUnit ) * 1000;
};

/**
 * Convert seconds to milliseconds and vice versa
 *
 * @param {(string | number)} value
 * @param {string} unit 's' = seconds 'ms' = milliseconds
 * @returns {string}
 */
export const convertS2MS = ( value, unit ) => {
	if ( unit === 's' ) {
		return parseFloat( value ) / 1000.0 + 's';
	}
	return parseFloat( value ) * 1000.0 + 'ms';
};

/**
 * Returns the next Slide ID
 *
 * @param {number} visibleId
 * @param {number} count
 * @param {number} [distance=1]
 * @returns {number}
 */
export const getNextId = ( visibleId, count, distance = 1 ) => {
	return ( visibleId + distance ) % count;
};

/**
 * Returns the prev Slide ID
 *
 * @param {number} visibleId
 * @param {number} count
 * @param {number} [distance=1]
 * @returns {number}
 */
export const getPrevId = ( visibleId, count, distance = 1 ) => {
	return visibleId - distance < 0 ? count - distance : visibleId - distance;
};


/**
 * Returns Value and Unit from string
 *
 * @param {string}
 * @returns {{ value: number; unit: string; }}
 */
export const parseValue = (str) => {
	const res = str.match(/(-?[\d.]+)([a-z%]*)/);
	return {
		value: parseFloat(res[1]),
		unit: res[2]
	}
};