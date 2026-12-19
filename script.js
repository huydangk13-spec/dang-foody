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
