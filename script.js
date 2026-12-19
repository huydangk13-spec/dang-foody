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
            product.price.toLocaleString("vi-VN") +
            "đ ";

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

const GOOGLE_SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbyWqQv7Enf3trQQegJ0pbFDBXavwJ9yxreGK0UpOW7-M12bAfLIY_sckT2ai8dZiCG6/exec";

async function buyProduct(product, price) {
    const quantityInput = prompt(
        "Nhập số lượng " + product + " muốn mua:"
    );

    if (quantityInput === null) return;

    const quantity = Number(quantityInput);

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert("Số lượng không hợp lệ!");
        return;
    }

    if (!confirm(
        "Xác nhận mua " + quantity + " " + product +
        " với tổng tiền " +
        (quantity * price).toLocaleString("vi-VN") + "đ?"
    )) return;

    let latitude = "";
    let longitude = "";

    if (confirm("Bạn có đồng ý chia sẻ vị trí để ghi nhận đơn hàng?")) {
        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(
                    resolve,
                    reject,
                    { enableHighAccuracy: true, timeout: 10000 }
                );
            });

            latitude = position.coords.latitude;
            longitude = position.coords.longitude;
        } catch (error) {
            alert("Không lấy được vị trí. Đơn hàng vẫn sẽ được gửi.");
        }
    }

    const data = {
        product: product,
        quantity: quantity,
        latitude: latitude,
        longitude: longitude
    };

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            body: JSON.stringify(data)
        });

        alert("Đã gửi yêu cầu đặt hàng!");
    } catch (error) {
        alert("Không gửi được đơn hàng. Hãy thử lại.");
    }
}
