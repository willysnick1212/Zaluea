const { loadScript } = require('./helpers/loadScript');

const BUTTON_IDS = ['button', 'button1', 'button2', 'button3'];

function setupDom() {
    document.body.innerHTML = `
        <div id="gameslist"></div>
        ${BUTTON_IDS.map(id => `<div id="${id}"></div>`).join('')}
        <div id="button_closegame"></div>
        <div id="button_fullscreengame"></div>
        <iframe id="gamewindow"></iframe>
    `;
}

describe('games.js', () => {
    beforeEach(() => {
        setupDom();
        loadScript('games.js');
    });

    describe('game list rendering', () => {
        it('renders a link per game with the game name', () => {
            const links = document.getElementById('gameslist').children;
            expect(links).toHaveLength(window.games.length);
            Array.from(links).forEach((link, i) => {
                expect(link.tagName).toBe('A');
                expect(link.className).toBe('gamebutton');
                expect(link.getAttribute('href')).toBe('#');
                expect(link.children[0].tagName).toBe('GAMEBUTTON');
                expect(link.children[0].textContent).toBe(window.games[i].name);
            });
        });

        it('loads the game and suppresses navigation when the link is clicked', () => {
            const link = document.getElementById('gameslist').children[0];
            const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
            link.dispatchEvent(event);

            expect(event.defaultPrevented).toBe(true);
            expect(document.getElementById('gamewindow').getAttribute('src')).toBe(window.games[0].path);
        });

        it('ignores clicks on a nested anchor so it can navigate normally', () => {
            const link = document.getElementById('gameslist').children[0];
            const nested = document.createElement('a');
            link.appendChild(nested);

            const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
            nested.dispatchEvent(event);

            expect(event.defaultPrevented).toBe(false);
            expect(document.getElementById('gamewindow').hasAttribute('src')).toBe(false);
        });

        it('loads the game when a non-anchor child is clicked', () => {
            const label = document.getElementById('gameslist').children[0].children[0];
            label.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

            expect(document.getElementById('gamewindow').getAttribute('src')).toBe(window.games[0].path);
        });
    });

    describe('loadGame', () => {
        it('hides the menu buttons and shows the game controls and window', () => {
            window.loadGame('games/example/index.html');

            BUTTON_IDS.forEach(id => {
                expect(document.getElementById(id).style.display).toBe('none');
            });
            expect(document.getElementById('button_closegame').style.display).toBe('initial');
            expect(document.getElementById('button_fullscreengame').style.display).toBe('initial');

            const gameWindow = document.getElementById('gamewindow');
            expect(gameWindow.getAttribute('src')).toBe('games/example/index.html');
            expect(gameWindow.style.display).toBe('initial');
        });
    });

    describe('closeGame', () => {
        it('restores the menu and unloads the game window', () => {
            window.loadGame('games/example/index.html');
            window.closeGame();

            BUTTON_IDS.forEach(id => {
                expect(document.getElementById(id).style.display).toBe('initial');
            });
            expect(document.getElementById('button_closegame').style.display).toBe('none');
            expect(document.getElementById('button_fullscreengame').style.display).toBe('none');

            const gameWindow = document.getElementById('gamewindow');
            expect(gameWindow.hasAttribute('src')).toBe(false);
            expect(gameWindow.style.display).toBe('none');
        });
    });

    describe('fullscreenGame', () => {
        it('requests fullscreen on the game window', () => {
            const gameWindow = document.getElementById('gamewindow');
            gameWindow.requestFullscreen = jest.fn();

            window.fullscreenGame();

            expect(gameWindow.requestFullscreen).toHaveBeenCalledTimes(1);
        });
    });

    describe('game catalog', () => {
        it('gives every game a name and a path', () => {
            expect(window.games.length).toBeGreaterThan(0);
            window.games.forEach(game => {
                expect(typeof game.name).toBe('string');
                expect(game.name).not.toBe('');
                expect(game.path).toMatch(/^games\/.+\.html$/);
            });
        });
    });
});
