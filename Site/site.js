function settings() {
    togglePanel("settings");
}

function updates() {
    togglePanel("updates");
}

if (localStorage.getItem("title")) {
    document.title = localStorage.getItem("title");
}

function titleSet(text) {
    if (text != "") {
        document.title = text;
        localStorage.setItem("title", text);
    }

    else {
        localStorage.removeItem("title");
        document.title = "Zaluea";
    }
}

function iconSet(url) {
    let icon = document.querySelector("link[rel~='icon']");
    if (url != "" && icon) icon.href = url;
}

function reset() {
    localStorage.removeItem('title');
    window.location.href = "";
}
