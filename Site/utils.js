function byId(id) {
    return document.getElementById(id);
}

function setDisplay(ids, value) {
    for (let id of [].concat(ids)) {
        let el = byId(id);
        if (el) el.style.display = value;
    }
}

function togglePanel(id) {
    let el = byId(id);
    if (!el) return;
    setDisplay(id, el.style.display == "initial" ? "none" : "initial");
}

function appendItem(containerId, { tag, className, labelTag, labelClassName, text }) {
    let container = byId(containerId);
    if (!container) return null;
    let item = document.createElement(tag);
    item.className = className;
    let label = document.createElement(labelTag);
    if (labelClassName) label.className = labelClassName;
    label.textContent = text;
    item.appendChild(label);
    container.appendChild(item);
    return item;
}

function proxyNavigate(encodedUrl) {
    window.location.href = __uv$config.prefix + encodedUrl;
}
