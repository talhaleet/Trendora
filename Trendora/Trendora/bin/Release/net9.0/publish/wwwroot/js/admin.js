// Admin Products Management JavaScript
document.addEventListener('DOMContentLoaded', function () {
    initializeAdminProducts();
});

function initializeAdminProducts() {
    console.log('Initializing admin products...');
    showForm('addForm');
    setupEventListeners();
    highlightActiveLink();
}

function setupEventListeners() {
    console.log('Setting up event listeners...');

    // Edit buttons for products
    document.addEventListener('click', function (e) {
        const editBtn = e.target.closest('.edit-btn');
        if (editBtn) {
            console.log('Edit button clicked');
            handleEditButtonClick(editBtn);
        }
    });

    // Sidebar links
    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            if (this.getAttribute('href') !== '/') {
                e.preventDefault();
                highlightActiveLink(this);
            }
        });
    });
}

function highlightActiveLink(clickedLink = null) {
    const links = document.querySelectorAll('.sidebar a');
    links.forEach(link => {
        link.classList.remove('active');
    });

    if (clickedLink) {
        clickedLink.classList.add('active');
    } else {
        // Highlight the first link by default
        const firstLink = document.querySelector('.sidebar a');
        if (firstLink) {
            firstLink.classList.add('active');
        }
    }
}

function handleEditButtonClick(button) {
    console.log('Handling edit button click');
    const productData = extractProductData(button);
    if (!productData) {
        showNotification('Error: Could not load product data', 'error');
        return;
    }
    editProduct(productData);
}

function extractProductData(button) {
    try {
        console.log('Extracting product data from button:', button);
        return {
            productId: button.getAttribute('data-product-id'),
            name: button.getAttribute('data-name'),
            categoryName: button.getAttribute('data-category'),
            brand: button.getAttribute('data-brand'),
            price: parseFloat(button.getAttribute('data-price')) || 0,
            originalPrice: parseFloat(button.getAttribute('data-original-price')) || 0,
            color: button.getAttribute('data-color'),
            gender: button.getAttribute('data-gender'),
            rating: parseFloat(button.getAttribute('data-rating')) || 0,
            quantity: parseInt(button.getAttribute('data-quantity')) || 0,
            size: button.getAttribute('data-size'),
            isNew: button.getAttribute('data-isnew') === 'true',
            isSale: button.getAttribute('data-issale') === 'true',
            description: button.getAttribute('data-description'),
            imagePath: button.getAttribute('data-image')
        };
    } catch (error) {
        console.error('Error extracting product data:', error);
        return null;
    }
}

function showForm(formId) {
    console.log('Showing form:', formId);

    // Hide all form sections
    const formSections = document.querySelectorAll('.form-section');
    console.log('Found form sections:', formSections.length);

    formSections.forEach(form => {
        form.style.display = 'none';
        form.classList.remove('active');
    });

    // Show the target form
    const targetForm = document.getElementById(formId);
    if (targetForm) {
        targetForm.style.display = 'block';
        targetForm.classList.add('active');
        targetForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        console.log('Form shown successfully');
    } else {
        console.error('Target form not found:', formId);
    }
}

function editProduct(product) {
    try {
        console.log('Editing product:', product);

        // Populate form fields
        const fields = {
            'editProductId': product.productId,
            'editName': product.name,
            'editCategoryName': product.categoryName,
            'editBrand': product.brand,
            'editPrice': product.price,
            'editOriginalPrice': product.originalPrice,
            'editColor': product.color,
            'editGender': product.gender,
            'editRating': product.rating,
            'editQuantity': product.quantity,
            'editSize': product.size,
            'editDescription': product.description,
            'editIsNew': product.isNew ? 'true' : 'false',
            'editIsSale': product.isSale ? 'true' : 'false'
        };

        // Set all field values
        for (const [fieldId, value] of Object.entries(fields)) {
            const field = document.getElementById(fieldId);
            if (field) {
                field.value = value;
                console.log(`Set ${fieldId} to:`, value);
            } else {
                console.warn(`Field not found: ${fieldId}`);
            }
        }

        // Update image preview
        updateImagePreview(product.imagePath);

        // Show the update form
        showForm('updateForm');

        showNotification('Product loaded for editing', 'success');

    } catch (error) {
        console.error('Error loading product for editing:', error);
        showNotification('Error loading product data', 'error');
    }
}

function updateImagePreview(imagePath) {
    const imgDiv = document.getElementById('currentImage');
    if (!imgDiv) {
        console.warn('currentImage element not found');
        return;
    }

    console.log('Updating image preview with path:', imagePath);

    if (imagePath && imagePath.trim() !== '') {
        imgDiv.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${imagePath}" width="80" height="80" class="rounded me-3 border" 
                     onerror="this.style.display='none'" alt="Current product image">
                <div>
                    <span class="text-muted d-block">Current Image</span>
                    <small class="text-info">Upload new image to replace</small>
                </div>
            </div>
        `;
    } else {
        imgDiv.innerHTML = `
            <div class="text-center py-2 border rounded bg-light">
                <span class="text-muted">No image available</span>
            </div>
        `;
    }
}

// ORDER STATUS MANAGEMENT FUNCTIONS
function updateOrderStatus(orderId, status) {
    console.log(`Updating order ${orderId} to status: ${status}`);

    if (confirm(`Are you sure you want to update order #${orderId} status to "${status}"?`)) {
        updateOrderStatusInUI(orderId, status);
        showNotification(`Order #${orderId} status updated to: ${status}`, 'success');
    }
}

function updateOrderStatusInUI(orderId, status) {
    const rows = document.querySelectorAll('#ordersSection tbody tr');
    rows.forEach(row => {
        const orderIdCell = row.cells[0];
        if (orderIdCell && orderIdCell.textContent.includes(orderId.toString())) {
            const statusCell = row.cells[4];
            if (statusCell) {
                const badge = statusCell.querySelector('.badge');
                if (badge) {
                    badge.textContent = status;
                    badge.className = 'badge ' + getStatusBadgeClass(status);
                }
            }
        }
    });
}

function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
        case 'pending': return 'bg-warning';
        case 'shipped': return 'bg-info';
        case 'delivered': return 'bg-success';
        case 'canceled': return 'bg-danger';
        default: return 'bg-secondary';
    }
}

function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.admin-notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `admin-notification alert alert-${getAlertClass(type)} alert-dismissible fade show`;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: '9999',
        minWidth: '300px'
    });

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function getAlertClass(type) {
    const alertClasses = {
        error: 'danger',
        success: 'success',
        warning: 'warning',
        info: 'info'
    };
    return alertClasses[type] || 'info';
}

// Customer functions
function viewCustomer(customerId) {
    alert(`Viewing customer #${customerId}`);
}

function deleteCustomer(customerId) {
    if (confirm(`Are you sure you want to delete customer #${customerId}?`)) {
        showNotification(`Customer #${customerId} deleted successfully`, 'success');
    }
}

function confirmDelete(button) {
    return confirm('Are you sure you want to delete this product? This action cannot be undone.');
}