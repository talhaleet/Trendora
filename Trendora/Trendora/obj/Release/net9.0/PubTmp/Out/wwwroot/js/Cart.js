document.addEventListener('DOMContentLoaded', () => {
    bindCartButtons();
    updateCartCount();
});

function bindCartButtons() {
    document.querySelectorAll('.plus').forEach(b =>
        b.onclick = () => changeQty(b, 1)
    );
    document.querySelectorAll('.minus').forEach(b =>
        b.onclick = () => changeQty(b, -1)
    );
    document.querySelectorAll('.remove-btn').forEach(b =>
        b.onclick = () => removeItem(b)
    );
    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
}

function changeQty(btn, delta) {
    const id = btn.dataset.productId;
    const size = btn.dataset.size || '';
    const color = btn.dataset.color || '';
    const input = document.querySelector(`.quantity-input[data-product-id="${id}"][data-size="${size}"][data-color="${color}"]`);
    let qty = parseInt(input.value) + delta;

    if (qty < 1) {
        removeItem(btn);
        return;
    }

    updateQuantity(id, qty, size, color);
}

function updateQuantity(id, qty, size, color) {
    showLoading();

    // Get anti-forgery token
    const token = document.querySelector('input[name="__RequestVerificationToken"]')?.value;

    fetch('/Cart/UpdateQuantity', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'RequestVerificationToken': token
        },
        body: JSON.stringify({
            productId: parseInt(id),
            quantity: qty,
            size: size,
            color: color
        })
    })
        .then(r => {
            if (!r.ok) throw new Error('Network response was not ok');
            return r.json();
        })
        .then(d => {
            if (!d.success) {
                // Show better notification for stock issues
                showNotification(d.message || 'Failed to update quantity', 'error');
                // Revert to previous value by reloading the UI
                location.reload();
                return;
            }

            // Update UI
            document.querySelector(`.quantity-input[data-product-id="${id}"][data-size="${size}"][data-color="${color}"]`).value = qty;
            document.querySelector(`.item-total[data-product-id="${id}"][data-size="${size}"][data-color="${color}"]`).innerText =
                `$${d.itemTotal.toFixed(2)}`;

            updateSummary(d.cartTotal, d.cartCount);
            showNotification('Quantity updated successfully', 'success');
        })
        .catch(err => {
            console.error('Error:', err);
            showNotification('An error occurred. Please try again.', 'error');
            // Reload to get fresh data
            setTimeout(() => location.reload(), 1500);
        })
        .finally(() => {
            hideLoading();
            updateCartCount();
        });
}

function removeItem(btn) {
    if (!confirm('Are you sure you want to remove this item from your cart?')) return;

    const id = btn.dataset.productId;
    const size = btn.dataset.size || '';
    const color = btn.dataset.color || '';

    showLoading();

    // Get anti-forgery token
    const token = document.querySelector('input[name="__RequestVerificationToken"]')?.value;

    fetch('/Cart/RemoveItem', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'RequestVerificationToken': token
        },
        body: JSON.stringify({
            productId: parseInt(id),
            size: size,
            color: color
        })
    })
        .then(r => {
            if (!r.ok) throw new Error('Network response was not ok');
            return r.json();
        })
        .then(d => {
            if (d.success) {
                // Remove the item from UI
                const itemId = `cartItem_${id}_${size || 'nosize'}_${color || 'nocolor'}`;
                const itemElement = document.getElementById(itemId);
                if (itemElement) {
                    itemElement.remove();
                }

                updateSummary(d.cartTotal, d.cartCount);
                showNotification('Item removed from cart', 'success');

                // If cart is now empty, reload to show empty cart message
                if (d.cartCount === 0) {
                    setTimeout(() => location.reload(), 1000);
                }
            } else {
                showNotification(d.message || 'Failed to remove item', 'error');
            }
        })
        .catch(err => {
            console.error('Error:', err);
            showNotification('An error occurred. Please try again.', 'error');
        })
        .finally(() => {
            hideLoading();
            updateCartCount();
        });
}

function clearCart() {
    if (!confirm('Are you sure you want to clear your entire cart?')) return;

    showLoading();

    // Get anti-forgery token
    const token = document.querySelector('input[name="__RequestVerificationToken"]')?.value;

    fetch('/Cart/Clear', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        }
    })
        .then(r => {
            if (!r.ok) throw new Error('Network response was not ok');
            return r.json();
        })
        .then(d => {
            if (d.success) {
                showNotification('Cart cleared successfully', 'success');
                // Reload to show empty cart
                setTimeout(() => location.reload(), 1000);
            } else {
                showNotification(d.message || 'Failed to clear cart', 'error');
            }
        })
        .catch(err => {
            console.error('Error:', err);
            showNotification('An error occurred. Please try again.', 'error');
        })
        .finally(() => {
            hideLoading();
            updateCartCount();
        });
}

function updateSummary(total, count) {
    document.getElementById('cartTotalItems').innerText = count;
    document.getElementById('cartSubtotal').innerText = total.toFixed(2);
    const tax = total * 0.08;
    document.getElementById('taxAmount').innerText = tax.toFixed(2);
    document.getElementById('cartGrandTotal').innerText = (total + tax + 5).toFixed(2);
}

function updateCartCount() {
    fetch('/Cart/GetCartCount')
        .then(r => r.json())
        .then(d => {
            const el = document.getElementById('cartCount');
            if (el) {
                el.innerText = d.count;
                el.style.display = d.count > 0 ? 'block' : 'none';
            }
        })
        .catch(err => console.error('Error fetching cart count:', err));
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>
                <div>${message}</div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

    // Remove existing notifications
    document.querySelectorAll('.alert.position-fixed').forEach(alert => alert.remove());

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}