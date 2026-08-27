var games = [
    {name: "Flappy Bird", path: "games/flappybird/index.html"}
];

var navButtons = ['button', 'button1', 'button2', 'button3'];
var gameButtons = ['button_closegame', 'button_fullscreengame'];

for (let item of games) {
    let a = appendItem("gameslist", {
        tag: "a",
        className: "gamebutton",
        labelTag: "gamebutton",
        labelClassName: "gamebutton",
        text: item.name
    });
    if (!a) continue;
    a.href = "#";
    a.onclick = function(e) {
        if (e.target == a || e.target.tagName != "A") {
            e.preventDefault();
            loadGame(item.path)
        }
    }
}

function loadGame(path) {
    var gameWindow = byId('gamewindow');
    setDisplay(navButtons, 'none');
    setDisplay(gameButtons, 'initial');
    gameWindow.setAttribute('src', path);
    gameWindow.style.display = 'initial';
}

function closeGame() {
    var gameWindow = byId('gamewindow');
    setDisplay(gameButtons, 'none');
    setDisplay(navButtons, 'initial');
    gameWindow.style.display = 'none';
    gameWindow.removeAttribute('src');
}

function fullscreenGame() {
    byId('gamewindow').requestFullscreen();
}
