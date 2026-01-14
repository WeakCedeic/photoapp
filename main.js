// main.js

// Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyDrNoIdwtFoMeqOQn1knMvtjO-9h0qzHzc",
    authDomain: "backla-ce88a.firebaseapp.com",
    projectId: "backla-ce88a",
    databaseURL: "https://backla-ce88a-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const database = firebase.database();

// Registration
function register() {
    const email = document.getElementById('regEmail').value;
    const pass = document.getElementById('regPassword').value;
    auth.createUserWithEmailAndPassword(email, pass)
        .then(() => alert('Registration successful!'))
        .catch(err => alert(err.message));
}

// Login
function login() {
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPassword').value;
    auth.signInWithEmailAndPassword(email, pass)
        .then(() => {
            document.getElementById('authDiv').classList.add('hidden');
            document.getElementById('mainDiv').classList.remove('hidden');
            loadPhotos();
        })
        .catch(err => alert(err.message));
}

// Logout
function logout() {
    auth.signOut().then(() => {
        document.getElementById('mainDiv').classList.add('hidden');
        document.getElementById('authDiv').classList.remove('hidden');
    });
}

// Upload photo as Base64
function uploadPhoto() {
    const file = document.getElementById('photoInput').files[0];
    if (!file) return alert("Choose a photo first!");

    const reader = new FileReader();
    reader.onload = function() {
        const base64 = reader.result;
        const userId = auth.currentUser.uid;
        const photoKey = database.ref('photos/' + userId).push().key;
        database.ref('photos/' + userId + '/' + photoKey).set({ data: base64 });
        loadPhotos();
    };
    reader.readAsDataURL(file);
}

// Load photos
function loadPhotos() {
    const userId = auth.currentUser.uid;
    const gallery = document.getElementById('photoGallery');
    gallery.innerHTML = '';
    database.ref('photos/' + userId).once('value').then(snapshot => {
        snapshot.forEach(child => {
            const img = document.createElement('img');
            img.src = child.val().data;
            img.onclick = () => deletePhoto(userId, child.key);
            gallery.appendChild(img);
        });
    });
}

// Delete photo
function deletePhoto(userId, key) {
    if (!confirm("Delete this photo?")) return;
    database.ref('photos/' + userId + '/' + key).remove();
    loadPhotos();
}

// Keep user logged in
auth.onAuthStateChanged(user => {
    if (user) {
        document.getElementById('authDiv').classList.add('hidden');
        document.getElementById('mainDiv').classList.remove('hidden');
        loadPhotos();
    }
});