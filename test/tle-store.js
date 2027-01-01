var assert = require( 'assert' );
var fs = require( 'fs' );
var TLEStore = require( '../lib/tle-store' );

function check( data, age, fetch, expectedDelays ) {
	var stat = fs.stat;
	var read = fs.readFile;
	var timer = global.setTimeout;
	var delays = [];
	try {
		fs.stat = function( path, done ) {
			done( null, { mtime: new Date( Date.now() - age ) } );
		};
		fs.readFile = function( path, encoding, done ) { done( null, data ); };
		global.setTimeout = function( fn, delay ) { delays.push( delay ); };
		new TLEStore( 'amateur.txt', fetch );
	} finally {
		fs.stat = stat;
		fs.readFile = read;
		global.setTimeout = timer;
	}
	assert.deepEqual( delays, expectedDelays );
}

var day = 86400000;
var cached = 'Example\n1 01234\n2 01234\n';
check( '', 0, true, [ 0 ] );
check( ' \r\n\r\n\r\n', 0, true, [ 0 ] );
check( cached, 0, true, [ day ] );
check( cached, 2 * day, true, [ 0 ] );
check( '', 0, false, [] );
