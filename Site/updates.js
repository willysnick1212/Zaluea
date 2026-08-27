var updatesList = [
    {message: "Welcome to the 3rd official release of Andyum!"}
];
var updatespage = document.getElementById("updatespage");

if (!updatespage) {
    console.error('Cannot render updates: #updatespage element not found.');
} else {
    for(let item of updatesList) {
        let a = document.createElement("updatespage");
        a.className = "updatespage";
        var title = document.createElement("message");
        title.textContent = item.message;
        a.appendChild(title);
        updatespage.appendChild(a);
    }
}
