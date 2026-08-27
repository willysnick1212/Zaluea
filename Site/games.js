var games = [
    {name: "Flappy Bird", path: "games/flappybird/index.html"}
];

var glist = document.getElementById("gameslist");

if (!glist) {
    console.error('Cannot render the game list: #gameslist element not found.');
} else {
    for (let item of games) {
        let a = document.createElement("a");
        a.className = "gamebutton";
        var title = document.createElement("gamebutton");
        title.className = "gamebutton";
        title.textContent = item.name;
        a.appendChild(title);
        a.href = "#";
        a.onclick = function(e) {
            if (e.target == a || e.target.tagName != "A") {
                e.preventDefault();
                loadGame(item.path)
            }
        }

        glist.appendChild(a);
    }
}

var gameButtonIds = ['button', 'button1', 'button2', 'button3'];

function getElements(ids) {
    var elements = {};

    for (let id of ids) {
        let element = document.getElementById(id);
        if (!element) throw new Error(`Missing element #${id}`);
        elements[id] = element;
    }

    return elements;
}

function loadGame(path) {
    var elements;

    try {
        elements = getElements(gameButtonIds.concat(['button_closegame', 'button_fullscreengame', 'gamewindow']));
    } catch (error) {
        console.error('Cannot load the game:', error);
        window.alert('Cannot load the game: the page is missing required elements.');
        return;
    }

    for (let id of gameButtonIds) elements[id].style.display = 'none';
    elements.button_closegame.style.display = 'initial';
    elements.button_fullscreengame.style.display = 'initial';
    elements.gamewindow.setAttribute('src', path);
    elements.gamewindow.style.display = 'initial';
}

function closeGame() {
    var elements;

    try {
        elements = getElements(gameButtonIds.concat(['button_closegame', 'button_fullscreengame', 'gamewindow']));
    } catch (error) {
        console.error('Cannot close the game:', error);
        return;
    }

    elements.button_closegame.style.display = 'none';
    elements.button_fullscreengame.style.display = 'none';
    for (let id of gameButtonIds) elements[id].style.display = 'initial';
    elements.gamewindow.style.display = 'none';
    elements.gamewindow.removeAttribute('src');
}

function fullscreenGame() {
    var gameWindow = document.getElementById('gamewindow');

    if (!gameWindow) {
        console.error('Cannot enter fullscreen: #gamewindow element not found.');
        return;
    }

    var request = gameWindow.requestFullscreen();

    if (request && typeof request.catch === 'function') {
        request.catch(error => {
            console.error('Failed to enter fullscreen:', error);
        });
    }
}
