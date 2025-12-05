// ----------------------
// LOCAL STORAGE HELPERS
// ----------------------
function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function load(key, defaultValue = null) {
    return JSON.parse(localStorage.getItem(key)) || defaultValue;
}

// ----------------------
// INITIAL DATA
// ----------------------
let film = load("film", {
    title: "MATTRAM Film",
    tagline: "Film by SANJEEV",
    poster: ""
});

let castList = load("castList", []);
let photoList = load("photoList", []);
let locationList = load("locationList", []);
let story = load("story", { text: "", file: "" });

// ----------------------
// PAGE SWITCHING
// ----------------------
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.dataset.page;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page).classList.add('active');

        document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
        link.classList.add('active');

        refreshAll();
    });
});

// ----------------------
// REFRESH UI
// ----------------------
function refreshAll() {
    updateFilmHeader();
    updateDashboard();
    loadCast();
    loadGallery();
    loadLocations();
    loadStory();
}

// ----------------------
// UPDATE HEADER + DASHBOARD
// ----------------------
function updateFilmHeader() {
    document.getElementById("mainFilmTitle").innerText = film.title;
    document.getElementById("filmTagline").innerText = film.tagline;
    if (film.poster) document.getElementById("mainFilmPoster").src = film.poster;

    document.getElementById("dashboardTitle").innerText = film.title;
    document.getElementById("dashboardTagline").innerText = film.tagline;
    if (film.poster) document.getElementById("dashboardPoster").src = film.poster;
}

function updateDashboard() {
    document.getElementById("totalCast").innerText = castList.length;
    document.getElementById("totalPhotos").innerText = photoList.length;
    document.getElementById("totalLocations").innerText = locationList.length;
}

// ----------------------
// CAST CRUD
// ----------------------
function loadCast() {
    const grid = document.getElementById("castGrid");
    grid.innerHTML = "";

    if (castList.length === 0) {
        grid.innerHTML = `<p>No cast members yet.</p>`;
        return;
    }

    castList.forEach((c, index) => {
        grid.innerHTML += `
            <div class="card">
                <img class="card-image small" src="${c.photo}">
                <div class="card-body">
                    <h3>${c.name}</h3>
                    <p><b>Role:</b> ${c.role}</p>
                    <p><b>Age:</b> ${c.age}</p>
                    <button class="btn btn-primary" onclick="editCast(${index})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteCast(${index})">Delete</button>
                </div>
            </div>
        `;
    });
}

function deleteCast(i) {
    castList.splice(i, 1);
    save("castList", castList);
    refreshAll();
}

window.editCast = function(i) {
    const c = castList[i];
    openCastModal(i, c);
};

// ----------------------
// GALLERY CRUD
// ----------------------
function loadGallery() {
    const grid = document.getElementById("galleryGrid");
    grid.innerHTML = "";

    if (photoList.length === 0) {
        grid.innerHTML = `<p>No photos yet.</p>`;
        return;
    }

    photoList.forEach((p, index) => {
        grid.innerHTML += `
            <div class="card">
                <img class="card-image" src="${p.url}">
                <div class="card-body">
                    <h3>${p.title}</h3>
                    <button class="btn btn-primary" onclick="editPhoto(${index})">Edit</button>
                    <button class="btn btn-danger" onclick="deletePhoto(${index})">Delete</button>
                </div>
            </div>
        `;
    });
}

window.editPhoto = function(i) {
    const p = photoList[i];
    openPhotoModal(i, p);
};

function deletePhoto(i) {
    photoList.splice(i, 1);
    save("photoList", photoList);
    refreshAll();
}

// ----------------------
// LOCATIONS CRUD
// ----------------------
function loadLocations() {
    const grid = document.getElementById("locationsGrid");
    grid.innerHTML = "";

    if (locationList.length === 0) {
        grid.innerHTML = `<p>No locations yet.</p>`;
        return;
    }

    locationList.forEach((l, index) => {
        grid.innerHTML += `
            <div class="card">
                <img class="card-image" src="${l.image}">
                <div class="card-body">
                    <h3>${l.name}</h3>
                    <p><b>City:</b> ${l.city}</p>
                    <p><b>Country:</b> ${l.country}</p>
                    <button class="btn btn-primary" onclick="editLocation(${index})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteLocation(${index})">Delete</button>
                </div>
            </div>
        `;
    });
}

window.editLocation = i => openLocationModal(i, locationList[i]);

function deleteLocation(i) {
    locationList.splice(i, 1);
    save("locationList", locationList);
    refreshAll();
}

// ----------------------
// STORY
// ----------------------
function loadStory() {
    const content = document.getElementById("storyContent");

    if (story.file) {
        content.innerHTML = `
            <p><a href="${story.file}" target="_blank">View Uploaded File</a></p>
            <p>${story.text}</p>
        `;
    } else {
        content.innerHTML = `<p>${story.text || "No story yet."}</p>`;
    }
}

// ----------------------
// ADD / EDIT MODALS
// ----------------------
document.getElementById("addCastBtn").onclick = () => openCastModal();
document.getElementById("addPhotoBtn").onclick = () => openPhotoModal();
document.getElementById("addLocationBtn").onclick = () => openLocationModal();
document.getElementById("editFilmBtn").onclick = () => openFilmModal();
document.getElementById("editStoryBtn").onclick = () => openStoryModal();

// ----------------------
// MODAL GENERATORS
// ----------------------
function openFilmModal() {
    showModal(`
        <h2>Edit Film</h2>
        <input id="filmTitleInput" value="${film.title}">
        <input id="filmTaglineInput" value="${film.tagline}">
        <input type="file" id="filmPoster">
        <button onclick="saveFilm()">Save</button>
    `);
}

window.saveFilm = function() {
    const title = document.getElementById("filmTitleInput").value;
    const tagline = document.getElementById("filmTaglineInput").value;
    const file = document.getElementById("filmPoster").files[0];

    film.title = title;
    film.tagline = tagline;

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            film.poster = reader.result;
            save("film", film);
            refreshAll();
            closeModal();
        };
        reader.readAsDataURL(file);
    } else {
        save("film", film);
        refreshAll();
        closeModal();
    }
};

function openCastModal(index = null, data = null) {
    showModal(`
        <h2>${index === null ? "Add Cast" : "Edit Cast"}</h2>
        <input id="castName" placeholder="Name" value="${data?.name || ""}">
        <input id="castRole" placeholder="Role" value="${data?.role || ""}">
        <input id="castAge" placeholder="Age" value="${data?.age || ""}">
        <input type="file" id="castPhoto">
        <button onclick="saveCast(${index})">Save</button>
    `);
}

window.saveCast = function(index) {
    const name = document.getElementById("castName").value;
    const role = document.getElementById("castRole").value;
    const age = document.getElementById("castAge").value;
    const file = document.getElementById("castPhoto").files[0];

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            const obj = { name, role, age, photo: reader.result };
            if (index === null) castList.push(obj);
            else castList[index] = obj;
            save("castList", castList);
            refreshAll();
            closeModal();
        };
        reader.readAsDataURL(file);
    } else {
        const obj = { name, role, age, photo: castList[index]?.photo || "" };
        if (index === null) castList.push(obj);
        else castList[index] = obj;
        save("castList", castList);
        refreshAll();
        closeModal();
    }
};

function openPhotoModal(index = null, data = null) {
    showModal(`
        <h2>${index === null ? "Add Photo" : "Edit Photo"}</h2>
        <input id="photoTitle" placeholder="Title" value="${data?.title || ""}">
        <input type="file" id="photoFile">
        <button onclick="savePhoto(${index})">Save</button>
    `);
}

window.savePhoto = function(index) {
    const title = document.getElementById("photoTitle").value;
    const file = document.getElementById("photoFile").files[0];

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            const obj = { title, url: reader.result };
            if (index === null) photoList.push(obj);
            else photoList[index] = obj;
            save("photoList", photoList);
            refreshAll();
            closeModal();
        };
        reader.readAsDataURL(file);
    } else {
        const obj = { title, url: photoList[index]?.url || "" };
        if (index === null) photoList.push(obj);
        else photoList[index] = obj;
        save("photoList", photoList);
        refreshAll();
        closeModal();
    }
};

function openLocationModal(index = null, data = null) {
    showModal(`
        <h2>${index === null ? "Add Location" : "Edit Location"}</h2>
        <input id="locName" placeholder="Location Name" value="${data?.name || ""}">
        <input id="locCity" placeholder="City" value="${data?.city || ""}">
        <input id="locCountry" placeholder="Country" value="${data?.country || ""}">
        <input type="file" id="locImage">
        <button onclick="saveLocation(${index})">Save</button>
    `);
}

window.saveLocation = function(index) {
    const name = document.getElementById("locName").value;
    const city = document.getElementById("locCity").value;
    const country = document.getElementById("locCountry").value;
    const file = document.getElementById("locImage").files[0];

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            const obj = { name, city, country, image: reader.result };
            if (index === null) locationList.push(obj);
            else locationList[index] = obj;
            save("locationList", locationList);
            refreshAll();
            closeModal();
        };
        reader.readAsDataURL(file);
    } else {
        const obj = { name, city, country, image: locationList[index]?.image || "" };
        if (index === null) locationList.push(obj);
        else locationList[index] = obj;
        save("locationList", locationList);
        refreshAll();
        closeModal();
    }
};

function openStoryModal() {
    showModal(`
        <h2>Edit Story</h2>
        <textarea id="storyText" rows="8">${story.text}</textarea>
        <input type="file" id="storyFile">
        <button onclick="saveStory()">Save</button>
    `);
}

window.saveStory = function() {
    const text = document.getElementById("storyText").value;
    const file = document.getElementById("storyFile").files[0];

    story.text = text;

    if (file) {
        const reader = new FileReader();
        reader.onload = () => {
            story.file = reader.result;
            save("story", story);
            refreshAll();
            closeModal();
        };
        reader.readAsDataURL(file);
    } else {
        save("story", story);
        refreshAll();
        closeModal();
    }
};

// ----------------------
// GENERIC MODAL
// ----------------------
function showModal(html) {
    document.getElementById("modalsContainer").innerHTML = `
        <div class="modal active" id="modalBox">
            <div class="modal-content">
                <span class="close" onclick="closeModal()">&times;</span>
                ${html}
            </div>
        </div>
    `;
}

window.closeModal = function() {
    document.getElementById("modalsContainer").innerHTML = "";
};

// ----------------------
// START
// ----------------------
refreshAll();
