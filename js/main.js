let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
let currentPhotoBase64 = '';
let currentEditId = null; 

const nameRegex = /^[\p{L}\s]{2,50}$/u; 
const phoneRegex = /^(010|011|012|015)\d{8}$/; 
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

document.getElementById('photoInput').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader(); 
        reader.onload = function(event) {
            currentPhotoBase64 = event.target.result; 
            const preview = document.getElementById('photoPreview');
            preview.style.backgroundImage = `url(${currentPhotoBase64})`;
            preview.style.backgroundSize = 'cover';
            preview.style.backgroundPosition = 'center';
            document.getElementById('defaultIcon').style.display = 'none';
        };
        reader.readAsDataURL(file); 
    }
});

function validateInput(inputElement, regex, errorElementId) {
    const errorElement = document.getElementById(errorElementId);
    const value = inputElement.value.trim();

    if (inputElement.id === 'emailInput' && value === '') {
        inputElement.classList.remove('is-invalid');
        errorElement.classList.add('d-none');
        return true;
    }
    if (regex.test(value)) {
        inputElement.classList.remove('is-invalid');
        errorElement.classList.add('d-none');
        return true;
    } else {
        inputElement.classList.add('is-invalid');
        errorElement.classList.remove('d-none');
        return false;
    }
}

document.getElementById('nameInput').addEventListener('input', function() { validateInput(this, nameRegex, 'nameError'); });
document.getElementById('phoneInput').addEventListener('input', function() { validateInput(this, phoneRegex, 'phoneError'); });
document.getElementById('emailInput').addEventListener('input', function() { validateInput(this, emailRegex, 'emailError'); });

const addModalBtn = document.querySelector('[data-bs-target="#addContactModal"]');
if (addModalBtn) {
    addModalBtn.addEventListener('click', function() {
        currentEditId = null; 
        document.getElementById('contactForm').reset();
        document.getElementById('addContactModalLabel').innerText = 'Add New Contact';
        
        currentPhotoBase64 = '';
        document.getElementById('photoPreview').style.backgroundImage = '';
        document.getElementById('defaultIcon').style.display = 'block';
        
        document.querySelectorAll('.custom-input').forEach(input => input.classList.remove('is-invalid'));
        document.querySelectorAll('small.text-danger').forEach(error => error.classList.add('d-none'));
    });
}

document.getElementById('saveContactBtn').addEventListener('click', function() {
    const isNameValid = validateInput(document.getElementById('nameInput'), nameRegex, 'nameError');
    const isPhoneValid = validateInput(document.getElementById('phoneInput'), phoneRegex, 'phoneError');
    const isEmailValid = validateInput(document.getElementById('emailInput'), emailRegex, 'emailError');

    if (!isNameValid || !isPhoneValid || !isEmailValid) {
        Swal.fire({ icon: 'error', title: 'Oops...', text: 'Please check the form and fix the errors.', confirmButtonColor: '#5e34f8' });
        return; 
    }

    const newContact = {
        id: currentEditId ? currentEditId : Date.now(),
        name: document.getElementById('nameInput').value.trim(),
        phone: document.getElementById('phoneInput').value.trim(),
        email: document.getElementById('emailInput').value.trim(),
        address: document.getElementById('addressInput').value.trim(),
        group: document.getElementById('groupInput').value,
        notes: document.getElementById('notesInput').value.trim(),
        isFavorite: document.getElementById('favCheck').checked,
        isEmergency: document.getElementById('emergencyCheck').checked,
        photo: currentPhotoBase64
    };

    if (currentEditId !== null) {
        for (let i = 0; i < contacts.length; i++) {
            if (contacts[i].id === currentEditId) {
                contacts[i] = newContact;
                break;
            }
        }
        Swal.fire({ title: 'Updated!', text: 'Contact has been updated successfully.', icon: 'success', showConfirmButton: false, timer: 1500 });
    } else {
        contacts.push(newContact);
        Swal.fire({ title: 'Added!', text: 'Contact has been added successfully.', icon: 'success', showConfirmButton: false, timer: 1500 });
    }

    localStorage.setItem('contacts', JSON.stringify(contacts));
    
    const modalElement = document.getElementById('addContactModal');
    const modalInstance = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
    modalInstance.hide();
    
    renderAll();
});

function editContact(id) {
    let contactToEdit = null;
    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contactToEdit = contacts[i];
            break;
        }
    }
    
    if (contactToEdit) {
        currentEditId = id;
        document.getElementById('addContactModalLabel').innerText = 'Edit Contact';
        
        document.getElementById('nameInput').value = contactToEdit.name;
        document.getElementById('phoneInput').value = contactToEdit.phone;
        document.getElementById('emailInput').value = contactToEdit.email;
        document.getElementById('addressInput').value = contactToEdit.address;
        document.getElementById('groupInput').value = contactToEdit.group !== "Select a group" ? contactToEdit.group : '';
        document.getElementById('notesInput').value = contactToEdit.notes;
        document.getElementById('favCheck').checked = contactToEdit.isFavorite;
        document.getElementById('emergencyCheck').checked = contactToEdit.isEmergency;

        currentPhotoBase64 = contactToEdit.photo;
        if (currentPhotoBase64) {
            document.getElementById('photoPreview').style.backgroundImage = `url(${currentPhotoBase64})`;
            document.getElementById('defaultIcon').style.display = 'none';
        } else {
            document.getElementById('photoPreview').style.backgroundImage = '';
            document.getElementById('defaultIcon').style.display = 'block';
        }

        document.querySelectorAll('.custom-input').forEach(input => input.classList.remove('is-invalid'));
        document.querySelectorAll('small.text-danger').forEach(error => error.classList.add('d-none'));

        const modalElement = document.getElementById('addContactModal');
        const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);
        modalInstance.show();
    }
}

function deleteContact(id, name) {
    Swal.fire({
        title: 'Delete Contact?',
        text: `Are you sure you want to delete ${name}? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            let newContactsArray = [];
            for (let i = 0; i < contacts.length; i++) {
                if (contacts[i].id !== id) {
                    newContactsArray.push(contacts[i]);
                }
            }
            contacts = newContactsArray;
            localStorage.setItem('contacts', JSON.stringify(contacts));
            renderAll();
            
            Swal.fire({ title: 'Deleted!', text: 'Contact has been deleted.', icon: 'success', showConfirmButton: false, timer: 1500 });
        }
    });
}

function toggleFav(id) {
    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].isFavorite = !contacts[i].isFavorite;
            break;
        }
    }
    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderAll();
}

function toggleEmerg(id) {
    for (let i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].isEmergency = !contacts[i].isEmergency;
            break;
        }
    }
    localStorage.setItem('contacts', JSON.stringify(contacts));
    renderAll();
}

const avatarColors = ['#20c997', '#0dcaf0', '#0d6efd', '#6f42c1', '#d63384'];

function getAvatar(contact, index) {
    if (contact.photo) {
        return `<img src="${contact.photo}" class="rounded-4 shadow-sm" width="50" height="50" style="object-fit: cover;">`;
    } else {
        const initial = contact.name.charAt(0).toUpperCase();
        const bgColor = avatarColors[index % avatarColors.length]; 
        return `<div class="rounded-4 d-flex justify-content-center align-items-center text-white fw-bold fs-5 shadow-sm" style="width: 50px; height: 50px; background-color: ${bgColor};">${initial}</div>`;
    }
}

function getGroupBadge(group) {
    if (!group || group === "Select a group") return '';
    
    let colorClass = 'bg-secondary-subtle text-secondary';
    if (group === 'Family') colorClass = 'bg-primary-subtle text-primary';
    else if (group === 'Friends') colorClass = 'bg-success-subtle text-success';
    else if (group === 'Work') colorClass = 'bg-dark-subtle text-dark';
    else if (group === 'School') colorClass = 'bg-warning-subtle text-warning';
    
    return `<span class="badge badge-custom ${colorClass} rounded-pill border">${group}</span>`;
}

function renderAll() {
    const mainContainer = document.getElementById('contactsContainer');
    const favContainer = document.getElementById('favContainer');
    const emContainer = document.getElementById('emContainer');
    const searchValue = document.getElementById('searchInput').value.toLowerCase();

    mainContainer.innerHTML = '';
    favContainer.innerHTML = '';
    emContainer.innerHTML = '';

    let total = 0, favCount = 0, emCount = 0;
    let hasResults = false;
    let hasFavs = false;
    let hasEm = false;

    let mainCardsHTML = '<div class="row">';

    for (let i = 0; i < contacts.length; i++) {
        const c = contacts[i];
        total++;
        if (c.isFavorite) favCount++;
        if (c.isEmergency) emCount++;

        if (c.name.toLowerCase().includes(searchValue) || c.phone.includes(searchValue) || c.email.toLowerCase().includes(searchValue)) {
            hasResults = true;
            
            mainCardsHTML += `
                <div class="col-12 col-sm-6 mb-3"> 
                    <div class="card border-0 shadow-sm rounded-4 h-100 contact-card p-1">
                        <div class="card-body p-3 d-flex flex-column">
                            
                            <div class="d-flex align-items-center mb-3">
                                <div class="position-relative me-3">
                                    ${getAvatar(c, i)}
                                    ${c.isFavorite ? '<span class="position-absolute top-0 start-100 translate-middle avatar-badge bg-warning rounded-circle"><i class="fa-solid fa-star text-white" style="font-size: 8px;"></i></span>' : ''}
                                    ${c.isEmergency ? '<span class="position-absolute bottom-0 start-0 translate-middle avatar-badge bg-danger rounded-circle"><i class="fa-solid fa-heart text-white" style="font-size: 8px;"></i></span>' : ''}
                                </div>
                                
                                <div>
                                    <h6 class="mb-0 fw-bold text-dark">${c.name}</h6>
                                    <small class="text-muted" style="font-size: 0.8rem;"><i class="fa-solid fa-phone text-primary me-1"></i>${c.phone}</small>
                                </div>
                            </div>

                            <div class="mb-3 ps-1">
                                ${c.email ? `<div class="text-muted mb-1" style="font-size: 0.8rem;"><i class="fa-solid fa-envelope text-purple me-2"></i>${c.email}</div>` : ''}
                                ${c.address ? `<div class="text-muted" style="font-size: 0.8rem;"><i class="fa-solid fa-location-dot text-success me-2"></i>${c.address}</div>` : ''}
                            </div>
                            
                            <div class="mb-3 ps-1 d-flex gap-2 flex-wrap">
                                ${getGroupBadge(c.group)}
                                ${c.isEmergency ? `<span class="badge badge-custom bg-danger-subtle text-danger border rounded-pill"><i class="fa-solid fa-heart me-1"></i> Emergency</span>` : ''}
                            </div>
                            
                            <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                                <div class="d-flex gap-2">
                                    <a href="tel:${c.phone}" class="btn-action-square bg-success-subtle text-success"><i class="fa-solid fa-phone" style="font-size: 0.85rem;"></i></a>
                                    ${c.email ? `<a href="mailto:${c.email}" class="btn-action-square text-purple" style="background-color: #f3e8ff;"><i class="fa-solid fa-envelope" style="font-size: 0.85rem;"></i></a>` : ''}
                                </div>
                                <div class="d-flex gap-2 align-items-center fs-6">
                                    <span class="icon-box ${c.isFavorite ? 'icon-active-fav' : 'icon-inactive'}" onclick="toggleFav(${c.id})">
                                        <i class="${c.isFavorite ? 'fa-solid' : 'fa-regular text-muted'} fa-star"></i>
                                    </span>
                                    <span class="icon-box ${c.isEmergency ? 'icon-active-em' : 'icon-inactive'}" onclick="toggleEmerg(${c.id})">
                                        <i class="${c.isEmergency ? 'fa-solid' : 'fa-regular text-muted'} fa-heart"></i>
                                    </span>
                                    <span class="icon-box icon-inactive" onclick="editContact(${c.id})">
                                        <i class="fa-solid fa-pen text-muted"></i>
                                    </span>
                                    <span class="icon-box icon-inactive hover-danger" onclick="deleteContact(${c.id}, '${c.name}')">
                                        <i class="fa-solid fa-trash text-muted"></i>
                                    </span>
                                </div>
                            </div>
                            
                        </div>
                    </div>
                </div>
            `;
        }

        if (c.isFavorite) {
            hasFavs = true;
            favContainer.innerHTML += `
                <div class="bg-white rounded-3 p-2 border mb-2 d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        ${c.photo ? `<img src="${c.photo}" class="rounded me-2" width="30" height="30" style="object-fit: cover;">` : `<div class="rounded d-flex justify-content-center align-items-center fw-bold me-2 text-white" style="width: 30px; height: 30px; font-size: 0.8rem; background-color: ${avatarColors[i % avatarColors.length]};">${c.name.charAt(0).toUpperCase()}</div>`}
                        <div>
                            <div class="fw-bold fs-sm lh-1">${c.name}</div>
                            <small class="text-muted" style="font-size: 10px;">${c.phone}</small>
                        </div>
                    </div>
                    <a href="tel:${c.phone}" class="btn btn-sm bg-success-subtle text-success p-1 rounded"><i class="fa-solid fa-phone" style="font-size: 0.7rem;"></i></a>
                </div>
            `;
        }

        if (c.isEmergency) {
            hasEm = true;
            emContainer.innerHTML += `
                <div class="bg-white rounded-3 p-2 border mb-2 d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        ${c.photo ? `<img src="${c.photo}" class="rounded me-2" width="30" height="30" style="object-fit: cover;">` : `<div class="rounded d-flex justify-content-center align-items-center fw-bold me-2 text-white" style="width: 30px; height: 30px; font-size: 0.8rem; background-color: ${avatarColors[i % avatarColors.length]};">${c.name.charAt(0).toUpperCase()}</div>`}
                        <div>
                            <div class="fw-bold fs-sm lh-1">${c.name}</div>
                            <small class="text-muted" style="font-size: 10px;">${c.phone}</small>
                        </div>
                    </div>
                    <a href="tel:${c.phone}" class="btn btn-sm bg-danger-subtle text-danger p-1 rounded"><i class="fa-solid fa-phone" style="font-size: 0.7rem;"></i></a>
                </div>
            `;
        }
    }

    mainCardsHTML += '</div>';

    document.getElementById('totalCount').innerText = total;
    document.getElementById('favCount').innerText = favCount;
    document.getElementById('emCount').innerText = emCount;

    const subtitleElement = document.querySelector('p.text-muted.fs-sm.mb-3');
    if(subtitleElement && subtitleElement.innerText.includes('Manage')) {
        subtitleElement.innerText = `Manage and organize your ${total} contacts`;
    }

    if (!hasResults) {
        mainContainer.innerHTML = `
            <div class="text-center text-muted mt-5">
                <div class="bg-white rounded-4 shadow-sm p-5 border">
                    <div class="bg-light rounded-circle d-inline-flex justify-content-center align-items-center mb-3" style="width: 60px; height: 60px;">
                        <i class="fa-solid fa-address-book fs-3 text-secondary"></i>
                    </div>
                    <h6 class="fw-bold">No contacts found</h6>
                    <small>Click "Add Contact" to get started</small>
                </div>
            </div>`;
    } else {
        mainContainer.innerHTML = mainCardsHTML;
    }

    if (!hasFavs) {
        favContainer.innerHTML = `<div class="bg-white rounded-3 p-3 text-center text-muted fs-sm border">No favorites yet</div>`;
    }
    if (!hasEm) {
        emContainer.innerHTML = `<div class="bg-white rounded-3 p-3 text-center text-muted fs-sm border">No emergency contacts</div>`;
    }
}

renderAll();