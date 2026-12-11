
/* ===================================
   TÀI KHOẢN ADMIN MẶC ĐỊNH
=================================== */

const adminAccount = {
    username: "admin",
    password: "admin123",
    role: "admin"
};


/* ===================================
   HÀM DÙNG CHUNG
=================================== */

// Lấy danh sách tài khoản
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

// Lấy danh sách sự kiện
function getWorkEvents() {
    return JSON.parse(localStorage.getItem("workEvents")) || [];
}

// Chuyển ký tự đặc biệt thành dạng an toàn
function escapeEventHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


/* ===================================
   XỬ LÝ ĐĂNG KÝ
=================================== */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const username = document.getElementById("registerUsername").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "Mật khẩu nhập lại không khớp!";
            return;
        }

        const users = getUsers();

        const exists = users.some(user => user.username === username);

        if (username === "admin" || exists) {
            message.style.color = "red";
            message.textContent = "Tên đăng nhập đã tồn tại!";
            return;
        }

        const newUser = {
            name: name,
            phone: phone,
            username: username,
            password: password,
            role: "employee",
            status: "pending"
        };

        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        message.style.color = "green";
        message.textContent = "Đăng ký thành công!";

        registerForm.reset();
    });
}


/* ===================================
   XỬ LÝ ĐĂNG NHẬP
=================================== */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        // Kiểm tra tài khoản Admin
        if (
            username === adminAccount.username &&
            password === adminAccount.password
        ) {
            localStorage.setItem("currentUser", JSON.stringify(adminAccount));
            window.location.href = "admin.html";
            return;
        }

        // Kiểm tra tài khoản nhân viên
        const users = getUsers();

        const user = users.find(item =>
            item.username === username &&
            item.password === password
        );

        if (user && user.role === "employee") {
            if (user.status !== "approved") {
                message.style.color = "red";

                if (user.status === "rejected") {
                    message.textContent = "Tài khoản của bạn đã bị từ chối!";
                } else {
                    message.textContent = "Tài khoản đang chờ Admin phê duyệt!";
                }

                return;
            }
        }

        if (user) {
            localStorage.setItem("currentUser", JSON.stringify(user));
            window.location.href = "employee.html";
        } else {
            message.style.color = "red";
            message.textContent = "Tên đăng nhập hoặc mật khẩu không đúng!";
        }
    });
}


/* ===================================
   NHÂN VIÊN - ĐĂNG KÝ LỊCH
=================================== */

if (document.getElementById("employeeTableName")) {

    const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );

    // Kiểm tra tài khoản nhân viên
    if (!currentUser || currentUser.role !== "employee") {

        window.location.href = "index.html";

    } else {

        document.getElementById("employeeName").textContent =
            currentUser.name;

        document.getElementById("employeeTableName").textContent =
            currentUser.name;

        const weekInput = document.getElementById("weekStart");

        const shiftSelects = document.querySelectorAll(".shift-select");

        const days = [
            "Thứ 2",
            "Thứ 3",
            "Thứ 4",
            "Thứ 5",
            "Thứ 6",
            "Thứ 7",
            "Chủ nhật"
        ];


        // Tìm thứ 2 của tuần
        function getMonday(date) {
            const d = new Date(date);
            const day = d.getDay();

            d.setDate(
                d.getDate() - (day === 0 ? 6 : day - 1)
            );

            return d;
        }


        // Định dạng ngày DD/MM
        function formatDate(date) {
            return String(date.getDate()).padStart(2, "0") + "/" +
                String(date.getMonth() + 1).padStart(2, "0");
        }


        // Đổi màu ô chọn ca
        function updateShiftColor(select) {
            select.classList.remove(
                "shift-OFF",
                "shift-ALL",
                "shift-S5",
                "shift-C13"
            );

            if (select.value) {
                select.classList.add("shift-" + select.value);
            }
        }


        /* ===================================
           HIỂN THỊ SỰ KIỆN TRONG BẢNG LỊCH
        =================================== */

        function renderEmployeeEvents() {

            const events = getWorkEvents();

            if (!weekInput.value) return;

            // Lấy thứ 2 của tuần đang chọn
            const monday = getMonday(
                new Date(weekInput.value + "T00:00:00")
            );

            // Xóa sự kiện cũ
            for (let i = 0; i < 7; i++) {
                const cell = document.getElementById("employeeEvent" + i);

                if (cell) {
                    cell.innerHTML = "-";
                }
            }

            // Đưa sự kiện vào đúng ngày
            events.forEach(event => {

                if (!event.date) return;

                const eventDate = new Date(event.date + "T00:00:00");

                const dayIndex = Math.round(
                    (eventDate - monday) / (1000 * 60 * 60 * 24)
                );

                if (dayIndex >= 0 && dayIndex < 7) {

                    const cell = document.getElementById(
                        "employeeEvent" + dayIndex
                    );

                    if (cell) {
                        const eventName = document.createElement("div");

                        eventName.className = "event-label";
                        eventName.textContent = event.title || "Sự kiện";
                        eventName.title = event.description || "";

                        cell.appendChild(eventName);
                    }
                }
            });
        }


        /* ===================================
           XEM LỊCH CỦA NHÂN VIÊN KHÁC
        =================================== */

        function renderOtherSchedules() {

            const tbody = document.getElementById("otherScheduleBody");

            if (!tbody) return;

            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            // Lọc lịch nhân viên khác trong tuần
            const otherRequests = requests.filter(request =>
                request.username !== currentUser.username &&
                request.weekStart === weekInput.value
            );

            tbody.innerHTML = "";

            if (otherRequests.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="9">
                            Chưa có nhân viên khác đăng ký lịch trong tuần này.
                        </td>
                    </tr>
                `;
                return;
            }

            // Hiển thị từng nhân viên
            otherRequests.forEach(request => {

                const row = document.createElement("tr");

                const nameCell = document.createElement("td");

                nameCell.textContent =
                    request.name || request.username || "Nhân viên";

                row.appendChild(nameCell);

                // Hiển thị ca từ thứ 2 đến chủ nhật
                days.forEach(dayName => {

                    const cell = document.createElement("td");

                    const shiftItem = (request.schedule || []).find(
                        item => item.day === dayName
                    );

                    const shift = shiftItem ? shiftItem.shift : "";

                    cell.textContent = shift || "—";

                    if (shift) {
                        cell.classList.add("shift-" + shift);
                    }

                    row.appendChild(cell);
                });

                // Trạng thái đăng ký
                const statusCell = document.createElement("td");

                statusCell.textContent =
                    request.status || "Chờ duyệt";

                row.appendChild(statusCell);

                tbody.appendChild(row);
            });
        }


        /* ===================================
           HIỂN THỊ LỊCH THEO TUẦN
        =================================== */

        function renderWeek() {

            const monday = getMonday(
                new Date(weekInput.value + "T00:00:00")
            );

            // Cập nhật ngày thứ 2 vào ô chọn tuần
            weekInput.value =
                monday.getFullYear() + "-" +
                String(monday.getMonth() + 1).padStart(2, "0") + "-" +
                String(monday.getDate()).padStart(2, "0");

            // Hiển thị ngày trên bảng đăng ký
            for (let i = 0; i < 7; i++) {

                const date = new Date(monday);

                date.setDate(monday.getDate() + i);

                document.getElementById("date" + i).textContent =
                    days[i] + "\n" + formatDate(date);
            }

            // Xóa lựa chọn ca cũ
            shiftSelects.forEach(select => {
                select.value = "";
                updateShiftColor(select);
            });

            document.getElementById("note").value = "";

            // Lấy lịch đã lưu
            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            // Tìm lịch của nhân viên hiện tại
            const oldRequest = requests.find(item =>
                item.username === currentUser.username &&
                item.weekStart === weekInput.value
            );

            // Khôi phục lịch đã đăng ký
            if (oldRequest) {

                oldRequest.schedule.forEach((item, index) => {

                    if (shiftSelects[index]) {
                        shiftSelects[index].value = item.shift;
                        updateShiftColor(shiftSelects[index]);
                    }
                });

                document.getElementById("note").value =
                    oldRequest.note || "";
            }

            // Cập nhật ngày trên bảng nhân viên khác
            for (let i = 0; i < 7; i++) {

                const otherDateHeader =
                    document.getElementById("otherDate" + i);

                if (otherDateHeader) {

                    const date = new Date(monday);

                    date.setDate(monday.getDate() + i);

                    otherDateHeader.textContent =
                        days[i] + "\n" + formatDate(date);
                }
            }

            // Cập nhật bảng lịch nhân viên khác
            renderOtherSchedules();
        }


        // Khi thay đổi ca thì đổi màu ô
        shiftSelects.forEach(select => {
            select.addEventListener("change", function() {
                updateShiftColor(this);
            });
        });


        // Chọn tuần hiện tại
        const monday = getMonday(new Date());

        weekInput.value =
            monday.getFullYear() + "-" +
            String(monday.getMonth() + 1).padStart(2, "0") + "-" +
            String(monday.getDate()).padStart(2, "0");


        // Hiển thị lịch và sự kiện lần đầu
        renderWeek();
        renderEmployeeEvents();


        // Khi nhân viên chọn tuần khác
        weekInput.addEventListener("change", function() {
            renderWeek();
            renderEmployeeEvents();
        });


        // Tự động cập nhật khi Admin thêm, sửa hoặc xóa sự kiện
        window.addEventListener("storage", function(event) {

            if (event.key === "workEvents") {
                renderEmployeeEvents();
            }

        });


        /* ===================================
           GỬI ĐĂNG KÝ LỊCH
        =================================== */

        window.submitSchedule = function() {

            const schedule = [];

            // Lấy ca của 7 ngày
            shiftSelects.forEach((select, index) => {

                const date = new Date(
                    weekInput.value + "T00:00:00"
                );

                date.setDate(date.getDate() + index);

                schedule.push({
                    day: days[index],
                    date: formatDate(date),
                    shift: select.value
                });
            });

            // Kiểm tra đã chọn đủ 7 ngày
            if (schedule.some(item => item.shift === "")) {

                const message =
                    document.getElementById("scheduleMessage");

                message.textContent =
                    "Bạn cần chọn ca làm cho đủ 7 ngày!";

                message.style.color = "red";

                return;
            }

            // Lấy dữ liệu đăng ký cũ
            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            // Tìm đăng ký của nhân viên trong tuần
            const existingIndex = requests.findIndex(item =>
                item.username === currentUser.username &&
                item.weekStart === weekInput.value
            );

            // Tạo dữ liệu đăng ký mới
            const newRequest = {
                name: currentUser.name,
                username: currentUser.username,
                weekStart: weekInput.value,
                schedule: schedule,
                note: document.getElementById("note").value,
                status: "Chờ duyệt"
            };

            if (existingIndex !== -1) {

                // Cập nhật đăng ký cũ
                newRequest.status = "Chờ duyệt";
                requests[existingIndex] = newRequest;

            } else {

                // Tạo đăng ký mới
                requests.push(newRequest);
            }

            // Lưu vào LocalStorage
            localStorage.setItem(
                "shiftRequests",
                JSON.stringify(requests)
            );

            // Thông báo thành công
            const message =
                document.getElementById("scheduleMessage");

            message.textContent =
                "Đăng ký lịch thành công! Vui lòng chờ Admin duyệt.";

            message.style.color = "green";

            // Cập nhật bảng nhân viên khác
            renderOtherSchedules();
        };

    }
}


/* ===================================
   TRANG QUẢN TRỊ - QUẢN LÝ LỊCH
=================================== */

if (document.getElementById("adminScheduleBody")) {

    const adminCurrentUser = JSON.parse(
        localStorage.getItem("currentUser")
    );

    // Kiểm tra quyền Admin
    if (!adminCurrentUser || adminCurrentUser.role !== "admin") {

        window.location.href = "index.html";

    } else {

        /* ===================================
           CHUYỂN ĐỔI MENU ADMIN
        =================================== */

        window.switchAdminMenu = function(menu) {

            const schedulePanel = document.getElementById("schedulePanel");
            const accountPanel = document.getElementById("accountPanel");

            const scheduleMenu = document.getElementById("scheduleMenu");
            const accountMenu = document.getElementById("accountMenu");

            if (menu === "schedule") {

                schedulePanel.style.display = "block";
                accountPanel.style.display = "none";

                scheduleMenu.classList.add("active");
                accountMenu.classList.remove("active");

                renderAdminRequests();

            } else if (menu === "accounts") {

                schedulePanel.style.display = "none";
                accountPanel.style.display = "block";

                scheduleMenu.classList.remove("active");
                accountMenu.classList.add("active");

                renderAccountRequests();
            }
        };


        const adminWeek = document.getElementById("adminWeek");


        // Tìm thứ 2 của tuần hiện tại
        function getAdminMonday(date) {

            const d = new Date(date);
            const day = d.getDay();

            d.setDate(
                d.getDate() - (day === 0 ? 6 : day - 1)
            );

            return d;
        }


        // Chọn tuần hiện tại
        const today = new Date();
        const monday = getAdminMonday(today);

        adminWeek.value =
            `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;


        /* ===================================
           QUẢN LÝ SỰ KIỆN
        =================================== */

        // Hiển thị danh sách sự kiện cho Admin
        window.renderWorkEventsAdmin = function() {

            const events = getWorkEvents();

            const list = document.getElementById("adminEventList");

            if (!list) return;

            list.innerHTML = "";

            events.sort((a, b) => a.date.localeCompare(b.date));

            if (events.length === 0) {
                list.innerHTML = "<p>Chưa có sự kiện nào.</p>";
                return;
            }

            events.forEach(event => {

                const item = document.createElement("div");

                item.className = "event-item";

                item.innerHTML = `
                    <div>
                        <strong>${escapeEventHTML(event.title)}</strong>
                        <p>Ngày: ${escapeEventHTML(event.date)}</p>
                        <p>${escapeEventHTML(event.description)}</p>
                    </div>

                    <div class="event-actions">
                        <button onclick="editWorkEvent('${event.id}')">
                            Chỉnh sửa
                        </button>

                        <button class="delete-btn"
                            onclick="deleteWorkEvent('${event.id}')">
                            Xóa
                        </button>
                    </div>
                `;

                list.appendChild(item);
            });
        };


        // Thêm hoặc cập nhật sự kiện
        let editingEventId = null;

        const eventForm = document.getElementById("eventForm");

        if (eventForm) {

            eventForm.addEventListener("submit", function(e) {

                e.preventDefault();

                const title = document.getElementById("eventTitle").value.trim();
                const date = document.getElementById("eventDate").value;
                const description = document.getElementById("eventDescription").value.trim();

                if (!title || !date || !description) {
                    alert("Vui lòng nhập đầy đủ thông tin!");
                    return;
                }

                const events = getWorkEvents();

                if (editingEventId !== null) {

                    const event = events.find(
                        item => String(item.id) === String(editingEventId)
                    );

                    if (event) {
                        event.title = title;
                        event.date = date;
                        event.description = description;
                    }

                } else {

                    events.push({
                        id: String(Date.now()),
                        title: title,
                        date: date,
                        description: description
                    });
                }

                // Lưu sự kiện
                localStorage.setItem(
                    "workEvents",
                    JSON.stringify(events)
                );

                editingEventId = null;

                this.reset();

                document.getElementById("eventSubmitBtn").textContent =
                    "Thêm sự kiện";

                renderWorkEventsAdmin();

                alert("Đã lưu sự kiện!");
            });
        }


        // Chỉnh sửa sự kiện
        window.editWorkEvent = function(id) {

            const events = getWorkEvents();

            const event = events.find(
                item => String(item.id) === String(id)
            );

            if (!event) return;

            editingEventId = id;

            document.getElementById("eventTitle").value = event.title;
            document.getElementById("eventDate").value = event.date;
            document.getElementById("eventDescription").value = event.description;

            document.getElementById("eventSubmitBtn").textContent =
                "Lưu chỉnh sửa";

            document.getElementById("eventForm").scrollIntoView({
                behavior: "smooth"
            });
        };


        // Xóa sự kiện
        window.deleteWorkEvent = function(id) {

            if (!confirm("Bạn có chắc chắn muốn xóa sự kiện này?")) {
                return;
            }

            const events = getWorkEvents().filter(
                item => String(item.id) !== String(id)
            );

            localStorage.setItem(
                "workEvents",
                JSON.stringify(events)
            );

            renderWorkEventsAdmin();
        };


        // Hiển thị sự kiện lần đầu
        renderWorkEventsAdmin();


        /* ===================================
           HIỂN THỊ DANH SÁCH ĐĂNG KÝ
        =================================== */

        window.renderAdminRequests = function() {

            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            const selectedWeek = adminWeek.value;

            const tbody =
                document.getElementById("adminScheduleBody");

            tbody.innerHTML = "";

            // Lọc lịch theo tuần
            const weeklyRequests = requests
                .map((request, index) => ({
                    request,
                    index
                }))
                .filter(item =>
                    item.request.weekStart === selectedWeek
                );

            // Thống kê tổng số đăng ký
            document.getElementById("totalRequests").textContent =
                weeklyRequests.length;

            // Thống kê chờ duyệt
            document.getElementById("pendingRequests").textContent =
                weeklyRequests.filter(item =>
                    item.request.status === "Chờ duyệt"
                ).length;

            // Thống kê đã duyệt
            document.getElementById("approvedRequests").textContent =
                weeklyRequests.filter(item =>
                    item.request.status === "Đã duyệt"
                ).length;

            // Nếu chưa có đăng ký
            if (weeklyRequests.length === 0) {

                tbody.innerHTML = `
                    <tr>
                        <td colspan="12">
                            Chưa có nhân viên đăng ký lịch tuần này.
                        </td>
                    </tr>
                `;

                return;
            }

            // Hiển thị từng nhân viên
            weeklyRequests.forEach((item, index) => {

                const request = item.request;
                const originalIndex = item.index;

                const row = document.createElement("tr");

                // Tạo các ô ca làm
                const shiftCells = request.schedule.map((day, dayIndex) => `
                    <td>
                        <select
                            id="admin-shift-${originalIndex}-${dayIndex}"
                            class="admin-shift-select shift-${day.shift}"
                            onchange="this.className='admin-shift-select shift-' + this.value">

                            <option value="OFF" ${day.shift === "OFF" ? "selected" : ""}>OFF</option>
                            <option value="ALL" ${day.shift === "ALL" ? "selected" : ""}>ALL</option>
                            <option value="S5" ${day.shift === "S5" ? "selected" : ""}>S5</option>
                            <option value="C13" ${day.shift === "C13" ? "selected" : ""}>C13</option>

                        </select>
                    </td>
                `).join("");

                // Xác định màu trạng thái
                const statusClass =
                    request.status === "Đã duyệt"
                        ? "status-approved"
                        : request.status === "Từ chối"
                        ? "status-rejected"
                        : "status-pending";

                // Nút thao tác
                let actionButtons = "";

                if (request.status === "Chờ duyệt") {

                    actionButtons = `
                        <button class="approve-btn"
                            onclick="updateRequestStatus(${originalIndex}, 'Đã duyệt')">
                            Duyệt
                        </button>

                        <button class="reject-btn"
                            onclick="updateRequestStatus(${originalIndex}, 'Từ chối')">
                            Từ chối
                        </button>
                    `;

                } else {

                    actionButtons = `
                        <button onclick="updateRequestStatus(${originalIndex}, 'Chờ duyệt')">
                            Mở lại
                        </button>
                    `;
                }

                // Nút lưu chỉnh sửa ca
                actionButtons += `
                    <button class="approve-btn"
                        onclick="updateAdminSchedule(${originalIndex})">
                        Lưu chỉnh sửa
                    </button>
                `;

                // Ghép nội dung hàng
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${request.name}</td>
                    ${shiftCells}
                    <td>${request.note || "Không có"}</td>
                    <td class="${statusClass}">${request.status}</td>
                    <td>${actionButtons}</td>
                `;

                tbody.appendChild(row);
            });
        };


        /* ===================================
           DUYỆT HOẶC TỪ CHỐI ĐĂNG KÝ
        =================================== */

        window.updateRequestStatus = function(index, status) {

            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            if (!requests[index]) {
                alert("Không tìm thấy đăng ký!");
                return;
            }

            requests[index].status = status;

            localStorage.setItem(
                "shiftRequests",
                JSON.stringify(requests)
            );

            renderAdminRequests();
        };


        /* ===================================
           ADMIN CHỈNH SỬA CA LÀM
        =================================== */

        window.updateAdminSchedule = function(index) {

            const requests = JSON.parse(
                localStorage.getItem("shiftRequests")
            ) || [];

            if (!requests[index]) {
                alert("Không tìm thấy lịch đăng ký!");
                return;
            }

            // Cập nhật ca làm của 7 ngày
            for (let i = 0; i < 7; i++) {

                const select = document.getElementById(
                    `admin-shift-${index}-${i}`
                );

                if (!select) continue;

                requests[index].schedule[i].shift = select.value;
            }

            // Lưu dữ liệu mới
            localStorage.setItem(
                "shiftRequests",
                JSON.stringify(requests)
            );

            alert("Đã cập nhật lịch làm của nhân viên!");

            renderAdminRequests();
        };


        /* ===================================
           QUẢN LÝ TÀI KHOẢN NHÂN VIÊN
        =================================== */

        // Hiển thị danh sách tài khoản
        window.renderAccountRequests = function() {

            const users = getUsers();

            const tbody = document.getElementById("accountRequestBody");

            if (!tbody) return;

            tbody.innerHTML = "";

            if (users.length === 0) {

                tbody.innerHTML = `
                    <tr>
                        <td colspan="6">Chưa có tài khoản nhân viên.</td>
                    </tr>
                `;

                return;
            }

            users.forEach((user, index) => {

                const row = document.createElement("tr");

                const status = user.status || "pending";

                const statusText =
                    status === "approved" ? "Đã duyệt" :
                    status === "rejected" ? "Từ chối" :
                    "Chờ duyệt";

                const actionCell = document.createElement("td");

                if (status === "pending") {

                    actionCell.innerHTML = `
                        <button class="approve-btn"
                            onclick="updateAccountStatus(${index}, 'approved')">
                            Duyệt
                        </button>

                        <button class="reject-btn"
                            onclick="updateAccountStatus(${index}, 'rejected')">
                            Từ chối
                        </button>
                    `;

                } else {

                    actionCell.innerHTML = `
                        <button onclick="updateAccountStatus(${index}, 'pending')">
                            Mở lại
                        </button>

                        <button class="delete-btn"
                            onclick="deleteEmployee(${index})">
                            Xóa tài khoản
                        </button>
                    `;
                }

                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>${statusText}</td>
                `;

                row.children[1].textContent = user.name || "";
                row.children[2].textContent = user.phone || "";
                row.children[3].textContent = user.username || "";

                row.appendChild(actionCell);

                tbody.appendChild(row);
            });
        };


        // Cập nhật trạng thái tài khoản
        window.updateAccountStatus = function(index, status) {

            const users = getUsers();

            if (!users[index]) {
                alert("Không tìm thấy tài khoản!");
                return;
            }

            users[index].status = status;

            localStorage.setItem("users", JSON.stringify(users));

            renderAccountRequests();
        };


        // Xóa tài khoản nhân viên
        window.deleteEmployee = function(index) {

            const users = getUsers();

            if (!users[index]) {
                alert("Không tìm thấy tài khoản nhân viên!");
                return;
            }

            const employeeName = users[index].name;

            const confirmDelete = confirm(
                `Bạn có chắc chắn muốn xóa tài khoản của ${employeeName} không?`
            );

            if (!confirmDelete) return;

            users.splice(index, 1);

            localStorage.setItem("users", JSON.stringify(users));

            alert("Đã xóa tài khoản nhân viên!");

            renderAccountRequests();
        };


        // Hiển thị dữ liệu lần đầu
        renderAdminRequests();
        renderAccountRequests();

        // Khi Admin chuyển tuần
        adminWeek.addEventListener("change", renderAdminRequests);

    }
}


/* ===================================
   ĐĂNG XUẤT
=================================== */

function logout() {

    localStorage.removeItem("currentUser");

    window.location.href = "index.html";
}
