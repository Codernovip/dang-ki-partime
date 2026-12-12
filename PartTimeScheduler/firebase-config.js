
// Khởi tạo Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDR3B15QtB9wJ3NIL5TaSY2ylDk7Ozadmg",
    authDomain: "dang-ki-partime.firebaseapp.com",
    projectId: "dang-ki-partime",
    storageBucket: "dang-ki-partime.firebasestorage.app",
    messagingSenderId: "907967205279",
    appId: "1:907967205279:web:71e8d2c926ce9b1da9b7aa"
};

// Kiểm tra Firebase đã được khởi tạo chưa
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Kết nối Authentication và Firestore
window.auth = firebase.auth();
window.db = firebase.firestore();

console.log("Firebase đã kết nối thành công!");
