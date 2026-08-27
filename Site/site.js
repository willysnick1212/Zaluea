function toggle(id) {
    var element = document.getElementById(id);

    if (!element) {
        console.error(`Cannot toggle "${id}": element not found.`);
        return;
    }

    if (element.style.display == "initial") {
        element.style.display = "none";
    } else {
        element.style.display = "initial";
    }
}

function settings() {
    toggle("settings");
}

function updates() {
    toggle("updates");
}

var savedTitle = localStorage.getItem("title");

if (savedTitle) {
    document.title = savedTitle;
}

function titleSet(text) {
    if(text != "") {
        document.title = text;
        localStorage.setItem("title", text);
    }
    
    else {
        localStorage.removeItem("title");
        document.title = "Zaluea";
    }
}

function iconSet(text1) {
    var icon = document.querySelector("link[rel='shortcut icon']") || document.querySelector("link[rel='icon']");

    if (!icon) {
        console.error("Cannot set the icon: no icon link element found.");
        return;
    }

    if(text1 != "") {
        icon.href = text1;
    }
}

function reset() {
    localStorage.removeItem('title');
    window.location.href = "";
}
