function settings() {
    var settings = document.getElementById("settings")

    if (settings.style.display == "none") {
        settings.style.display = "initial"
    } else if (settings.style.display == "initial") {
        settings.style.display = "none";
    } else {
        settings.style.display = "initial"
    }
}

function updates() {
    var settings = document.getElementById("updates")

    if (settings.style.display == "none") {
        settings.style.display = "initial"
    } else if (settings.style.display == "initial") {
        settings.style.display = "none";
    } else {
        settings.style.display = "initial"
    }
}

const storedTitle = localStorage.getItem("title");
if(storedTitle != null && storedTitle != "") {
    document.title = storedTitle;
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

function iconSet(value) {
    if(value != "") {
        try {
            const url = new URL(value);
            if(url.protocol !== "http:" && url.protocol !== "https:") return;
            const icon = document.querySelector("link[rel= 'shortcut icon']");
            if(icon != null) icon.href = url.href;
        } catch {}
    }
}

function reset() {
    localStorage.removeItem('title');
    window.location.href = "";
}