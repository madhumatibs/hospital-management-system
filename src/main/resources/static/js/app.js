'use strict';

// Use relative /api/v1 when served by Spring Boot on any port,
// or fallback to http://localhost:8085/api/v1 if opened via file:// or Live Server.
const isStaticDevServer = window.location.protocol === 'file:'
    || ['5500', '5501'].includes(window.location.port);
const API = isStaticDevServer
    ? 'http://localhost:8085/api/v1'
    : '/api/v1';

const MEDICAL_SPECIALIZATIONS = [
    'Cardiology',
    'Dermatology',
    'Emergency Medicine',
    'Endocrinology',
    'ENT (Otolaryngology)',
    'Gastroenterology',
    'General Medicine',
    'General Surgery',
    'Gynecology & Obstetrics',
    'Nephrology',
    'Neurology',
    'Oncology',
    'Ophthalmology',
    'Orthopedics',
    'Pediatrics',
    'Psychiatry',
    'Pulmonology',
    'Radiology',
    'Urology'
];

const APPOINTMENT_REASONS = [
    'General Consultation',
    'Follow-up Visit',
    'Routine Checkup',
    'Diagnostic / Lab Review',
    'Vaccination / Immunization',
    'Emergency Consultation',
    'Post-Surgery Review',
    'Prescription Renewal',
    'Other'
];

const modules = {
	patients: {
	    title: 'Patients',
	    endpoint: 'patients',
	    icon: 'people',
	    fields: [
	        ['patientName', 'Patient Name', 'text'],
	        ['age', 'Age', 'number'],
	        ['gender', 'Gender', 'radio:Male,Female,Other'],
	        ['admissionDate', 'Admission Date', 'date'],
	        ['ailment', 'Ailment', 'select:Cardiology,Dermatology,Diabetes,Fever,General Checkup,Heart Disease,Hypertension,Orthopedic Problem,Respiratory Problem'],
	        
	    ]
	},

    doctors: {
        title: 'Doctors',
        endpoint: 'doctors',
        icon: 'person-badge',
        fields: [
            ['doctorName', 'Doctor Name', 'text'],
            ['specialization', 'Specialization', 'select-specialization'],
            ['departmentId', 'Department Name', 'select-department'],
            ['phoneNumber', 'Phone Number', 'text'],
            ['email', 'Email', 'email'],
            ['availabilityStatus', 'Availability',
                'select:Available,Unavailable,On Leave']
        ]
    },

    departments: {
        title: 'Departments',
        endpoint: 'departments',
        icon: 'building',
        fields: [
            ['departmentName', 'Department Name', 'text'],
            ['description', 'Description', 'textarea'],
            ['departmentContact', 'Department Contact', 'text']
        ]
    },

    appointments: {
        title: 'Appointments',
        endpoint: 'appointments',
        icon: 'calendar',
        fields: [
            ['patientId', 'Patient Name', 'select-patient'],
            ['doctorId', 'Doctor Name', 'select-doctor-filtered'],
            ['appointmentDate', 'Date', 'date'],
            ['appointmentTime', 'Time', 'time'],
            ['reason', 'Reason', 'select-reason'],
            ['status', 'Status',
                'select:SCHEDULED,COMPLETED,CANCELLED']
        ]
    },

    rooms: {
        title: 'Rooms & Beds',
        endpoint: 'rooms',
        icon: 'hospital',
        fields: [
            ['roomNumber', 'Room Number', 'text'],
            ['roomType', 'Room Type',
                'select:General Ward,Private Room,Semi-Private Room,ICU'],
            ['totalBeds', 'Total Beds', 'number'],
            ['availableBeds', 'Available Beds', 'number'],
            ['roomStatus', 'Room Status',
                'select:AVAILABLE,FULL,MAINTENANCE']
        ]
    },

    'medical-records': {
        title: 'Medical Records',
        endpoint: 'medical-records',
        icon: 'file-medical',
        fields: [
            ['patientId', 'Patient Name', 'select-patient'],
            ['doctorId', 'Doctor Name', 'select-doctor'],
            ['diagnosis', 'Diagnosis', 'text'],
            ['treatment', 'Treatment', 'text'],
            ['medicalNotes', 'Medical Notes', 'textarea'],
            ['recordDate', 'Record Date', 'date']
        ]
    },

    'room-allocations': {
        title: 'Room Allocations',
        endpoint: 'room-allocations',
        icon: 'door-open',
        fields: [
            ['patientId', 'Patient Name', 'select-patient'],
            ['roomId', 'Room Number', 'select-room'],
            ['bedNumber', 'Bed Number', 'number'],
            ['admissionDate', 'Admission Date', 'date'],
            ['releaseDate', 'Release Date', 'date']
        ],
        editFields: [
            ['releaseDate', 'Release Date', 'date']
        ]
    }
};

let currentModule = 'dashboard';
let editingId = null;
let modal;
let currentRows = [];

// Cached lookup lists from backend
let lookupCache = {
    patients: [],
    doctors: [],
    departments: [],
    rooms: []
};

const content = document.getElementById('content');


// ======================================
// COMMON UTILITIES
// ======================================

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}


async function api(path, options = {}) {

    const response = await fetch(`${API}${path}`, {
        headers: {
            'Content-Type': 'application/json'
        },
        ...options
    });

    if (response.status === 204) {
        return null;
    }

    const responseText = await response.text();

    let data;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = responseText;
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            `Request failed (${response.status})`
        );
    }

    return data;
}


async function loadLookupData(resources = []) {

    const uniqueResources = [...new Set(resources)];

    const results = await Promise.all(
        uniqueResources.map(async resource => {
            const data = await api(`/${resource}`);
            return [resource, Array.isArray(data) ? data : []];
        })
    );

    results.forEach(([resource, list]) => {
        lookupCache[resource] = list;
    });
}


function resolveDisplayValue(moduleName, key, rawValue) {

    if (rawValue === null || rawValue === undefined || rawValue === '') {
        return '-';
    }

    if (key === 'departmentId') {
        const dept = lookupCache.departments.find(
            d => String(d.departmentId) === String(rawValue)
        );
        return dept ? `${dept.departmentName} (#${rawValue})` : rawValue;
    }

    if (key === 'patientId') {
        const patient = lookupCache.patients.find(
            p => String(p.patientId) === String(rawValue)
        );
        return patient ? `${patient.patientName} (#${rawValue})` : rawValue;
    }

    if (key === 'doctorId') {
        const doctor = lookupCache.doctors.find(
            d => String(d.doctorId) === String(rawValue)
        );
        return doctor ? `${doctor.doctorName} (#${rawValue})` : rawValue;
    }

    if (key === 'roomId') {
        const room = lookupCache.rooms.find(
            r => String(r.roomId) === String(rawValue)
        );
        return room
            ? `Room ${room.roomNumber} (${room.roomType})`
            : rawValue;
    }

    return rawValue;
}


// ======================================
// NAVIGATION
// ======================================

function switchModule(name) {

    currentModule = name;

    document.querySelectorAll('.nav-item').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.module === name
        );
    });

    const label =
        name === 'dashboard'
            ? 'Dashboard'
            : name === 'reports'
                ? 'Reports'
                : modules[name]?.title || name;

    document.getElementById('crumb').textContent = label;

    document.getElementById('pageTitle').textContent =
        name === 'dashboard' ? 'Dashboard Overview' : label;

    if (name === 'dashboard') {
        renderDashboard();
    } else if (name === 'reports') {
        renderReports();
    } else {
        renderTable(name);
    }
}


// ======================================
// DASHBOARD
// ======================================

async function renderDashboard() {

    content.innerHTML = `
        <div class="welcome">
            <div>
                <h2>Welcome back, Administrator 👋</h2>
                <p>Here’s what’s happening across your hospital today.</p>
            </div>

            <button class="btn btn-primary"
                onclick="switchModule('appointments')">
                <i class="bi bi-calendar-plus"></i>
                View appointments
            </button>
        </div>

        <div class="cards" id="statsCards"></div>

        <div class="content-grid">

            <div class="panel">
                <div class="panel-head">
                    <h3>Recent Patients</h3>
                    <button class="btn btn-sm btn-light"
                        onclick="switchModule('patients')">
                        View all
                    </button>
                </div>

                <div id="recentPatients"></div>
            </div>

            <div class="panel">
                <div class="panel-head">
                    <h3>Today's Appointments</h3>
                    <button class="btn btn-sm btn-light"
                        onclick="switchModule('appointments')">
                        View all
                    </button>
                </div>

                <div id="todayAppointments"></div>
            </div>

        </div>
    `;

    try {

        const dashboard = await api('/reports/dashboard');

        const items = [
            ['Total Patients', dashboard.totalPatients, 'bi-people'],
            ['Total Doctors', dashboard.totalDoctors, 'bi-person-badge'],
            ['Departments', dashboard.totalDepartments, 'bi-building'],
            ['Appointments', dashboard.totalAppointments, 'bi-calendar-check'],
            ['Available Beds', dashboard.availableBeds, 'bi-hospital'],
            ["Today's Appointments", dashboard.todayAppointments, 'bi-calendar-day']
        ];

        document.getElementById('statsCards').innerHTML =
            items.map(item => `
                <div class="stat-card">
                    <span class="icon">
                        <i class="bi ${item[2]}"></i>
                    </span>

                    <div class="label">${item[0]}</div>
                    <div class="value">${item[1] ?? 0}</div>
                </div>
            `).join('');

        document.getElementById('recentPatients').innerHTML =
            tableMini(
                dashboard.recentPatients,
                ['patientName', 'ailment', 'assignedDoctor']
            );

        document.getElementById('todayAppointments').innerHTML =
            tableMini(
                dashboard.todayAppointmentList,
                ['patientId', 'doctorId', 'appointmentTime', 'status']
            );

    } catch (error) {
        showError(error.message);
    }
}


function tableMini(rows, columns) {

    if (!rows?.length) {
        return `<div class="empty">No records available yet.</div>`;
    }

    return `
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        ${columns.map(column => `
                            <th>${column.replace(/([A-Z])/g, ' $1')}</th>
                        `).join('')}
                    </tr>
                </thead>

                <tbody>
                    ${rows.map(row => `
                        <tr>
                            ${columns.map(column => `
                                <td>${esc(row[column])}</td>
                            `).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}


// ======================================
// TABLE MANAGEMENT
// ======================================

function getModuleDependencies(name) {

    return {
        patients: ['doctors'],
        doctors: ['departments'],
        appointments: ['patients', 'doctors'],
        'medical-records': ['patients', 'doctors'],
        'room-allocations': ['patients', 'rooms']
    }[name] || [];
}


async function renderTable(name) {

    const module = modules[name];

    if (!module) {
        content.innerHTML =
            '<div class="panel">Module not configured.</div>';
        return;
    }

    content.innerHTML = `
        <div class="welcome">
            <div>
                <h2>${module.title}</h2>
                <p>Manage and maintain ${module.title.toLowerCase()} records.</p>
            </div>

            <button class="btn btn-primary"
                onclick="openCreate('${name}')">
                <i class="bi bi-plus-lg"></i>
                Add ${name === 'patients' ? 'Patient'
                    : name === 'doctors' ? 'Doctor'
                    : name === 'departments' ? 'Department'
                    : name === 'appointments' ? 'Appointment'
                    : name === 'rooms' ? 'Room' : 'Record'}
            </button>
        </div>

        <div class="panel">
            <div class="panel-head">
                <h3>All ${module.title}</h3>

                <input id="searchTable"
                    class="form-control search-box"
                    placeholder="Search records..."
                    oninput="filterRows()">
            </div>

            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            ${module.fields.map(field => `
                                <th>${field[1]}</th>
                            `).join('')}
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="tableRows"></tbody>
                </table>
            </div>

            <div id="tableEmpty" class="empty d-none">
                No matching records found.
            </div>
        </div>
    `;

    try {

        const dependencies = getModuleDependencies(name);

        const [data] = await Promise.all([
            api(`/${module.endpoint}`),
            dependencies.length ? loadLookupData(dependencies) : Promise.resolve()
        ]);

        currentRows = Array.isArray(data) ? data : [];
        window._rows = currentRows;

        drawRows(name, currentRows);

    } catch (error) {
        showError(error.message);
    }
}


function idField(name) {

    return {
        patients: 'patientId',
        doctors: 'doctorId',
        departments: 'departmentId',
        appointments: 'appointmentId',
        rooms: 'roomId',
        'medical-records': 'recordId',
        'room-allocations': 'allocationId'
    }[name];
}



function drawRows(name, rows) {
    const module = modules[name];
    const tbody = document.getElementById('tableRows');

    if (!tbody) return;

    const idKey = idField(name);

    tbody.innerHTML = rows.map(row => `
        <tr>
            ${module.fields.map(field => `
                <td>${esc(resolveDisplayValue(name, field[0], row[field[0]]))}</td>
            `).join('')}

            <td class="text-nowrap">
                <button class="btn btn-sm btn-light me-1"
                    onclick="openEdit('${name}', ${row[idKey]})"
                    title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>

                <button class="btn btn-sm btn-light text-danger me-1"
                    onclick="removeRecord('${name}', ${row[idKey]})"
                    title="Delete">
                    <i class="bi bi-trash"></i>
                </button>

                ${name === 'medical-records' ? `
                    <button class="btn btn-sm btn-primary"
                        onclick="printMedicalReport(${row[idKey]})"
                        title="Print Medical Report">
                        <i class="bi bi-printer"></i>
                        Print
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');

    document.getElementById('tableEmpty')
        .classList.toggle('d-none', rows.length > 0);
}


function filterRows() {

    const searchInput = document.getElementById('searchTable');

    if (!searchInput) return;

    const query = searchInput.value.toLowerCase();

    const module = modules[currentModule];

    const filteredRows = (window._rows || []).filter(row => {

        const rawMatch = Object.values(row).some(value =>
            String(value ?? '').toLowerCase().includes(query)
        );

        if (rawMatch) return true;

        // Also match resolved dropdown labels (patient/doctor/department/room names)
        return (module?.fields || []).some(([key]) =>
            String(resolveDisplayValue(currentModule, key, row[key]))
                .toLowerCase()
                .includes(query)
        );
    });

    drawRows(currentModule, filteredRows);
}


// ======================================
// OPEN CREATE / EDIT FORMS
// ======================================

function openCreate(name) {

    editingId = null;

    buildForm(name, {});
}


function openEdit(name, id) {

    const row = (window._rows || []).find(
        record => record[idField(name)] === id
    );

    if (!row) {
        alert('Record not found');
        return;
    }

    editingId = id;

    buildForm(name, row);
}


// ======================================
// BUILD FORM
// ======================================

async function buildForm(name, row = {}) {

    const module = modules[name];

    if (!module) return;

    const form = document.getElementById('entityForm');

    const fields = editingId && module.editFields
        ? module.editFields
        : module.fields;

    document.getElementById('modalTitle').textContent =
        `${editingId ? 'Edit' : 'Add'} ${module.title}`;

    // Show loading state in modal while fetching dropdown dependencies
    const dependencies = getModuleDependencies(name);

    if (dependencies.length > 0) {

        form.innerHTML = `
            <div class="col-12 text-center py-4">
                <div class="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                <span>Loading form options...</span>
            </div>
        `;

        modal.show();

        try {
            await loadLookupData(dependencies);
        } catch (error) {
            modal.hide();
            alert('Unable to load required dropdown data: ' + error.message);
            return;
        }
    }

    // FIND EXISTING DOCTOR WHEN EDITING PATIENT OR APPOINTMENT

    let selectedPatientDoctor = null;

    if (name === 'patients' && row.assignedDoctor) {
        selectedPatientDoctor = lookupCache.doctors.find(doctor =>
            doctor.doctorName?.trim().toLowerCase() ===
            String(row.assignedDoctor).trim().toLowerCase()
        );
    }

    let selectedAppointmentDoctor = null;

    if (name === 'appointments' && row.doctorId !== undefined && row.doctorId !== null) {
        selectedAppointmentDoctor = lookupCache.doctors.find(doctor =>
            String(doctor.doctorId) === String(row.doctorId)
        );
    }

    // GENERATE FORM FIELDS

    let formHtml = '';

    // Show context summary when editing Room Allocation (since only releaseDate is editable)
    if (name === 'room-allocations' && editingId) {

        const patientLabel = resolveDisplayValue(name, 'patientId', row.patientId);
        const roomLabel = resolveDisplayValue(name, 'roomId', row.roomId);

        formHtml += `
            <div class="col-12">
                <div class="alert alert-light border mb-1">
                    <strong>Patient:</strong> ${esc(patientLabel)} &nbsp;|&nbsp;
                    <strong>Room:</strong> ${esc(roomLabel)} &nbsp;|&nbsp;
                    <strong>Bed:</strong> ${esc(row.bedNumber)} &nbsp;|&nbsp;
                    <strong>Admitted:</strong> ${esc(row.admissionDate)}
                </div>
            </div>
        `;
    }

    formHtml += fields.map(([key, label, type]) => {

        // Assigned doctor for Patients uses cascading specialization + doctor dropdowns below
        if (name === 'patients' && key === 'assignedDoctor') {
            return '';
        }

        // Filtered doctor for Appointments uses cascading specialization + doctor dropdowns below
        if (name === 'appointments' && key === 'doctorId') {
            return '';
        }

        // Available beds are managed by the backend
        if (name === 'rooms' && key === 'availableBeds') {
            return `
                <div class="col-12">
                    <div class="alert alert-info mb-0">
                        Available beds are automatically managed
                        based on room allocations.
                    </div>
                </div>
            `;
        }

        const value = row[key] ?? '';

        const optional =
            name === 'room-allocations' && key === 'releaseDate';

        let input = '';

        if (type.startsWith('select:')) {

            const options = type.split(':')[1].split(',');

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    ${optional ? '' : 'required'}>

                    <option value="">Select ${esc(label)}</option>

                    ${options.map(option => `
                        <option value="${esc(option)}"
                            ${String(value) === String(option) ? 'selected' : ''}>
                            ${esc(option)}
                        </option>
                    `).join('')}

                </select>
            `;
			} else if (type.startsWith('radio:')) {
			    const options = type.substring(6).split(',');

			    input = `
			        <div class="d-flex gap-3">
			            ${options.map(option => `
			                <div class="form-check">
			                    <input
			                        class="form-check-input"
			                        type="radio"
			                        name="${key}"
			                        id="field-${key}-${option}"
			                        value="${option}"
			                        ${String(value) === option ? 'checked' : ''}
			                        required>
			                    <label
			                        class="form-check-label"
			                        for="field-${key}-${option}">
			                        ${option}
			                    </label>
			                </div>
			            `).join('')}
			        </div>
			    `;

        } else if (type === 'select-specialization') {

            const specList = [...MEDICAL_SPECIALIZATIONS];

            if (value && !specList.some(s => s.toLowerCase() === String(value).toLowerCase())) {
                specList.unshift(String(value));
            }

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required>

                    <option value="">Select Specialization</option>

                    ${specList.map(spec => `
                        <option value="${esc(spec)}"
                            ${String(value).toLowerCase() === spec.toLowerCase() ? 'selected' : ''}>
                            ${esc(spec)}
                        </option>
                    `).join('')}

                </select>
            `;

        } else if (type === 'select-department') {

            const departments = lookupCache.departments;
            const isEmpty = departments.length === 0;

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required
                    ${isEmpty ? 'disabled' : ''}>

                    <option value="">
                        ${isEmpty ? 'No departments available (add a department first)' : 'Select Department'}
                    </option>

                    ${departments.map(dept => `
                        <option value="${esc(dept.departmentId)}"
                            ${String(value) === String(dept.departmentId) ? 'selected' : ''}>
                            ${esc(dept.departmentName)}
                        </option>
                    `).join('')}

                </select>
            `;

        } else if (type === 'select-patient') {

            const patients = lookupCache.patients;
            const isEmpty = patients.length === 0;

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required
                    ${isEmpty ? 'disabled' : ''}>

                    <option value="">
                        ${isEmpty ? 'No patients available (add a patient first)' : 'Select Patient'}
                    </option>

                    ${patients.map(patient => `
                        <option value="${esc(patient.patientId)}"
                            ${String(value) === String(patient.patientId) ? 'selected' : ''}>
                            ${esc(patient.patientName)} (ID: ${esc(patient.patientId)})
                        </option>
                    `).join('')}

                </select>
            `;

        } else if (type === 'select-doctor') {

            const doctors = lookupCache.doctors;
            const isEmpty = doctors.length === 0;

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required
                    ${isEmpty ? 'disabled' : ''}>

                    <option value="">
                        ${isEmpty ? 'No doctors available (add a doctor first)' : 'Select Doctor'}
                    </option>

                    ${doctors.map(doctor => `
                        <option value="${esc(doctor.doctorId)}"
                            ${String(value) === String(doctor.doctorId) ? 'selected' : ''}>
                            ${esc(doctor.doctorName)} — ${esc(doctor.specialization || 'General')}
                        </option>
                    `).join('')}

                </select>
            `;

        } else if (type === 'select-room') {

            const rooms = lookupCache.rooms;
            const isEmpty = rooms.length === 0;

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required
                    ${isEmpty ? 'disabled' : ''}>

                    <option value="">
                        ${isEmpty ? 'No rooms available (add a room first)' : 'Select Room'}
                    </option>

                    ${rooms.map(room => {
                        const availText = room.availableBeds !== undefined && room.availableBeds !== null
                            ? `, ${room.availableBeds} beds free`
                            : '';
                        return `
                            <option value="${esc(room.roomId)}"
                                ${String(value) === String(room.roomId) ? 'selected' : ''}>
                                Room ${esc(room.roomNumber)} — ${esc(room.roomType)} (${esc(room.roomStatus)}${esc(availText)})
                            </option>
                        `;
                    }).join('')}

                </select>
            `;

        } else if (type === 'select-reason') {

            const trimmedValue = String(value).trim();
            const isKnownReason = APPOINTMENT_REASONS
                .filter(r => r !== 'Other')
                .some(r => r.toLowerCase() === trimmedValue.toLowerCase());

            const isOtherSelected = trimmedValue !== '' && !isKnownReason;

            input = `
                <select class="form-select"
                    id="field-${key}"
                    name="${key}"
                    required>

                    <option value="">Select Reason</option>

                    ${APPOINTMENT_REASONS.map(reasonOption => {
                        const isSelected = reasonOption === 'Other'
                            ? isOtherSelected
                            : reasonOption.toLowerCase() === trimmedValue.toLowerCase();

                        return `
                            <option value="${esc(reasonOption)}"
                                ${isSelected ? 'selected' : ''}>
                                ${esc(reasonOption)}
                            </option>
                        `;
                    }).join('')}

                </select>

                <input class="form-control mt-2 ${isOtherSelected ? '' : 'd-none'}"
                    id="field-reasonOther"
                    name="reasonOther"
                    type="text"
                    placeholder="Specify appointment reason"
                    value="${isOtherSelected ? esc(trimmedValue) : ''}"
                    ${isOtherSelected ? 'required' : ''}>
            `;

        } else if (type === 'textarea') {

            input = `
                <textarea class="form-control"
                    id="field-${key}"
                    name="${key}"
                    rows="3"
                    ${optional ? '' : 'required'}>${esc(value)}</textarea>
            `;

        } else {

			let extra = '';

			let inputType = type;

			if (key === 'phoneNumber' || key === 'departmentContact') {
			    inputType = 'tel';

			    extra = `
			        inputmode="numeric"
			        pattern="[6-9][0-9]{9}"
			        minlength="10"
			        maxlength="10"
			        title="Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9"
			    `;
			} else if (key === 'age') {
			    extra = 'min="0" max="120"';
			} else if (type === 'number') {
			    extra = 'min="1"';
			}

            input = `
			<input class="form-control"
			    id="field-${key}"
			    name="${key}"
			    type="${inputType}"
			    value="${esc(value)}"
			    ${extra}
			    ${optional ? '' : 'required'}>
            `;
        }

        return `
            <div class="col-md-6">

                <label class="form-label" for="field-${key}">
                    ${esc(label)}
                </label>

                ${input}

            </div>
        `;

    }).join('');

    form.innerHTML = formHtml;

	// Patient name validation: allow only A-Z and a-z
	if (name === 'patients') {
	    const patientNameInput = document.getElementById('field-patientName');

	    if (patientNameInput) {
	        patientNameInput.addEventListener('input', function () {
	            this.value = this.value.replace(/[^a-zA-Z]/g, '');
	        });
	    }
	}

    // ======================================
    // CASCADING SPECIALIZATION -> DOCTOR (PATIENTS & APPOINTMENTS)
    // ======================================

    if (name === 'patients') {

        setupCascadingDoctorDropdown({
            form,
            doctors: lookupCache.doctors,
            selectId: 'doctorSelection',
            selectName: 'doctorSelection',
            label: 'Assigned Doctor',
            initialDoctor: selectedPatientDoctor,
            onlyAvailable: true,
            requireSpecialization: true,
            helperText: 'Only available doctors matching the selected specialization will appear.'
        });
    }

    if (name === 'appointments') {

        setupCascadingDoctorDropdown({
            form,
            doctors: lookupCache.doctors,
            selectId: 'field-doctorId',
            selectName: 'doctorId',
            label: 'Doctor Name',
            initialDoctor: selectedAppointmentDoctor,
            onlyAvailable: false,
            requireSpecialization: false,
            helperText: 'Optionally filter doctors by specialization, or choose from all doctors.'
        });

        // Toggle custom reason input when "Other" is selected
        const reasonSelect = document.getElementById('field-reason');
        const reasonOtherInput = document.getElementById('field-reasonOther');

        if (reasonSelect && reasonOtherInput) {
            reasonSelect.addEventListener('change', () => {
                const isOther = reasonSelect.value === 'Other';
                reasonOtherInput.classList.toggle('d-none', !isOther);
                reasonOtherInput.required = isOther;
                if (!isOther) {
                    reasonOtherInput.value = '';
                } else {
                    reasonOtherInput.focus();
                }
            });
        }
    }

    // SAVE BUTTON (rebind cleanly without duplicate listeners)

    const saveButton = document.getElementById('saveRecord');
    saveButton.disabled = false;
    saveButton.innerHTML = '<i class="bi bi-check-circle"></i> Save Record';
    saveButton.onclick = () => saveRecord(name);

    modal.show();
}


function setupCascadingDoctorDropdown({
    form,
    doctors,
    selectId,
    selectName,
    label,
    initialDoctor,
    onlyAvailable,
    requireSpecialization = true,
    helperText
}) {
    let specializationSelect =
        form.querySelector('#field-ailment');

    if (!specializationSelect) {
        const specializationOptions = [...new Set([
            ...MEDICAL_SPECIALIZATIONS,
            ...doctors
                .map(doctor => doctor.specialization?.trim())
                .filter(Boolean)
        ])].sort((a, b) => a.localeCompare(b));

        const initialSpec = initialDoctor?.specialization?.trim() || '';

        form.insertAdjacentHTML('beforeend', `
            <div class="col-md-6">
                <label class="form-label" for="field-doctorSpecialization">
                    Doctor Specialization
                </label>

                <select class="form-select"
                    id="field-doctorSpecialization"
                    name="doctorSpecialization">
                    <option value="">All Specializations</option>
                    ${specializationOptions.map(spec => `
                        <option value="${esc(spec)}"
                            ${initialSpec.toLowerCase() === spec.toLowerCase() ? 'selected' : ''}>
                            ${esc(spec)}
                        </option>
                    `).join('')}
                </select>
            </div>
        `);

        specializationSelect =
            form.querySelector('#field-doctorSpecialization');
    }

    form.insertAdjacentHTML('beforeend', `
        <div class="col-md-6">
            <label class="form-label" for="${esc(selectId)}">
                ${esc(label)}
            </label>

            <select class="form-select"
                id="${esc(selectId)}"
                name="${esc(selectName)}"
                required
                disabled>
                <option value="">${requireSpecialization ? 'Select an ailment first' : 'Select Doctor'}</option>
            </select>

            <small class="text-muted">
                ${esc(helperText)}
            </small>
        </div>
    `);

    const doctorSelect =
        document.getElementById(selectId);

    let currentPreselectedDoctor = initialDoctor;

    function updateDoctorDropdown() {
        const specialization =
            specializationSelect.value.trim().toLowerCase();

        const matchingDoctors = doctors.filter(doctor => {
            if (specialization) {
                const matchesSpec =
                    doctor.specialization?.trim().toLowerCase()
                    === specialization;

                if (!matchesSpec) {
                    return false;
                }
            } else if (requireSpecialization) {
                return false;
            }

            if (onlyAvailable) {
                return doctor.availabilityStatus
                    ?.trim().toLowerCase() === 'available';
            }

            return true;
        });

        doctorSelect.innerHTML = '';

        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = !specialization && requireSpecialization
            ? 'Select an ailment first'
            : 'Select Doctor';

        doctorSelect.appendChild(defaultOption);

        matchingDoctors.forEach(doctor => {
            const option = document.createElement('option');

            option.value = doctor.doctorId;
            option.textContent = doctor.specialization
                ? `${doctor.doctorName} — ${doctor.specialization}`
                : doctor.doctorName;

            doctorSelect.appendChild(option);
        });

        doctorSelect.disabled = matchingDoctors.length === 0;

        if (matchingDoctors.length === 0 && (specialization || !requireSpecialization)) {
            defaultOption.textContent = doctors.length === 0
                ? 'No doctors available (add a doctor first)'
                : onlyAvailable
                    ? 'No available doctors found'
                    : 'No doctors found for this specialization';
        }

        if (currentPreselectedDoctor && (specialization || !requireSpecialization)) {
            const existingDoctor = matchingDoctors.find(doctor =>
                String(doctor.doctorId) ===
                String(currentPreselectedDoctor.doctorId)
            );

            if (existingDoctor) {
                doctorSelect.value = existingDoctor.doctorId;
            }
        }
    }

    specializationSelect.addEventListener('change', () => {
        currentPreselectedDoctor = null;
        updateDoctorDropdown();
    });

    updateDoctorDropdown();
}
// ======================================
// SAVE RECORD
// ======================================

async function saveRecord(name) {

    const module = modules[name];

    const form = document.getElementById('entityForm');

    const activeFields = editingId && module.editFields
        ? module.editFields
        : module.fields;

    // Validate HTML5 required constraints first
    if (!form.reportValidity()) {
        return;
    }

    const payload = {};

    const numericSelectKeys = new Set([
        'departmentId',
        'patientId',
        'doctorId',
        'roomId'
    ]);

    // COLLECT FORM VALUES

    for (const field of activeFields) {

        const key = field[0];
        const type = field[2];

        // Handled separately for Patients
        if (name === 'patients' && key === 'assignedDoctor') {
            continue;
        }

        // Available beds are controlled by the backend
        if (name === 'rooms' && key === 'availableBeds') {
            continue;
        }

        const element = form.elements[key];

        if (!element) continue;

        let value = element.value;

        if (name === 'appointments' && key === 'reason') {

            if (value === 'Other') {
                const customReason = form.elements['reasonOther']?.value.trim() || '';
                if (!customReason) {
                    alert('Please specify the appointment reason.');
                    return;
                }
                value = customReason;
            }
        }

        if (type === 'number' || numericSelectKeys.has(key)) {
            value = value === '' ? null : Number(value);
        } else {
            value = value === '' ? null : value.trim();
        }

        payload[key] = value;
    }

    // VALIDATE RELATIONAL SELECTIONS

    if (name === 'patients') {

        const doctorId =
            document.getElementById('doctorSelection')?.value;

        const selectedDoctor = lookupCache.doctors.find(doctor =>
            String(doctor.doctorId) === String(doctorId) &&
            doctor.availabilityStatus?.trim().toLowerCase() === 'available'
        );

        if (!selectedDoctor) {
            alert('Please select a specialization and an available doctor.');
            return;
        }

        // Save doctor name in the existing PatientDTO field
        payload.assignedDoctor = selectedDoctor.doctorName;
    }

    if (name === 'doctors' && !payload.departmentId) {
        alert('Please select a valid department.');
        return;
    }

    if (name === 'appointments') {
        if (!payload.patientId) {
            alert('Please select a patient.');
            return;
        }
        if (!payload.doctorId) {
            alert('Please select a specialization and a doctor.');
            return;
        }
    }

    if (name === 'room-allocations' && !editingId) {
        if (!payload.patientId || !payload.roomId) {
            alert('Please select both a patient and a room.');
            return;
        }
    }

    if (name === 'medical-records') {
        if (!payload.patientId || !payload.doctorId) {
            alert('Please select both a patient and a doctor.');
            return;
        }
    }

    // SAVE TO BACKEND

    const saveButton = document.getElementById('saveRecord');
    saveButton.disabled = true;

    try {

        const url =
            `/${module.endpoint}${editingId ? '/' + editingId : ''}`;

        await api(url, {
            method: editingId ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        });

        modal.hide();

        await renderTable(name);

        alert(
            editingId
                ? 'Record updated successfully!'
                : 'Record added successfully!'
        );

    } catch (error) {

        alert(error.message);

    } finally {

        saveButton.disabled = false;
    }
}


// ======================================
// DELETE RECORD
// ======================================

async function removeRecord(name, id) {

    if (!confirm(
        'Delete this record? This action cannot be undone.'
    )) {
        return;
    }

    try {

        await api(`/${modules[name].endpoint}/${id}`, {
            method: 'DELETE'
        });

        renderTable(name);

    } catch (error) {

        alert(error.message);
    }
}


// ======================================
// REPORTS
// ======================================

async function renderReports() {

    content.innerHTML = `
        <div class="welcome">
            <div>
                <h2>Reports & Analytics</h2>
                <p>Overview generated from current database records.</p>
            </div>
        </div>

        <div class="cards" id="reportCards"></div>

        <div class="panel">
            <div class="panel-head">
                <h3>Doctor-wise Patient Counts</h3>

                <button class="btn btn-sm btn-light"
                    onclick="patientReports()">
                    Patient reports
                </button>
            </div>

            <div id="doctorReport"></div>
        </div>

        <div class="panel">
            <div class="panel-head">
                <h3>Department Doctor Counts</h3>
            </div>

            <div id="deptReport"></div>
        </div>
    `;

    try {

        const dashboard = await api('/reports/dashboard');

        const doctorStatistics =
            await api('/reports/doctor-statistics');

        const departmentStatistics =
            await api('/reports/department-statistics');

        document.getElementById('reportCards').innerHTML = [
            ['Patients', dashboard.totalPatients],
            ['Doctors', dashboard.totalDoctors],
            ['Departments', dashboard.totalDepartments],
            ['Appointments', dashboard.totalAppointments],
            ['Beds Available', dashboard.availableBeds]
        ].map(([label, value]) => `
            <div class="stat-card">
                <div class="label">${label}</div>
                <div class="value">${value ?? 0}</div>
            </div>
        `).join('');

        document.getElementById('doctorReport').innerHTML =
            tableMini(
                Object.entries(doctorStatistics).map(
                    ([doctor, count]) => ({ doctor, count })
                ),
                ['doctor', 'count']
            );

        document.getElementById('deptReport').innerHTML =
            tableMini(
                Object.entries(departmentStatistics).map(
                    ([department, count]) => ({ department, count })
                ),
                ['department', 'count']
            );

    } catch (error) {

        showError(error.message);
    }
}


// ======================================
// PATIENT REPORTS
// ======================================

function patientReports() {

    content.innerHTML = `
        <div class="welcome">
            <div>
                <h2>Patient Reports</h2>
                <p>
                    Filter patient records by admission date,
                    ailment or assigned doctor.
                </p>
            </div>
        </div>

        <div class="panel">

            <form id="reportForm" class="row g-3">

                <div class="col-md-3">
                    <label class="form-label">Report Type</label>

                    <select class="form-select" name="type">
                        <option value="admissions">
                            Admission date range
                        </option>
                        <option value="ailment">Ailment</option>
                        <option value="doctor">Assigned doctor</option>
                    </select>
                </div>

                <div class="col-md-3">
                    <label class="form-label">
                        Start date (admissions)
                    </label>

                    <input class="form-control"
                        name="start" type="date">
                </div>

                <div class="col-md-3">
                    <label class="form-label">
                        End date (admissions)
                    </label>

                    <input class="form-control"
                        name="end" type="date">
                </div>

                <div class="col-md-3">
                    <label class="form-label">Search value</label>

                    <input class="form-control"
                        name="value"
                        placeholder="Ailment / doctor name">
                </div>

                <div class="col-12">
                    <button class="btn btn-primary" type="submit">
                        Generate report
                    </button>
                </div>

            </form>
        </div>

        <div class="panel">
            <div class="panel-head">
                <h3>Results</h3>
            </div>

            <div id="reportResults" class="empty">
                Select report filters and generate.
            </div>
        </div>
    `;

    document.getElementById('reportForm').onsubmit =
        async event => {

            event.preventDefault();

            const formData = new FormData(event.target);

            const type = formData.get('type');

            let url;

            if (type === 'admissions') {

                url =
                    `/patients/reports/admissions?start=${formData.get('start')}` +
                    `&end=${formData.get('end')}`;

            } else {

                url =
                    `/patients/reports/${type}?` +
                    `${type === 'ailment' ? 'ailment' : 'doctor'}=` +
                    encodeURIComponent(formData.get('value'));
            }

            try {

                const rows = await api(url);

                const results =
                    document.getElementById('reportResults');

                results.className = '';

                results.innerHTML = tableMini(
                    rows,
                    [
                        'patientId',
                        'patientName',
                        'admissionDate',
                        'ailment',
                        'assignedDoctor'
                    ]
                );

            } catch (error) {

                showError(error.message);
            }
        };
}


// ======================================
// ERROR HANDLING
// ======================================

function showError(message) {

    content.insertAdjacentHTML(
        'afterbegin',
        `
            <div class="alert alert-danger">
                API error: ${esc(message)}.
                Ensure the embedded H2 database is available
                and the Spring Boot backend is running.
            </div>
        `
    );
}


// ======================================
// NAVIGATION EVENT
// ======================================

document.getElementById('nav').addEventListener('click', event => {

    const button = event.target.closest('[data-module]');

    if (button) {
        switchModule(button.dataset.module);
    }
});


// ======================================
// APPLICATION INITIALIZATION
// ======================================

document.addEventListener('DOMContentLoaded', () => {

    modal = new bootstrap.Modal(
        document.getElementById('entityModal')
    );

    switchModule('dashboard');
	
});


function printMedicalReport(recordId) {

    // Find the selected medical record using its ID
    const record = (window._rows || []).find(row =>
        String(row.recordId) === String(recordId)
    );

    if (!record) {
        alert('Medical record not found. Please refresh the Medical Records page.');
        return;
    }

    // Get the patient linked to this medical record
    const patient = lookupCache.patients.find(patient =>
        String(patient.patientId) === String(record.patientId)
    );

    // Get the doctor linked to this medical record
    const doctor = lookupCache.doctors.find(doctor =>
        String(doctor.doctorId) === String(record.doctorId)
    );

    // Dynamic patient and doctor details
    const patientName = patient?.patientName || 'Not available';
    const patientAge = patient?.age ?? 'Not available';
    const patientGender = patient?.gender || 'Not available';
    const patientAilment = patient?.ailment || 'Not available';

    const doctorName = doctor?.doctorName || 'Not available';
    const doctorSpecialization = doctor?.specialization || 'Not available';

    const recordDate = record.recordDate || 'Not available';
    const diagnosis = record.diagnosis || 'Not available';
    const treatment = record.treatment || 'Not available';
    const medicalNotes = record.medicalNotes || 'Not available';

    // Open a new window for the report
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
        alert('Please allow pop-ups to print the medical report.');
        return;
    }

    // Create the report using the selected record's data
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Medical Report - ${esc(patientName)}</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    margin: 35px;
                    color: #222;
                }

                .header {
                    text-align: center;
                    border-bottom: 2px solid #1d4ed8;
                    padding-bottom: 15px;
                    margin-bottom: 25px;
                }

                .header h1 {
                    color: #1d4ed8;
                    margin-bottom: 5px;
                }

                h2 {
                    color: #1d4ed8;
                    font-size: 18px;
                    margin-top: 25px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 10px;
                    text-align: left;
                }

                th {
                    background: #f1f5f9;
                    width: 30%;
                }

                .notes {
                    border: 1px solid #ccc;
                    padding: 12px;
                    min-height: 60px;
                    white-space: pre-wrap;
                }

                .signature {
                    margin-top: 70px;
                    text-align: right;
                }

                .footer {
                    margin-top: 30px;
                    text-align: center;
                    font-size: 12px;
                    color: #666;
                }

                @media print {
                    body {
                        margin: 15mm;
                    }

                    button {
                        display: none;
                    }
                }
            </style>
        </head>

        <body>

            <div class="header">
                <h1>CarePoint Hospital</h1>
                <p>Medical Report</p>
            </div>

            <h2>Patient Information</h2>

            <table>
                <tr>
                    <th>Patient ID</th>
                    <td>${esc(record.patientId)}</td>
                </tr>
                <tr>
                    <th>Patient Name</th>
                    <td>${esc(patientName)}</td>
                </tr>
                <tr>
                    <th>Age</th>
                    <td>${esc(patientAge)}</td>
                </tr>
                <tr>
                    <th>Gender</th>
                    <td>${esc(patientGender)}</td>
                </tr>
                <tr>
                    <th>Ailment</th>
                    <td>${esc(patientAilment)}</td>
                </tr>
            </table>

            <h2>Medical Record Information</h2>

            <table>
                <tr>
                    <th>Record ID</th>
                    <td>${esc(record.recordId)}</td>
                </tr>
                <tr>
                    <th>Record Date</th>
                    <td>${esc(recordDate)}</td>
                </tr>
                <tr>
                    <th>Doctor</th>
                    <td>${esc(doctorName)}</td>
                </tr>
                <tr>
                    <th>Specialization</th>
                    <td>${esc(doctorSpecialization)}</td>
                </tr>
                <tr>
                    <th>Diagnosis</th>
                    <td>${esc(diagnosis)}</td>
                </tr>
                <tr>
                    <th>Treatment</th>
                    <td>${esc(treatment)}</td>
                </tr>
            </table>

            <h2>Medical Notes</h2>

            <div class="notes">${esc(medicalNotes)}</div>

            <div class="signature">
                ___________________________<br>
                Doctor's Signature
            </div>

            <div class="footer">
                This report contains confidential patient information.
            </div>

            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>

        </body>
        </html>
    `);

    printWindow.document.close();
}
