const API = "http://localhost:8080/employees/api";

document.addEventListener("DOMContentLoaded", () => {
    loadEmployees();
    document.getElementById("employeeForm").addEventListener("submit", handleFormSubmit);
    document.getElementById("btnAddNew").addEventListener("click", () => {
        // Reset form hoàn toàn trước khi hiển thị
        resetForm();
        document.getElementById("employeeForm").style.display = "block";
        // Đặt focus vào trường đầu tiên
        document.getElementById("fullName").focus();
    });
    document.getElementById("btnCancel").addEventListener("click", () => {
        document.getElementById("employeeForm").style.display = "none";
        resetForm();
    });
});

function loadEmployees() {
    fetch(`${API}/list`)
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP Error: ${res.status} - ${res.statusText}`);
            }
            return res.json();
        })
        .then(data => {
            if (!data || !data.data) {
                throw new Error("Dữ liệu không hợp lệ từ server");
            }
            const employees = data.data;
            const tbody = document.getElementById("tableBody");
            tbody.innerHTML = "";
            employees.forEach(emp => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${emp.employeeId}</td>
                    <td>${emp.fullName}</td>
                    <td>${emp.address ?? ""}</td>
                    <td>${emp.dob?.substring(0, 10) ?? ""}</td>
                    <td>${emp.email}</td>
                    <td>${emp.gender}</td>
                    <td>${emp.hireDate?.substring(0, 10) ?? ""}</td>
                    <td>${emp.phone}</td>
                    <td>${emp.department?.id ?? emp.departmentId ?? ""}</td>
                    <td>${emp.user?.id ?? emp.userId ?? ""}</td>
                    <td>
                        <button class="btn-edit" onclick="editEmployee(${emp.employeeId})">✏️</button>
                        <button onclick="deleteEmployee(${emp.employeeId})">🗑️</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        })
        .catch(err => {
            console.error("Không load được danh sách:", err);
            const tbody = document.getElementById("tableBody");
            tbody.innerHTML = `<tr><td colspan="11" style="text-align: center; color: red;">
                Không thể kết nối đến server. Vui lòng kiểm tra:<br/>
                1. Server có đang chạy trên port 8080?<br/>
                2. Database đã kết nối?<br/>
                Lỗi: ${err.message}
            </td></tr>`;
        });
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validation dữ liệu đầu vào
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const departmentId = document.getElementById("departmentId").value.trim();
    const userId = document.getElementById("userId").value.trim();
    
    // Kiểm tra trường bắt buộc
    if (!fullName) {
        alert("Vui lòng nhập họ tên!");
        return;
    }
    
    if (!email) {
        alert("Vui lòng nhập email!");
        return;
    }
    
    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert("Email không đúng định dạng!");
        return;
    }
    
    // Kiểm tra số điện thoại (chỉ chấp nhận số)
    if (phone && !/^\d{10,11}$/.test(phone)) {
        alert("Số điện thoại phải có 10-11 chữ số!");
        return;
    }
    
    // Kiểm tra departmentId và userId là số
    if (departmentId && isNaN(departmentId)) {
        alert("ID Phòng ban phải là số!");
        return;
    }
    
    if (userId && isNaN(userId)) {
        alert("ID Tài khoản phải là số!");
        return;
    }
    
    const id = document.getElementById("employeeId").value;
    console.log("Employee ID:", id); // Debug log
    console.log("Action:", id ? "UPDATE" : "CREATE"); // Debug log
    
    const payload = {
        fullName: fullName,
        address: document.getElementById("address").value.trim(),
        dob: document.getElementById("dob").value,
        email: email,
        gender: document.getElementById("gender").value,
        hireDate: document.getElementById("hireDate").value,
        phone: phone,
        departmentId: departmentId ? +departmentId : null,
        userId: userId ? +userId : null
    };
    
    console.log("Payload:", payload); // Debug log
    
    const url = id ? `${API}/update/${id}` : `${API}/add`;
    const method = id ? "PUT" : "POST";
    
    console.log("URL:", url); // Debug log
    console.log("Method:", method); // Debug log

    // Hiển thị loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Đang lưu...";
    submitBtn.disabled = true;

    fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => {
                    throw new Error(err.message || "Có lỗi xảy ra");
                });
            }
            return res.json();
        })
        .then(() => {
            document.getElementById("employeeForm").style.display = "none";
            resetForm();
            loadEmployees();
            const successMessage = id ? "Cập nhật nhân viên thành công!" : "Thêm mới nhân viên thành công!";
            alert(successMessage);
        })
        .catch(err => {
            alert("Lỗi: " + err.message);
        })
        .finally(() => {
            // Khôi phục nút submit
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
}

function editEmployee(id) {
    console.log("Editing employee with ID:", id); // Debug log
    fetch(`${API}/detail/${id}`)
        .then(res => res.json())
        .then(data => {
            const emp = data.employee;
            console.log("Employee data:", emp); // Debug log
            document.getElementById("employeeId").value = emp.employeeId;
            console.log("Set employeeId to:", emp.employeeId); // Debug log
            document.getElementById("fullName").value = emp.fullName;
            document.getElementById("address").value = emp.address || "";
            document.getElementById("dob").value = emp.dob?.substring(0, 10) || "";
            document.getElementById("email").value = emp.email || "";
            document.getElementById("gender").value = emp.gender || "";
            document.getElementById("hireDate").value = emp.hireDate?.substring(0, 10) || "";
            document.getElementById("phone").value = emp.phone || "";
            document.getElementById("departmentId").value = emp.departmentId || "";
            document.getElementById("userId").value = emp.userId || "";
            document.getElementById("employeeForm").style.display = "block";
        })
        .catch(err => {
            console.error("Lỗi khi lấy chi tiết nhân viên:", err);
            alert("Không thể lấy thông tin nhân viên.");
        });
}
function deleteEmployee(id) {
    if (!confirm("Bạn có chắc chắn muốn xoá nhân viên này?")) return;

    fetch(`${API}/delete/${id}`, {
        method: "DELETE"
    })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => {
                    throw new Error(err.message || "Không thể xoá");
                });
            }
            return res.json();
        })
        .then(() => {
            loadEmployees();
            alert("Đã xoá nhân viên!");
        })
        .catch(err => {
            alert("Lỗi khi xoá: " + err.message);
        });
}
function resetForm() {
    // Reset form HTML
    document.getElementById("employeeForm").reset();
    
    // Đặt lại employeeId thành rỗng (quan trọng để phân biệt ADD vs UPDATE)
    document.getElementById("employeeId").value = "";
    
    // Reset từng trường một cách rõ ràng
    document.getElementById("fullName").value = "";
    document.getElementById("address").value = "";
    document.getElementById("dob").value = "";
    document.getElementById("email").value = "";
    document.getElementById("gender").value = "Nam"; // Đặt về giá trị mặc định
    document.getElementById("hireDate").value = "";
    document.getElementById("phone").value = "";
    document.getElementById("departmentId").value = "";
    document.getElementById("userId").value = "";
    
    // Đặt lại focus về trường đầu tiên
    document.getElementById("fullName").focus();
}

// Thêm hàm xuất Excel (placeholder)
function exportToExcel() {
    fetch(`${API}/list`)
        .then(res => res.json())
        .then(data => {
            if (data && data.data) {
                // Tạo CSV content
                let csvContent = "ID,Họ tên,Địa chỉ,Ngày sinh,Email,Giới tính,Ngày làm việc,Điện thoại,ID Phòng ban,ID Tài khoản\n";
                
                data.data.forEach(emp => {
                    csvContent += `${emp.employeeId},"${emp.fullName}","${emp.address || ''}","${emp.dob?.substring(0, 10) || ''}","${emp.email}","${emp.gender}","${emp.hireDate?.substring(0, 10) || ''}","${emp.phone}","${emp.department?.id || emp.departmentId || ''}","${emp.user?.id || emp.userId || ''}"\n`;
                });
                
                // Tạo và download file
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement("a");
                const url = URL.createObjectURL(blob);
                link.setAttribute("href", url);
                link.setAttribute("download", "danh_sach_nhan_vien.csv");
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                alert("Xuất file thành công!");
            }
        })
        .catch(err => {
            console.error("Lỗi xuất file:", err);
            alert("Không thể xuất file. Vui lòng thử lại!");
        });
}

// Thêm hàm quay lại
function goBack() {
    const ref = document.referrer;
    
    if (ref.includes("admin")) {
        window.location.href = "/admin";
    } else if (ref.includes("hr")) {
        window.location.href = "/hr";
    } else if (ref.includes("manager")) {
        window.location.href = "/manager";
    } else {
        window.location.href = "/login";
    }
}

// Đảm bảo các hàm được gán vào window object
window.exportToExcel = exportToExcel;
window.goBack = goBack;
function searchEmployees() {
    const searchValue = document.getElementById("searchInput").value.trim();
    if (!searchValue) {
        loadEmployees();
        return;
    }
    fetch(`${API}/search?name=${encodeURIComponent(searchValue)}`)
        .then(res => res.json())
        .then(data => {
            const employees = data.data || [];
            const tbody = document.getElementById("tableBody");
            tbody.innerHTML = "";

            employees.forEach(emp => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${emp.employeeId}</td>
                    <td>${emp.fullName}</td>
                    <td>${emp.address ?? ""}</td>
                    <td>${emp.dob?.substring(0, 10) ?? ""}</td>
                    <td>${emp.email}</td>
                    <td>${emp.gender}</td>
                    <td>${emp.hireDate?.substring(0, 10) ?? ""}</td>
                    <td>${emp.phone}</td>
                    <td>${emp.department?.id ?? emp.departmentId ?? ""}</td>
                    <td>${emp.user?.id ?? emp.userId ?? ""}</td>
                    <td>
                        <button class="btn-edit" onclick="editEmployee(${emp.employeeId})">✏️</button>
                        <button onclick="deleteEmployee(${emp.employeeId})">🗑️</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        })
        .catch(err => {
            console.error("Không tìm thấy nhân viên:", err);
            alert("Không tìm thấy nhân viên nào.");
        });
}

function exportToExcel() {
    let csv = "ID,Họ tên,Địa chỉ,Ngày sinh,Email,Giới tính,Ngày làm,Điện thoại,Phòng ban,Tài khoản\n";
    const rows = document.querySelectorAll("table tbody tr");

    rows.forEach(row => {
        const cols = row.querySelectorAll("td");
        const data = [...cols].slice(0, 10).map(td => `"${td.innerText}"`).join(",");
        csv += data + "\n";
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "danh_sach_nhan_vien.csv";
    link.click();
   }
     function goBack() {
    const ref = document.referrer;

    if (ref.includes("admin")) {
        window.location.href = "/admin";
    } else if (ref.includes("manager")) {
        window.location.href = "/manager";
    } else if (ref.includes("hr")) {
        window.location.href = "/hr";
    } else {
        window.location.href = "/login";
    }
}