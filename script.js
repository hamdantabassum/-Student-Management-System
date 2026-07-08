let students = JSON.parse(localStorage.getItem('students')) || [];
let isAdmin = false; // Default: Kisi ko delete button nahi dikhega

const studentForm = document.getElementById('studentForm');
const nameInput = document.getElementById('studentName');
const genderSelect = document.getElementById('studentGender');
const tableBody = document.getElementById('tableBody');
const totalStudentsCount = document.getElementById('totalStudents');
const searchBar = document.getElementById('searchBar');

// Admin Elements
const adminBtn = document.getElementById('adminBtn');
const adminStatus = document.getElementById('adminStatus');

function init() {
    renderStudents(students);
    updateDashboard();
}

function calculateGrade(marks) {
    const score = Number(marks);
    if (score >= 90) return `<span class="badge badge-a">A Grade</span>`;
    if (score >= 70) return `<span class="badge badge-b">B Grade</span>`;
    if (score >= 60) return `<span class="badge badge-c">C Grade</span>`;
    return `<span class="badge badge-fail">Fail</span>`;
}


function renderStudents(studentsArray) {
    tableBody.innerHTML = ''; 
  
    const actionHeader = document.querySelector('.admin-field');
    if (actionHeader) {
        actionHeader.style.display = isAdmin ? 'table-cell' : 'none';
    }

    studentsArray.forEach((student, index) => {
        const gradeBadge = calculateGrade(student.grade);
        const row = document.createElement('tr');
        
        // Agar admin logged in h toh delete button td jodo, varna khali rakho
        const deleteTd = isAdmin ? `<td class="admin-field"><button class="btn-delete" onclick="deleteStudent(${index})">Delete</button></td>` : '';

        row.innerHTML = `
            <td><strong>${student.id}</strong></td>
            <td>${student.name}</td>
            <td>${student.gender}</td>
            <td>${student.grade}%</td>
            <td>${gradeBadge}</td>
            ${deleteTd}
        `;
        tableBody.appendChild(row);
    });
}

function updateDashboard() {
    totalStudentsCount.innerText = students.length;
}

// --- ADMIN LOGIN LOGIC ---
adminBtn.addEventListener('click', function() {
    if (!isAdmin) {
        // Password maangna
        const password = prompt("Enter Admin Password to unlock Delete Feature:");
        
        if (password === "admin123") { // <-- Secret Password
            isAdmin = true;
            adminBtn.innerText = "🔒 Logout Admin";
            adminBtn.classList.add('logged-in');
            adminStatus.innerText = "(Admin Mode Active)";
            adminStatus.style.color = "#e53e3e";
            renderStudents(students); 
        } else if (password !== null) {
            alert("Wrong Password! Access Denied.");
        }
    } else {
        // Logout karna
        isAdmin = false;
        adminBtn.innerText = "🔐 Admin Login";
        adminBtn.classList.remove('logged-in');
        adminStatus.innerText = "(View Only Mode)";
        adminStatus.style.color = "#718096";
        renderStudents(students); 
    }
});

// --- GENDER PREDICTION LOGIC ---
function predictGender(name) {
    const lowerName = name.toLowerCase().trim();
    if (!lowerName) return 'unknown';

    if (lowerName.startsWith('mr.') || lowerName.startsWith('mr ') || lowerName.includes('kumar') || lowerName.includes('singh')) return 'Male';
    if (lowerName.startsWith('miss') || lowerName.startsWith('mrs.') || lowerName.startsWith('mrs ') || lowerName.includes('kumari') || lowerName.includes('devi') || lowerName.includes('kaur')) return 'Female';

    const femaleNames = ['aliza', 'ayesha', 'fatima', 'neha', 'priya', 'sana', 'khadija', 'amna', 'zainab', 'zoya', 'rida', 'iqra', 'sara'];
    const maleNames = ['rahul', 'amit', 'ali', 'ahmed', 'rohit', 'mustafa', 'bilal', 'hamza', 'umar', 'usman', 'ayan', 'khan'];

    if (femaleNames.includes(lowerName)) return 'Female';
    if (maleNames.includes(lowerName)) return 'Male';

    if (lowerName.endsWith('a') || lowerName.endsWith('i') || lowerName.endsWith('ee') || lowerName.endsWith('sh') || lowerName.endsWith('ma') || lowerName.endsWith('ra')) return 'Female';
    if (lowerName.endsWith('d') || lowerName.endsWith('t') || lowerName.endsWith('m') || lowerName.endsWith('r') || lowerName.endsWith('l') || lowerName.endsWith('v') || lowerName.endsWith('b')) return 'Male';

    return 'unknown';
}

nameInput.addEventListener('input', function() {
    const name = nameInput.value;
    const guessedGender = predictGender(name);
    const maleOption = genderSelect.querySelector('option[value="Male"]');
    const femaleOption = genderSelect.querySelector('option[value="Female"]');

    if(maleOption) maleOption.disabled = false;
    if(femaleOption) femaleOption.disabled = false;

    if (guessedGender === 'Female') {
        if(maleOption) maleOption.disabled = true;
        if(genderSelect.value === 'Male') genderSelect.value = '';
    } else if (guessedGender === 'Male') {
        if(femaleOption) femaleOption.disabled = true;
        if(genderSelect.value === 'Female') genderSelect.value = '';
    }
});

// Form Submit
studentForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = nameInput.value.trim();
    const id = document.getElementById('studentID').value.trim();
    const gender = genderSelect.value;
    const grade = document.getElementById('studentGrade').value;

    const guessedGender = predictGender(name);
    if (guessedGender !== 'unknown' && guessedGender !== gender) {
        alert("Selected gender is incorrect. Please choose the correct option.");
        return;
    }

    const idExists = students.some(stu => stu.id.toLowerCase() === id.toLowerCase());
    if (idExists) {
        alert('❌ This Student ID already exists!');
        return;
    }

    const newStudent = { name, id, gender, grade };
    students.push(newStudent);
    localStorage.setItem('students', JSON.stringify(students));

    renderStudents(students);
    updateDashboard();
    studentForm.reset();
});

// Delete Logic (Sirf Admin chala payega)
function deleteStudent(index) {
    if (!isAdmin) {
        alert("Unauthorized! Only admin can delete data.");
        return;
    }
    if(confirm("Are you sure you want to delete this student?")) {
        students.splice(index, 1); 
        localStorage.setItem('students', JSON.stringify(students)); 
        renderStudents(students);
        updateDashboard();
    }
}

// Search Logic
searchBar.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredStudents = students.filter(student => {
        return student.name.toLowerCase().includes(searchTerm) || student.id.toLowerCase().includes(searchTerm);
    });
    renderStudents(filteredStudents);
});

init();