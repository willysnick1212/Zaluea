var updatesList = [
    {message: "Welcome to the 3rd official release of Andyum!"}
];

for (let item of updatesList) {
    appendItem("updatespage", {
        tag: "updatespage",
        className: "updatespage",
        labelTag: "message",
        text: item.message
    });
}
