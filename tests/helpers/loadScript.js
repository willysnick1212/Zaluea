const fs = require('fs');
const path = require('path');
const { createInstrumenter } = require('istanbul-lib-instrument');

const SITE_DIR = path.join(__dirname, '..', '..', 'Site');

const instrumenter = createInstrumenter({ coverageGlobalScopeFunc: false, esModules: false });

/**
 * Evaluates one of the site's classic scripts in the jsdom global scope so its
 * top level code runs and its function declarations become globals, the same
 * way a <script src="..."> tag behaves in the browser. The source is
 * instrumented first so the evaluated code still reports coverage.
 */
function loadScript(relativePath) {
    const filename = path.join(SITE_DIR, relativePath);
    const code = fs.readFileSync(filename, 'utf8');
    window.eval(instrumenter.instrumentSync(code, filename));
}

module.exports = { loadScript, SITE_DIR };
