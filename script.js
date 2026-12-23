
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithRedirect,
    getRedirectResult,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// 1. FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyDLoVeYu_3LdfiRgzHGHDqYo3RBsUoJSk4",
    authDomain: "dang-foody.firebaseapp.com",
    projectId: "dang-foody",
    storageBucket: "dang-foody.firebasestorage.app",
    messagingSenderId: "793370259134",
    appId: "1:793370259134:web:529c58bc77555faa93f8ef",
    measurementId: "G-LV5FGW2C58"
};

// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// 3. ACCOUNT ELEMENTS
const loginArea = document.getElementById("login-area");
const profileArea = document.getElementById("profile-area");
const loginButton = document.getElementById("google-login");
const logoutButton = document.getElementById("logout-button");
const profileForm = document.getElementById("profile-form");

const profileName = document.getElementById("profile-name");
const profilePhone = document.getElementById("profile-phone");
const profileAddress = document.getElementById("profile-address");
const userInfo = document.getElementById("user-info");

let currentUser = null;
let currentProfile = null;

// 4. GOOGLE LOGIN
loginButton.addEventListener("click", async () => {
    try {
        await signInWithRedirect(auth, provider);
    } catch (error) {
        console.error(error);
        alert("Không thể đăng nhập Google: " + error.message);
    }
});

// Check redirect result
getRedirectResult(auth).catch(error => {
    console.error("Login error:", error);
    alert("Đăng nhập thất bại. Vui lòng thử lại.");
});

// 5. CHECK LOGIN STATUS
onAuthStateChanged(auth, async user => {
    currentUser = user;

    if (!user) {
        currentProfile = null;
        loginArea.hidden = false;
        profileArea.hidden = true;
        return;
    }

    loginArea.hidden = true;
    profileArea.hidden = false;

    userInfo.textContent =
        "Tài khoản: " + (user.displayName || user.email);

    profileName.value = user.displayName || "";

    await loadProfile(user);
});

// 6. LOAD USER PROFILE
async function loadProfile(user) {
    try {
        const profileRef = doc(db, "users", user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            currentProfile = profileSnap.data();

            profileName.value = currentProfile.name || "";
            profilePhone.value = currentProfile.phone || "";
            profileAddress.value = currentProfile.address || "";

            if (currentProfile.profileCompleted === true) {
                userInfo.textContent =
                    "Xin chào, " + currentProfile.name +
                    " (" + user.email + ")";

                userInfo.textContent +=
                    " - Hồ sơ đã hoàn thiện.";
            }
        } else {
            currentProfile = null;

            userInfo.textContent =
                "Chào mừng bạn! Hãy hoàn thiện hồ sơ.";
        }
    } catch (error) {
        console.error(error);
        alert("Không tải được hồ sơ. Hãy kiểm tra kết nối và quyền Firestore.");
    }
}

// 7. SAVE PROFILE
profileForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        alert("Bạn cần đăng nhập trước.");
        return;
    }

    const name = profileName.value.trim();
    const phone = profilePhone.value.trim();
    const address = profileAddress.value.trim();

    if (!name || !phone || !address) {
        alert("Vui lòng điền đầy đủ thông tin.");
        return;
    }

    if (!/^0\d{9}$/.test(phone)) {
        alert("Số điện thoại cần có 10 chữ số và bắt đầu bằng 0.");
        return;
    }

    try {
        const profileRef = doc(db, "users", currentUser.uid);

        await setDoc(profileRef, {
            uid: currentUser.uid,
            name: name,
            email: currentUser.email,
            phone: phone,
            address: address,
            photoURL: currentUser.photoURL || "",
            profileCompleted: true,
            updatedAt: serverTimestamp()
        }, { merge: true });

        currentProfile = {
            name,
            email: currentUser.email,
            phone,
            address,
            profileCompleted: true
        };

        userInfo.textContent =
            "Xin chào, " + name + " - Hồ sơ đã hoàn thiện.";

        alert("Đã lưu hồ sơ thành công!");

    } catch (error) {
        console.error(error);
        alert("Không lưu được hồ sơ. Hãy kiểm tra Firestore Rules.");
    }
});

// 8. LOGOUT
logoutButton.addEventListener("click", async () => {
    try {
        await signOut(auth);
        alert("Bạn đã đăng xuất.");
    } catch (error) {
        alert("Đăng xuất thất bại.");
        console.error(error);
    }
});

// 9. SHOPPING CART
let cart = [];

function addCart(name, price) {
    cart.push({
        name: name,
        price: price
    });

    renderCart();
}

function renderCart() {
    const items = document.getElementById("cart-items");
    const totalElement = document.getElementById("total");

    items.innerHTML = "";

    let total = 0;

    cart.forEach((product, index) => {
        total += product.price;

        const item = document.createElement("p");

        item.textContent =
            product.name + " - " +
            product.price.toLocaleString("vi-VN") + "đ ";

        const removeButton = document.createElement("button");

        removeButton.textContent = "Xóa";

        removeButton.onclick = function() {
            cart.splice(index, 1);
            renderCart();
        };

        item.appendChild(removeButton);
        items.appendChild(item);
    });

    if (cart.length === 0) {
        items.textContent = "Chưa có sản phẩm.";
    }

    totalElement.textContent =
        "Tổng tiền: " + total.toLocaleString("vi-VN") + "đ";
}

// 10. GOOGLE APPS SCRIPT
const GOOGLE_SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbyWqQv7Enf3trQQegJ0pbFDBXavwJ9yxreGK0UpOW7-M12bAfLIY_sckT2ai8dZiCG6/exec";

// 11. BUY PRODUCT
async function buyProduct(product, price) {

    if (!currentUser || !currentProfile ||
        currentProfile.profileCompleted !== true) {
        alert("Bạn cần đăng nhập và hoàn thiện hồ sơ trước khi mua hàng.");
        document.getElementById("account").scrollIntoView({
            behavior: "smooth"
        });
        return;
    }

    const quantityInput = prompt(
        "Nhập số lượng " + product + " muốn mua (tối đa 12):"
    );

    if (quantityInput === null) return;

    const quantity = Number(quantityInput);

    if (!Number.isInteger(quantity) ||
        quantity < 1 || quantity > 12) {
        alert("Số lượng phải từ 1 đến 12.");
        return;
    }

    let position;

    try {
        position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }
            );
        });
    } catch (error) {
        alert("Không lấy được vị trí. Bạn cần cấp quyền vị trí để đặt hàng.");
        return;
    }

    const data = {
        uid: currentUser.uid,
        name: currentProfile.name,
        email: currentUser.email,
        phone: currentProfile.phone,
        address: currentProfile.address,
        product: product,
        quantity: quantity,
        total: quantity * price,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
    };

    if (!confirm(
        "Xác nhận mua " + quantity + " " + product +
        " với tổng tiền " +
        (quantity * price).toLocaleString("vi-VN") + "đ?"
    )) return;

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            body: JSON.stringify(data)
        });

        alert("Đã gửi yêu cầu đặt hàng!");

    } catch (error) {
        console.error(error);
        alert("Không gửi được đơn hàng. Hãy thử lại.");
    }
}

// Make functions available to HTML onclick
window.addCart = addCart;
window.buyProduct = buyProduct;
