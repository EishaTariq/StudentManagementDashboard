
let students = JSON.parse(localStorage.getItem("students")) || [];

let editId = null;

// Get HTML elements

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");

const totalStudents = document.getElementById("totalStudents");
const activeStudents = document.getElementById("activeStudents");
const inactiveStudents = document.getElementById("inactiveStudents");
const totalCourses = document.getElementById("totalCourses");

const searchInput = document.getElementById("searchInput");
const courseFilter = document.getElementById("courseFilter");
const statusFilter = document.getElementById("statusFilter");

const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");


// Save students in Local Storage

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}


// Display students in table

function displayStudents(list = students) {

    studentTable.innerHTML = "";

    if (list.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="8" class="no-records">
                    No matching students found.
                </td>
            </tr>
        `;
        return;
    }

    list.forEach(function(student) {

        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone}</td>
            <td>${student.course}</td>
            <td>${student.registrationDate}</td>
            <td class="${student.status === "Active" ? "active-status" : "inactive-status"}">
                ${student.status}
            </td>
            <td>
                <button class="edit-btn" data-id="${student.id}">Edit</button>
                <button class="delete-btn" data-id="${student.id}">Delete</button>
            </td>
        `;

        studentTable.appendChild(row);

    });

}


// Update dashboard statistics

function updateStats() {

    totalStudents.textContent = students.length;

    activeStudents.textContent = students.filter(function(student) {
        return student.status === "Active";
    }).length;

    inactiveStudents.textContent = students.filter(function(student) {
        return student.status === "Inactive";
    }).length;

    let courses = students.map(function(student) {
        return student.course;
    });

    let uniqueCourses = [];

    courses.forEach(function(course) {
        if (!uniqueCourses.includes(course)) {
            uniqueCourses.push(course);
        }
    });

    totalCourses.textContent = uniqueCourses.length;

}


// Add or Edit Student

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const gender = document.getElementById("gender").value;
    const course = document.getElementById("course").value;
    const registrationDate = document.getElementById("registrationDate").value;
    const status = document.getElementById("status").value;

    // Extra form validation

    if (name.length < 2) {
        alert("Please enter a valid student name.");
        return;
    }

    if (!/^(?=(?:.*\d){7,15}$)[0-9+\-\s()]+$/.test(phone)) {
    alert("Please enter a valid phone number.");
    return;
}

    // Check duplicate email

    let duplicate = students.some(function(student) {
        return student.email.toLowerCase() === email.toLowerCase()
            && student.id !== editId;
    });

    if (duplicate) {
        alert("This email is already registered.");
        return;
    }

    if (editId === null) {

        // Create new student

        let newStudent = {
            id: students.length > 0
                ? Math.max(...students.map(function(student) {
                    return student.id;
                })) + 1
                : 1,
            name: name,
            email: email,
            phone: phone,
            gender: gender,
            course: course,
            registrationDate: registrationDate,
            status: status
        };

        students.push(newStudent);

        alert("Student added successfully!");

    } else {

        // Update existing student

        let student = students.find(function(student) {
            return student.id === editId;
        });

        if (student) {
            student.name = name;
            student.email = email;
            student.phone = phone;
            student.gender = gender;
            student.course = course;
            student.registrationDate = registrationDate;
            student.status = status;
        }

        alert("Student updated successfully!");

        editId = null;
        submitButton.textContent = "Add Student";
        cancelButton.hidden = true;
        document.getElementById("formTitle").textContent = "Add New Student";

    }

    saveStudents();
    studentForm.reset();
    displayStudents();
    updateStats();

});


// Edit and Delete using Event Delegation

studentTable.addEventListener("click", function(event) {

    const studentId = Number(event.target.dataset.id);

    if (event.target.classList.contains("edit-btn")) {

        // Find selected student

        let student = students.find(function(student) {
            return student.id === studentId;
        });

        if (student) {

            document.getElementById("name").value = student.name;
            document.getElementById("email").value = student.email;
            document.getElementById("phone").value = student.phone;
            document.getElementById("gender").value = student.gender;
            document.getElementById("course").value = student.course;
            document.getElementById("registrationDate").value = student.registrationDate;
            document.getElementById("status").value = student.status;

            editId = student.id;

            submitButton.textContent = "Update Student";
            cancelButton.hidden = false;
            document.getElementById("formTitle").textContent = "Edit Student";

            document.getElementById("student-form").scrollIntoView({
                behavior: "smooth"
            });

        }

    }


    if (event.target.classList.contains("delete-btn")) {

        let confirmDelete = confirm("Are you sure you want to delete this student?");

        if (confirmDelete) {

            students = students.filter(function(student) {
                return student.id !== studentId;
            });

            saveStudents();
            displayStudents();
            updateStats();

            alert("Student deleted successfully!");

            if (editId === studentId) {
                resetForm();
            }

        }

    }

});


// Reset Form

function resetForm() {

    studentForm.reset();

    editId = null;

    submitButton.textContent = "Add Student";
    cancelButton.hidden = true;

    document.getElementById("formTitle").textContent = "Add New Student";

}


// Cancel Edit

cancelButton.addEventListener("click", resetForm);


// Search and Filter Students

function filterStudents() {

    let search = searchInput.value.toLowerCase();
    let course = courseFilter.value;
    let status = statusFilter.value;

    let filteredStudents = students.filter(function(student) {

        let matchName = student.name.toLowerCase().includes(search);

        let matchEmail = student.email.toLowerCase().includes(search);

        let matchCourse = course === "" || student.course === course;

        let matchStatus = status === "" || student.status === status;

        return (matchName || matchEmail) && matchCourse && matchStatus;

    });

    displayStudents(filteredStudents);

}


// Search event

searchInput.addEventListener("input", filterStudents);


// Course filter event

courseFilter.addEventListener("change", filterStudents);


// Status filter event

statusFilter.addEventListener("change", filterStudents);


// Initial Dashboard Display

displayStudents();
updateStats();
