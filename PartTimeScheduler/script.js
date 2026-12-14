
/* ===================================
   TÀI KHOẢN ADMIN MẶC ĐỊNH
=================================== */

const adminAccount = {
    username: "admin@gmail.com",
    password: "Khang@2002",
    role: "admin"
};

// ===================================
// ĐỔI MẬT KHẨU ADMIN
// ===================================

const adminChangePasswordForm = document.getElementById("adminChangePasswordForm");

if (adminChangePasswordForm) {

    adminChangePasswordForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const currentPassword = document.getElementById("currentAdminPassword").value;
        const newPassword = document.getElementById("newAdminPassword").value;
        const confirmPassword = document.getElementById("confirmAdminPassword").value;
        const message = document.getElementById("changePasswordMessage");

        const user = window.auth.currentUser;

        if (!user) {
            message.textContent = "Bạn chưa đăng nhập!";
            return;
        }

        if (newPassword.length < 6) {
            message.textContent = "Mật khẩu mới phải có ít nhất 6 ký tự!";
            return;
        }

        if (newPassword !== confirmPassword) {
            message.textContent = "Mật khẩu xác nhận không khớp!";
            return;
        }

        if (currentPassword === newPassword) {
            message.textContent = "Mật khẩu mới phải khác mật khẩu hiện tại!";
            return;
        }

        try {

            const credential = firebase.auth.EmailAuthProvider.credential(
                user.email,
                currentPassword
            );

            await user.reauthenticateWithCredential(credential);

            await user.updatePassword(newPassword);

            message.style.color = "green";
            message.textContent = "Đổi mật khẩu thành công!";

            adminChangePasswordForm.reset();

        } catch (error) {

            console.error("Lỗi đổi mật khẩu:", error);

            message.style.color = "red";

            if (error.code === "auth/wrong-password" ||
                error.code === "auth/invalid-credential") {

                message.textContent = "Mật khẩu hiện tại không chính xác!";

            } else if (error.code === "auth/weak-password") {

                message.textContent = "Mật khẩu mới quá yếu!";

            } else {

                message.textContent = "Đổi mật khẩu thất bại: " + error.message;
            }
        }
    });
}
// ===================================
// GỬI EMAIL ĐẶT LẠI MẬT KHẨU ADMIN
// ===================================

window.sendAdminPasswordReset = async function() {

    const user = window.auth.currentUser;
    const message = document.getElementById("changePasswordMessage");

    if (!user || !user.email) {
        message.style.color = "red";
        message.textContent = "Không tìm thấy tài khoản Admin!";
        return;
    }

    try {

        await window.auth.sendPasswordResetEmail(user.email);

        message.style.color = "green";
        message.textContent =
            "Đã gửi email đặt lại mật khẩu đến: " + user.email;

    } catch (error) {

        console.error(error);

        message.style.color = "red";
        message.textContent =
            "Không gửi được email: " + error.message;
    }
};

// ===================================
// ĐỔI EMAIL ADMIN
// ===================================

const adminChangeEmailForm =
    document.getElementById("adminChangeEmailForm");

if (adminChangeEmailForm) {
    adminChangeEmailForm.addEventListener("submit", async function(e) {
        e.preventDefault();

        const newEmail = document
            .getElementById("newAdminEmail")
            .value.trim()
            .toLowerCase();

        const password = document
            .getElementById("adminEmailPassword")
            .value;

        const message = document.getElementById("changeEmailMessage");
        const user = window.auth.currentUser;

        if (!user) {
            message.style.color = "red";
            message.textContent = "Bạn chưa đăng nhập Admin!";
            return;
        }

        if (user.email === newEmail) {
            message.style.color = "red";
            message.textContent = "Email mới trùng email hiện tại!";
            return;
        }

        try {
            message.style.color = "blue";
            message.textContent = "Đang cập nhật email...";

            // Xác thực lại mật khẩu hiện tại
            const credential =
                firebase.auth.EmailAuthProvider.credential(
                    user.email,
                    password
                );

            await user.reauthenticateWithCredential(credential);

            // Đổi email trong Firebase Authentication
            await user.verifyBeforeUpdateEmail(newEmail);

            // Cập nhật email trong Firestore
            

            // Gửi email xác minh đến địa chỉ mới
            await user.sendEmailVerification();

            message.style.color = "green";
            message.textContent =
                "Đã gửi liên kết xác minh đến Gmail mới. Hãy mở Gmail và làm theo hướng dẫn.";

            adminChangeEmailForm.reset();

        } catch (error) {
            console.error("Lỗi đổi email Admin:", error);

            message.style.color = "red";

            if (error.code === "auth/wrong-password" ||
                error.code === "auth/invalid-credential") {
                message.textContent = "Mật khẩu hiện tại không chính xác!";
            } else if (error.code === "auth/email-already-in-use") {
                message.textContent = "Email này đã được tài khoản khác sử dụng!";
            } else if (error.code === "auth/invalid-email") {
                message.textContent = "Email mới không hợp lệ!";
            } else if (error.code === "auth/requires-recent-login") {
                message.textContent =
                    "Phiên đăng nhập đã cũ. Hãy đăng xuất rồi đăng nhập lại!";
            } else {
                message.textContent = "Lỗi: " + error.message;
            }
        }
    });
}

/* ===================================
   HÀM DÙNG CHUNG
=================================== */

// Lấy danh sách tài khoản
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

// Lấy danh sách sự kiện
// ===================================
// QUẢN LÝ SỰ KIỆN BẰNG FIREBASE
// ===================================

window.workEventsCache = [];

function getWorkEvents() {
    return window.workEventsCache;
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
// cập nhật đồng hồ hệ thống
function updateSystemClock() {
    const timeElement = document.getElementById("systemTime");

    if (!timeElement) return;

    const now = new Date();

    timeElement.textContent = now.toLocaleTimeString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });
}

updateSystemClock();
setInterval(updateSystemClock, 1000);

/* ===================================
   XỬ LÝ ĐĂNG KÝ BẰNG FIREBASE
=================================== */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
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

        if (!window.auth || !window.db) {
            message.style.color = "red";
            message.textContent = "Firebase chưa kết nối!";
            return;
        }

        try {
            message.style.color = "blue";
            message.textContent = "Đang tạo tài khoản...";

            // Tạo tài khoản Firebase Authentication
            const result = await window.auth.createUserWithEmailAndPassword(
                username,
                password
            );

            const uid = result.user.uid;

            // Lưu hồ sơ nhân viên vào Firestore
            await window.db.collection("users").doc(uid).set({
                name: name,
                phone: phone,
                email: username,
                role: "employee",
                status: "pending",
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            message.style.color = "green";
            message.textContent =
                "Đăng ký thành công! Vui lòng chờ Admin phê duyệt.";

            registerForm.reset();

            // Đăng xuất để nhân viên chờ duyệt không tự đăng nhập
            await window.auth.signOut();

        } catch (error) {
            console.error("Lỗi đăng ký:", error);

            message.style.color = "red";

            if (error.code === "auth/email-already-in-use") {
                message.textContent = "Email này đã được đăng ký!";
            } else if (error.code === "auth/weak-password") {
                message.textContent = "Mật khẩu phải có ít nhất 6 ký tự!";
            } else if (error.code === "auth/invalid-email") {
                message.textContent = "Địa chỉ email không hợp lệ!";
            } else {
                message.textContent = "Đăng ký thất bại: " + error.message;
            }
        }
    });
}


/* ===================================
   XỬ LÝ ĐĂNG NHẬP BẰNG FIREBASE
=================================== */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        if (!window.auth || !window.db) {
            message.style.color = "red";
            message.textContent = "Firebase chưa kết nối!";
            return;
        }

        try {
            message.style.color = "blue";
            message.textContent = "Đang đăng nhập...";

            // Đăng nhập bằng Firebase Authentication
            const result = await window.auth.signInWithEmailAndPassword(
                username,
                password
            );

            const uid = result.user.uid;

            // Lấy hồ sơ người dùng từ Firestore
            const userDoc = await window.db.collection("users").doc(uid).get();

            if (!userDoc.exists) {
                await window.auth.signOut();

                message.style.color = "red";
                message.textContent = "Không tìm thấy hồ sơ tài khoản!";
                return;
            }

            const user = userDoc.data();
            // Đồng bộ thông tin đăng nhập với code cũ
            localStorage.setItem("currentUser", JSON.stringify({
                uid: uid,
                name: user.name || "",
                username: user.email,
                email: user.email,
                role: user.role,
                status: user.status
            }));

            // Kiểm tra trạng thái tài khoản
            if (user.status !== "active" && user.role !== "admin") {
                await window.auth.signOut();

                message.style.color = "red";

                if (user.status === "rejected") {
                    message.textContent = "Tài khoản của bạn đã bị từ chối!";
                } else {
                    message.textContent =
                        "Tài khoản đang chờ Admin phê duyệt!";
                }

                return;
            }

            // Chuyển trang theo quyền
            // Kiểm tra loại đăng nhập đã chọn
                if (user.role !== selectedLoginType) {
                    await window.auth.signOut();
                    localStorage.removeItem("currentUser");

                    message.style.color = "red";

                    message.textContent = selectedLoginType === "admin"
                        ? "Đây không phải tài khoản Admin!"
                        : "Đây không phải tài khoản Nhân viên!";

                    return;
                }

                // Chuyển trang theo quyền
                if (user.role === "admin") {
                    window.location.href = "admin.html";
                } else if (user.role === "employee") {
                    window.location.href = "employee.html";
                } else {
                    await window.auth.signOut();
                    message.style.color = "red";
                    message.textContent = "Tài khoản không có quyền hợp lệ!";
                }

        } catch (error) {
            console.error("Lỗi đăng nhập:", error);

            message.style.color = "red";

            if (
                error.code === "auth/invalid-credential" ||
                error.code === "auth/user-not-found" ||
                error.code === "auth/wrong-password"
            ) {
                message.textContent =
                    "Email hoặc mật khẩu không chính xác!";
            } else {
                message.textContent = "Đăng nhập thất bại: " + error.message;
            }
        }
    });
}
/* ===================================
   HIỂN THỊ / ẨN MẬT KHẨU
=================================== */
window.togglePassword = function(inputId, button) {
    const input = document.getElementById(inputId);

    if (!input || !button) return;

    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "Ẩn" : "Hiện";

    button.setAttribute(
        "aria-label",
        isHidden ? "Ẩn mật khẩu" : "Hiện mật khẩu"
    );
};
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
        } window.renderEmployeeEvents = renderEmployeeEvents;



/* ===================================
   XEM LỊCH CỦA NHÂN VIÊN KHÁC
=================================== */

async function renderOtherSchedules() {

    const tbody = document.getElementById("otherScheduleBody");

    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="9">Đang tải lịch nhân viên...</td>
        </tr>
    `;

    try {
        const snapshot = await window.db
            .collection("shiftRequests")
            .where("weekStart", "==", weekInput.value)
            .get();

        const otherRequests = [];

        snapshot.forEach(doc => {
            const request = doc.data();

            if (request.uid !== currentUser.uid) {
                otherRequests.push(request);
            }
        });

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

        otherRequests.forEach(request => {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent =
                request.name || request.username || "Nhân viên";

            row.appendChild(nameCell);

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

            const statusCell = document.createElement("td");
            statusCell.textContent = request.status || "Chờ duyệt";

            row.appendChild(statusCell);
            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Lỗi tải lịch nhân viên khác:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="9">
                    Không thể tải lịch nhân viên. Vui lòng thử lại.
                </td>
            </tr>
        `;
    }
}




/* ===================================
   HIỂN THỊ LỊCH THEO TUẦN
=================================== */

async function renderWeek() {

    const monday = getMonday(
        new Date(weekInput.value + "T00:00:00")
    );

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

    // Hiển thị ngày trên bảng nhân viên khác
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

    try {
        // Lấy lịch của nhân viên hiện tại
        const requestId = currentUser.uid + "_" + weekInput.value;

        const doc = await window.db
            .collection("shiftRequests")
            .doc(requestId)
            .get();

        if (doc.exists) {
            const oldRequest = doc.data();

            (oldRequest.schedule || []).forEach(item => {
                const index = days.indexOf(item.day);

                if (index !== -1 && shiftSelects[index]) {
                    shiftSelects[index].value = item.shift;
                    updateShiftColor(shiftSelects[index]);
                }
            });

            document.getElementById("note").value =
                oldRequest.note || "";
        }

    } catch (error) {
        console.error("Lỗi tải lịch cá nhân:", error);
        alert("Không thể tải lịch đã đăng ký. Vui lòng thử lại!");
    }

    // Cập nhật bảng lịch nhân viên khác
    await renderOtherSchedules();
}



        // Khi thay đổi ca thì đổi màu ô
        shiftSelects.forEach(select => {
            select.addEventListener("change", function() {
                updateShiftColor(this);
            });
        });


        // Mặc định chọn thứ Hai của tuần tiếp theo
        const nextMonday = getMonday(new Date());
        nextMonday.setDate(nextMonday.getDate() + 7);

        weekInput.value =
            nextMonday.getFullYear() + "-" +
            String(nextMonday.getMonth() + 1).padStart(2, "0") + "-" +
            String(nextMonday.getDate()).padStart(2, "0");
        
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
   GỬI ĐĂNG KÝ LỊCH - FIRESTORE
   TỰ ĐỘNG KHÓA THỨ SÁU 23:59
=================================== */

window.submitSchedule = async function() {

    const message = document.getElementById("scheduleMessage");

    try {

        // Kiểm tra tài khoản đăng nhập
        if (!currentUser || !currentUser.uid) {
            alert("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại!");
            return;
        }

        if (!weekInput.value) {
            message.textContent = "Vui lòng chọn tuần đăng ký!";
            message.style.color = "red";
            return;
        }

        // Tính thời điểm khóa:
        // Thứ Hai của tuần đăng ký trừ 3 ngày = thứ Sáu tuần trước
        
        // Đọc trạng thái khóa/mở từ Firestore
        const settingsDoc = await window.db
            .collection("registrationSettings")
            .doc(weekInput.value)
            .get();

        const settings = settingsDoc.exists ? settingsDoc.data() : {};
        const override = settings.manualOverride || "auto";

        // Tính hạn đăng ký: thứ Sáu tuần trước, 23:59
        const deadline = new Date(
            weekInput.value + "T00:00:00"
        );

        deadline.setDate(deadline.getDate() - 3);
        deadline.setHours(23, 59, 59, 999);

        const isLocked =
            override === "locked" ||
            (override !== "unlocked" && new Date() > deadline);

        if (isLocked) {
            message.textContent =
                "Đã khóa đăng ký! Admin đã khóa hoặc đã hết hạn đăng ký.";

            message.style.color = "red";
            return;
        }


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

            message.textContent =
                "Bạn cần chọn ca làm cho đủ 7 ngày!";

            message.style.color = "red";
            return;
        }

        // Tạo dữ liệu đăng ký
        const newRequest = {
            uid: currentUser.uid,
            name: currentUser.name || "",
            username: currentUser.email || currentUser.username || "",
            weekStart: weekInput.value,
            schedule: schedule,
            note: document.getElementById("note").value,
            status: "Chờ duyệt",
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        // Mỗi nhân viên chỉ có một đăng ký cho mỗi tuần
        const requestId = currentUser.uid + "_" + weekInput.value;

        await window.db
            .collection("shiftRequests")
            .doc(requestId)
            .set(newRequest);

        message.textContent =
            "Đăng ký lịch thành công! Vui lòng chờ Admin duyệt.";

        message.style.color = "green";

    } catch (error) {

        console.error("Lỗi gửi đăng ký lịch:", error);

        message.textContent =
            "Không thể gửi đăng ký lịch. Vui lòng thử lại!";

        message.style.color = "red";
    }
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
    const eventsPanel = document.getElementById("eventsPanel");
    const exportPanel = document.getElementById("exportPanel");
    const passwordPanel = document.getElementById("passwordPanel");

    const scheduleMenu = document.getElementById("scheduleMenu");
    const accountMenu = document.getElementById("accountMenu");
    const eventMenu = document.getElementById("eventMenu");
    const exportMenu = document.getElementById("exportMenu");
    const passwordMenu = document.getElementById("passwordMenu");

    // Ẩn tất cả khu vực
    [
        schedulePanel,
        accountPanel,
        eventsPanel,
        exportPanel,
        passwordPanel
    ].forEach(panel => {
        if (panel) panel.style.display = "none";
    });

    // Bỏ active tất cả menu
    [
        scheduleMenu,
        accountMenu,
        eventMenu,
        exportMenu,
        passwordMenu
    ].forEach(button => {
        if (button) button.classList.remove("active");
    });

    // Hiển thị khu vực được chọn
    if (menu === "schedule") {

        schedulePanel.style.display = "block";
        scheduleMenu.classList.add("active");
        renderAdminRequests();

    } else if (menu === "accounts") {

        accountPanel.style.display = "block";
        accountMenu.classList.add("active");
        renderAccountRequests();

    } else if (menu === "events") {

        eventsPanel.style.display = "block";
        eventMenu.classList.add("active");
        renderWorkEventsAdmin();

    } else if (menu === "export") {

        exportPanel.style.display = "block";
        exportMenu.classList.add("active");

        const exportWeek = document.getElementById("exportWeek");

        if (exportWeek && adminWeek) {
            exportWeek.value = adminWeek.value;
        }

    } else if (menu === "password") {

        passwordPanel.style.display = "block";
        passwordMenu.classList.add("active");

    }
};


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

            
eventForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const title = document.getElementById("eventTitle").value.trim();
    const date = document.getElementById("eventDate").value;
    const description = document.getElementById("eventDescription").value.trim();

    if (!title || !date || !description) {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    if (!window.db) {
        alert("Firebase chưa kết nối!");
        return;
    }

    try {
        const eventData = {
            title: title,
            date: date,
            description: description,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (editingEventId !== null) {
            // Cập nhật sự kiện trên Firestore
            await window.db.collection("workEvents")
                .doc(String(editingEventId))
                .update(eventData);
        } else {
            // Thêm sự kiện mới vào Firestore
            await window.db.collection("workEvents").add({
                ...eventData,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }

        editingEventId = null;
        this.reset();

        document.getElementById("eventSubmitBtn").textContent =
            "Thêm sự kiện";

        alert("Đã lưu sự kiện lên Firebase!");

    } catch (error) {
        console.error("Lỗi lưu sự kiện:", error);
        alert("Không thể lưu sự kiện: " + error.message);
    }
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
        window.deleteWorkEvent = async function(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa sự kiện này?")) {
        return;
    }

    if (!window.db) {
        alert("Firebase chưa kết nối!");
        return;
    }

    try {
        await window.db.collection("workEvents")
            .doc(String(id))
            .delete();

        alert("Đã xóa sự kiện!");

    } catch (error) {
        console.error("Lỗi xóa sự kiện:", error);
        alert("Không thể xóa sự kiện: " + error.message);
    }
};


        // Hiển thị sự kiện lần đầu
        renderWorkEventsAdmin();
//============================================
// Xuất ảnh lịch làm việc
//============================================
        
window.exportAdminScheduleImage = async function() {
    const message = document.getElementById("exportMessage");
    const weekInput = document.getElementById("exportWeek");

    try {
        if (!weekInput || !weekInput.value) {
            if (message) {
                message.style.color = "red";
                message.textContent = "Vui lòng chọn tuần cần xuất!";
            }
            return;
        }

        // Chuẩn hóa ngày được chọn về thứ 2 đầu tuần
        const monday = getAdminMonday(
            new Date(weekInput.value + "T00:00:00")
        );

        const toISODate = date => {
            return date.getFullYear() + "-" +
                String(date.getMonth() + 1).padStart(2, "0") + "-" +
                String(date.getDate()).padStart(2, "0");
        };

        const selectedWeek = toISODate(monday);

        const dayNames = [
            "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5",
            "Thứ 6", "Thứ 7", "Chủ nhật"
        ];

        const weekDays = dayNames.map((name, index) => {
            const date = new Date(monday);
            date.setDate(monday.getDate() + index);

            return {
                name,
                date,
                iso: toISODate(date),
                displayDate: String(date.getDate()).padStart(2, "0") +
                    "/" + String(date.getMonth() + 1).padStart(2, "0")
            };
        });

        // Lấy lịch đăng ký trong tuần
        const snapshot = await window.db
            .collection("shiftRequests")
            .where("weekStart", "==", selectedWeek)
            .get();

        const weeklyRequests = [];

        snapshot.forEach(doc => {
            weeklyRequests.push(doc.data());
        });
        // Lấy danh sách Promotion / sự kiện
        const events = getWorkEvents();

        // Tạo Canvas
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // CHỈ CÒN CỘT NHÂN VIÊN VÀ 7 NGÀY
        const widths = {
            name: 360,
            day: 330
        };

        const tableWidth = widths.name + widths.day * 7;

        const margin = 90;
        const titleHeight = 190;
        const headerHeight = 190;
        const rowHeight = 125;

        // Chiều cao dành cho Promotion
        const eventLineHeight = 90;

        const maxEventsPerDay = Math.max(
            0,
            ...weekDays.map(day =>
                events.filter(event => event.date === day.iso).length
            )
        );

        const extraEventHeight = maxEventsPerDay > 0
            ? maxEventsPerDay * eventLineHeight + 20
            : 0;

        const actualHeaderHeight = headerHeight + extraEventHeight;

        const legendHeight = 125;
        const footerHeight = 90;

        canvas.width = tableWidth + margin * 2;

        canvas.height = titleHeight + actualHeaderHeight +
            Math.max(weeklyRequests.length, 1) * rowHeight +
            legendHeight + footerHeight + margin * 2;

        // Nền trắng
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Hàm vẽ chữ tự xuống dòng
        function drawWrappedText(text, x, y, maxWidth, lineHeight, maxLines) {
            const words = String(text ?? "").split(/\s+/);
            let line = "";
            let lineCount = 0;

            for (let i = 0; i < words.length; i++) {
                const testLine = line ? line + " " + words[i] : words[i];

                if (ctx.measureText(testLine).width > maxWidth && line) {
                    ctx.fillText(line, x, y + lineCount * lineHeight);
                    lineCount++;
                    line = words[i];

                    if (maxLines && lineCount >= maxLines) {
                        line = "";
                        break;
                    }
                } else {
                    line = testLine;
                }
            }

            if (line && (!maxLines || lineCount < maxLines)) {
                ctx.fillText(line, x, y + lineCount * lineHeight);
            }
        }

        // Tiêu đề ảnh
        let y = margin;

        ctx.textAlign = "center";
        ctx.fillStyle = "#172554";
        ctx.font = "bold 64px Arial";

        ctx.fillText(
            "DREAMGAME PARTIME",
            canvas.width / 2,
            y + 65
        );

        ctx.fillStyle = "#334155";
        ctx.font = "bold 34px Arial";

        ctx.fillText(
            "LỊCH LÀM VIỆC TUẦN " +
            weekDays[0].displayDate + " - " +
            weekDays[6].displayDate,
            canvas.width / 2,
            y + 125
        );

        y += titleHeight;

        // Tạo các cột: NHÂN VIÊN + 7 NGÀY
        const columns = [
            {
                title: "NHÂN VIÊN",
                width: widths.name
            },
            ...weekDays.map(day => ({
                title: day.name + "\n" + day.displayDate,
                width: widths.day,
                day
            }))
        ];

        let x = margin;

        columns.forEach(column => {
            ctx.fillStyle = "#1e3a8a";
            ctx.fillRect(x, y, column.width, actualHeaderHeight);

            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, column.width, actualHeaderHeight);

            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.font = "bold 27px Arial";

            const titleLines = column.title.split("\n");

            titleLines.forEach((line, index) => {
                ctx.fillText(
                    line,
                    x + column.width / 2,
                    y + 48 + index * 42
                );
            });

            // HIỂN THỊ PROMOTION BÊN DƯỚI NGÀY
            if (column.day) {
                const dayEvents = events.filter(event =>
                    event.date === column.day.iso
                );

                dayEvents.forEach((event, index) => {
                    const eventY = y + 125 + index * eventLineHeight;

                    // Tiêu đề sự kiện - chữ lớn, căn giữa
                    ctx.textAlign = "center";
                    ctx.font = "bold 40px Arial";
                    ctx.fillStyle = "#fef08a";

                    drawWrappedText(
                        event.title || "Sự kiện",
                        x + column.width / 2,
                        eventY + 15,
                        column.width - 28,
                        45,
                        2
                    );

                    // Nội dung sự kiện - căn giữa
                    ctx.textAlign = "center";
                    ctx.font = "22px Arial";
                    ctx.fillStyle = "#ffffff";

                    drawWrappedText(
                        event.description || "",
                        x + column.width / 2,
                        eventY + 105,
                        column.width - 28,
                        28,
                        2
                    );
                });
            }

            x += column.width;
        });

        y += actualHeaderHeight;

        // Màu ca làm
        const shiftColors = {
            OFF: "#fee2e2",
            ALL: "#dcfce7",
            S5: "#dbeafe",
            C13: "#ffedd5"
        };

        // Nếu chưa có nhân viên đăng ký
        if (weeklyRequests.length === 0) {
            ctx.fillStyle = "#475569";
            ctx.font = "28px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "Chưa có nhân viên đăng ký lịch trong tuần này.",
                canvas.width / 2,
                y + 75
            );

            y += rowHeight;

        } else {

            // Vẽ từng nhân viên
            weeklyRequests.forEach((request, rowIndex) => {
                let cellX = margin;
                const rowY = y;

                ctx.fillStyle = rowIndex % 2 === 0
                    ? "#f8fafc"
                    : "#eef2ff";

                ctx.fillRect(margin, rowY, tableWidth, rowHeight);

                // Tên nhân viên
                ctx.strokeStyle = "#cbd5e1";
                ctx.lineWidth = 2;

                ctx.strokeRect(
                    cellX,
                    rowY,
                    widths.name,
                    rowHeight
                );

                ctx.fillStyle = "#0f172a";
                ctx.textAlign = "left";
                ctx.font = "bold 25px Arial";

                drawWrappedText(
                    request.name || request.username || "Nhân viên",
                    cellX + 18,
                    rowY + 52,
                    widths.name - 36,
                    32,
                    2
                );

                cellX += widths.name;

                // Ca làm từ thứ 2 đến chủ nhật
                weekDays.forEach((day, dayIndex) => {
                    const scheduleItem = (request.schedule || []).find(
                        item => item.day === day.name
                    ) || (request.schedule || [])[dayIndex];

                    const shift = scheduleItem?.shift || "—";

                    ctx.fillStyle = shiftColors[shift] || "#ffffff";

                    ctx.fillRect(
                        cellX,
                        rowY,
                        widths.day,
                        rowHeight
                    );

                    ctx.strokeStyle = "#cbd5e1";

                    ctx.strokeRect(
                        cellX,
                        rowY,
                        widths.day,
                        rowHeight
                    );

                    ctx.fillStyle = "#0f172a";
                    ctx.textAlign = "center";
                    ctx.font = "bold 30px Arial";

                    ctx.fillText(
                        shift,
                        cellX + widths.day / 2,
                        rowY + 73
                    );

                    cellX += widths.day;
                });

                y += rowHeight;
            });
        }

        // Chú thích ca làm
        y += 35;

        ctx.textAlign = "left";
        ctx.font = "bold 24px Arial";
        ctx.fillStyle = "#0f172a";

        ctx.fillText("CHÚ THÍCH:", margin, y + 28);

        const legends = [
            { text: "OFF - Nghỉ", color: shiftColors.OFF },
            { text: "ALL - 8 tiếng", color: shiftColors.ALL },
            { text: "S5 - 08h đến 16h", color: shiftColors.S5 },
            { text: "C13 - 15h đến 23h", color: shiftColors.C13 }
        ];

        let legendX = margin + 180;

        legends.forEach(legend => {
            ctx.fillStyle = legend.color;
            ctx.fillRect(legendX, y, 36, 36);

            ctx.strokeStyle = "#94a3b8";
            ctx.strokeRect(legendX, y, 36, 36);

            ctx.fillStyle = "#334155";
            ctx.font = "21px Arial";

            ctx.fillText(
                legend.text,
                legendX + 48,
                y + 27
            );

            legendX += 420;
        });

        // Chân ảnh
        ctx.fillStyle = "#64748b";
        ctx.font = "18px Arial";
        ctx.textAlign = "right";

        ctx.fillText(
            "DREAMGAME PARTIME",
            canvas.width - margin,
            canvas.height - 35
        );

        // Xuất ảnh PNG
        const imageURL = canvas.toDataURL("image/png");

        const downloadLink = document.createElement("a");

        downloadLink.href = imageURL;
        downloadLink.download =
            "lich-lam-viec-" + selectedWeek + ".png";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        if (message) {
            message.style.color = "green";
            message.textContent =
                "Đã tạo ảnh PNG lịch làm việc thành công!";
        }

    } catch (error) {
        console.error("Lỗi xuất ảnh lịch làm việc:", error);

        if (message) {
            message.style.color = "red";
            message.textContent =
                "Không thể xuất ảnh. Vui lòng mở Console (F12) để xem lỗi.";
        }
    }
};


 /* ===================================
           HIỂN THỊ DANH SÁCH ĐĂNG KÝ
=================================== */

/* ===================================
   HIỂN THỊ DANH SÁCH ĐĂNG KÝ
   LẤY DỮ LIỆU TỪ FIRESTORE
=================================== */

// Lưu danh sách lịch đăng ký lấy từ Firebase
window.adminRequests = [];

window.renderAdminRequests = async function() {

    const tbody = document.getElementById("adminScheduleBody");

    if (!tbody) return;

    const selectedWeek = adminWeek.value;

    tbody.innerHTML = `
        <tr>
            <td colspan="12">Đang tải lịch đăng ký...</td>
        </tr>
    `;

    try {

        // Lấy lịch đăng ký theo tuần từ Firestore
        const snapshot = await window.db
            .collection("shiftRequests")
            .where("weekStart", "==", selectedWeek)
            .get();

        window.adminRequests = snapshot.docs.map(doc => ({
            docId: doc.id,
            ...doc.data()
        }));

        const weeklyRequests = window.adminRequests;

        tbody.innerHTML = "";

        // Thống kê tổng số đăng ký
        document.getElementById("totalRequests").textContent =
            weeklyRequests.length;

        // Thống kê chờ duyệt
        document.getElementById("pendingRequests").textContent =
            weeklyRequests.filter(item =>
                item.status === "Chờ duyệt"
            ).length;

        // Thống kê đã duyệt
        document.getElementById("approvedRequests").textContent =
            weeklyRequests.filter(item =>
                item.status === "Đã duyệt"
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
        weeklyRequests.forEach((request, index) => {

            const row = document.createElement("tr");

            const docId = request.docId;

            // Tạo các ô ca làm
            const shiftCells = (request.schedule || []).map((day, dayIndex) => `
                <td>
                    <select
                        id="admin-shift-${docId}-${dayIndex}"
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
                        onclick="updateRequestStatus('${docId}', 'Đã duyệt')">
                        Duyệt
                    </button>

                    <button class="reject-btn"
                        onclick="updateRequestStatus('${docId}', 'Từ chối')">
                        Từ chối
                    </button>
                `;

            } else {

                actionButtons = `
                    <button onclick="updateRequestStatus('${docId}', 'Chờ duyệt')">
                        Mở lại
                    </button>
                `;
            }

            // Nút lưu chỉnh sửa ca
            actionButtons += `
                <button class="approve-btn"
                    onclick="updateAdminSchedule('${docId}')">
                    Lưu chỉnh sửa
                </button>
            `;

            // Ghép nội dung hàng
            row.innerHTML = `
                <td>${index + 1}</td>
                <td></td>
                ${shiftCells}
                <td></td>
                <td class="${statusClass}"></td>
                <td>${actionButtons}</td>
            `;

            // Hiển thị thông tin an toàn
            row.children[1].textContent = request.name || "";
            row.children[9].textContent = request.note || "Không có";
            row.children[10].textContent = request.status || "Chờ duyệt";

            tbody.appendChild(row);
        });

    } catch (error) {

        console.error("Lỗi tải lịch đăng ký:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="12">
                    Không thể tải danh sách lịch đăng ký.
                </td>
            </tr>
        `;
    }
};


/* ===================================
   DUYỆT HOẶC TỪ CHỐI ĐĂNG KÝ
   CẬP NHẬT FIRESTORE
=================================== */

window.updateRequestStatus = async function(docId, status) {

    try {

        await window.db
            .collection("shiftRequests")
            .doc(docId)
            .update({
                status: status,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

        alert("Đã cập nhật trạng thái đăng ký!");

        await renderAdminRequests();

    } catch (error) {

        console.error("Lỗi cập nhật trạng thái:", error);

        alert("Không thể cập nhật trạng thái đăng ký!");
    }
};


/* ===================================
   ADMIN CHỈNH SỬA CA LÀM
   LƯU LÊN FIRESTORE
=================================== */

window.updateAdminSchedule = async function(docId) {

    const request = window.adminRequests.find(
        item => item.docId === docId
    );

    if (!request) {
        alert("Không tìm thấy lịch đăng ký!");
        return;
    }

    try {

        // Lấy lại lịch hiện tại
        const updatedSchedule = [...request.schedule];

        // Cập nhật ca làm của 7 ngày
        for (let i = 0; i < 7; i++) {

            const select = document.getElementById(
                `admin-shift-${docId}-${i}`
            );

            if (!select) continue;

            updatedSchedule[i] = {
                ...updatedSchedule[i],
                shift: select.value
            };
        }

        // Lưu lịch mới lên Firestore
        await window.db
            .collection("shiftRequests")
            .doc(docId)
            .update({
                schedule: updatedSchedule,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

        alert("Đã cập nhật lịch làm của nhân viên!");

        await renderAdminRequests();

    } catch (error) {

        console.error("Lỗi chỉnh sửa lịch:", error);

        alert("Không thể lưu chỉnh sửa lịch!");
    }
};




/* ===================================
   QUẢN LÝ TÀI KHOẢN NHÂN VIÊN
=================================== */

// Lưu danh sách nhân viên lấy từ Firebase
window.accountUsers = [];

// Hiển thị danh sách tài khoản
window.renderAccountRequests = async function() {

    const tbody = document.getElementById("accountRequestBody");

    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="6">Đang tải danh sách nhân viên...</td>
        </tr>
    `;

    try {

        const snapshot = await window.db
            .collection("users")
            .where("role", "==", "employee")
            .get();

        window.accountUsers = snapshot.docs.map(doc => ({
            uid: doc.id,
            ...doc.data()
        }));

        tbody.innerHTML = "";

        if (window.accountUsers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">Chưa có tài khoản nhân viên.</td>
                </tr>
            `;
            return;
        }

        window.accountUsers.forEach((user, index) => {

            const row = document.createElement("tr");

            const status = user.status || "pending";

            const statusText =
                status === "active" || status === "approved" ? "Đã duyệt" :
                status === "rejected" ? "Từ chối" :
                "Chờ duyệt";

            const actionCell = document.createElement("td");

            if (status === "pending") {

                actionCell.innerHTML = `
                    <button class="approve-btn"
                        onclick="updateAccountStatus(${index}, 'active')">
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
            row.children[3].textContent = user.email || "";

            row.appendChild(actionCell);
            tbody.appendChild(row);
        });

    } catch (error) {

        console.error("Lỗi tải danh sách nhân viên:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="6">Không thể tải danh sách nhân viên.</td>
            </tr>
        `;
    }
};


// Cập nhật trạng thái tài khoản
window.updateAccountStatus = async function(index, status) {

    const user = window.accountUsers[index];

    if (!user) {
        alert("Không tìm thấy tài khoản!");
        return;
    }

    try {

        await window.db
            .collection("users")
            .doc(user.uid)
            .update({
                status: status
            });

        alert("Đã cập nhật trạng thái tài khoản!");

        await renderAccountRequests();

    } catch (error) {

        console.error("Lỗi cập nhật tài khoản:", error);
        alert("Không thể cập nhật tài khoản!");
    }
};



// Xóa tài khoản nhân viên và toàn bộ lịch đăng ký
window.deleteEmployee = async function(index) {

    const user = window.accountUsers[index];

    if (!user) {
        alert("Không tìm thấy tài khoản nhân viên!");
        return;
    }

    const confirmDelete = confirm(
        `Bạn có chắc chắn muốn xóa tài khoản của ${user.name || user.email} không?\n\n` +
        "Toàn bộ lịch đăng ký của nhân viên này cũng sẽ bị xóa!"
    );

    if (!confirmDelete) return;

    try {

        const uid = user.uid;

        // 1. Tìm toàn bộ lịch đăng ký của nhân viên
        const requestsSnapshot = await window.db
            .collection("shiftRequests")
            .where("uid", "==", uid)
            .get();

        // 2. Xóa các lịch đăng ký
        const batch = window.db.batch();

        requestsSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });

        // 3. Xóa hồ sơ nhân viên
        const userRef = window.db
            .collection("users")
            .doc(uid);

        batch.delete(userRef);

        // 4. Thực hiện xóa
        await batch.commit();

        alert(
            `Đã xóa tài khoản ${user.name || user.email} và ` +
            `${requestsSnapshot.size} lịch đăng ký!`
        );

        // 5. Tải lại danh sách
        await renderAccountRequests();

    } catch (error) {

        console.error("Lỗi xóa tài khoản:", error);

        alert("Không thể xóa tài khoản hoặc dữ liệu liên quan!");

    }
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

async function logout() {
    try {
        localStorage.removeItem("currentUser");

        if (window.auth) {
            await window.auth.signOut();
        }

        window.location.href = "index.html";

    } catch (error) {
        console.error("Lỗi đăng xuất:", error);
        alert("Không thể đăng xuất. Vui lòng thử lại!");
    }
}

/* ===================================
   KIỂM TRA TRẠNG THÁI ĐĂNG KÝ
=================================== */

async function checkRegistrationDeadline() {
    const weekInput = document.getElementById("weekStart");
    const submitBtn = document.getElementById("submitScheduleBtn");
    const message = document.getElementById("scheduleMessage");

    if (!weekInput || !submitBtn || !message || !weekInput.value) return;

    try {
        const weekStart = weekInput.value;

        // Đọc trạng thái khóa/mở từ Firestore
        const doc = await window.db
            .collection("registrationSettings")
            .doc(weekStart)
            .get();

        const settings = doc.exists ? doc.data() : {};
        const override = settings.manualOverride || "auto";

        // Tính hạn đăng ký: thứ Sáu tuần trước, 23:59
        const deadline = new Date(weekStart + "T00:00:00");
        deadline.setDate(deadline.getDate() - 3);
        deadline.setHours(23, 59, 59, 999);

        let isLocked = false;

        if (override === "locked") {
            isLocked = true;
        } else if (override === "unlocked") {
            isLocked = false;
        } else {
            isLocked = new Date() > deadline;
        }

        submitBtn.disabled = isLocked;

        if (isLocked) {
            message.textContent =
                "Đã khóa đăng ký! Admin đã khóa hoặc đã hết hạn đăng ký.";
            message.style.color = "red";
        } else {
            message.textContent = "";
        }

    } catch (error) {
        console.error("Lỗi kiểm tra trạng thái đăng ký:", error);

        submitBtn.disabled = true;
        message.textContent =
            "Không thể kiểm tra trạng thái đăng ký. Vui lòng tải lại trang.";
        message.style.color = "red";
    }
}

// Kiểm tra khi mở trang
const employeeWeekInput = document.getElementById("weekStart");

if (employeeWeekInput) {
    employeeWeekInput.addEventListener("change", checkRegistrationDeadline);

    checkRegistrationDeadline();

    setInterval(checkRegistrationDeadline, 30000);
}

/* ===================================
   QUẢN LÝ KHÓA / MỞ ĐĂNG KÝ
=================================== */

window.loadRegistrationControl = async function() {
    const weekInput = document.getElementById("adminWeek");
    const status = document.getElementById("registrationStatus");
    const message = document.getElementById("registrationMessage");

    if (!weekInput || !weekInput.value || !window.db) return;

    try {
        const weekStart = weekInput.value;

        const doc = await window.db
            .collection("registrationSettings")
            .doc(weekStart)
            .get();

        const settings = doc.exists ? doc.data() : {};
        const override = settings.manualOverride || "auto";

        const deadline = new Date(weekStart + "T00:00:00");
        deadline.setDate(deadline.getDate() - 3);
        deadline.setHours(23, 59, 59, 999);

        let isLocked = false;
        let statusText = "";

        if (override === "locked") {
            isLocked = true;
            statusText = "Đã khóa thủ công";
        } else if (override === "unlocked") {
            isLocked = false;
            statusText = "Đang mở thủ công";
        } else {
            isLocked = new Date() > deadline;
            statusText = isLocked
                ? "Đã tự động khóa"
                : "Đang mở theo lịch tự động";
        }

        status.textContent = statusText;
        status.style.color = isLocked ? "red" : "green";

        message.textContent = "";

    } catch (error) {
        console.error("Lỗi tải trạng thái đăng ký:", error);
        status.textContent = "Không tải được trạng thái";
        message.textContent = "Vui lòng kiểm tra kết nối Firebase.";
    }
};


window.setRegistrationLock = async function(action) {
    const weekInput = document.getElementById("adminWeek");
    const message = document.getElementById("registrationMessage");

    if (!weekInput || !weekInput.value) {
        message.textContent = "Vui lòng chọn tuần trước!";
        return;
    }

    try {
        const weekStart = weekInput.value;

        let manualOverride = "auto";

        if (action === true) {
            manualOverride = "locked";
        } else if (action === false) {
            manualOverride = "unlocked";
        } else if (action === "auto") {
            manualOverride = "auto";
        }

        const lockAt = new Date(weekStart + "T00:00:00");
            lockAt.setDate(lockAt.getDate() - 3);
            lockAt.setHours(23, 59, 59, 999);

            await window.db
                .collection("registrationSettings")
                .doc(weekStart)
                .set({
                    weekStart: weekStart,
                    manualOverride: manualOverride,
                    lockAt: firebase.firestore.Timestamp.fromDate(lockAt),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });

        message.textContent = "Đã cập nhật trạng thái đăng ký!";
        message.style.color = "green";

        await window.loadRegistrationControl();

    } catch (error) {
        console.error("Lỗi cập nhật trạng thái:", error);
        message.textContent =
            "Không thể cập nhật. Có thể Firestore Rules chưa cho phép thao tác.";
        message.style.color = "red";
    }
};


/* Tải trạng thái khi mở trang và khi đổi tuần */
const registrationWeekInput = document.getElementById("adminWeek");

if (registrationWeekInput) {
    registrationWeekInput.addEventListener(
        "change",
        window.loadRegistrationControl
    );

    window.loadRegistrationControl();
}

// ===================================
// ĐỒNG BỘ SỰ KIỆN REALTIME FIRESTORE
// ===================================

let workEventsUnsubscribe = null;

window.auth.onAuthStateChanged(user => {

    if (workEventsUnsubscribe) {
        workEventsUnsubscribe();
        workEventsUnsubscribe = null;
    }

    if (!user || !window.db) return;

    workEventsUnsubscribe = window.db
        .collection("workEvents")
        .orderBy("date")
        .onSnapshot(snapshot => {

            window.workEventsCache = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Cập nhật danh sách sự kiện Admin
            if (typeof window.renderWorkEventsAdmin === "function") {
                window.renderWorkEventsAdmin();
            }

            // Cập nhật lịch sự kiện nhân viên
            if (typeof window.renderEmployeeEvents === "function") {
                window.renderEmployeeEvents();
            }

        }, error => {
            console.error("Lỗi đồng bộ sự kiện:", error);
        });

});
            /* ===================================
            POPUP XEM BẢNG CA LÀM
            =================================== */

            window.openShiftGuide = function() {
                const modal = document.getElementById("shiftGuideModal");

                if (modal) {
                    modal.style.display = "flex";
                }
            };

            window.closeShiftGuide = function() {
                const modal = document.getElementById("shiftGuideModal");

                if (modal) {
                    modal.style.display = "none";
                }
            };

            window.closeShiftGuideOutside = function(event) {
                if (event.target.id === "shiftGuideModal") {
                    closeShiftGuide();
                }
            };

// ===================================
// QUÊN MẬT KHẨU
// ===================================

window.forgotPassword = async function() {
    const email = document
        .getElementById("loginUsername")
        .value.trim()
        .toLowerCase();

    const message = document.getElementById("loginMessage");

    if (!email) {
        message.style.color = "red";
        message.textContent = "Vui lòng nhập email trước!";
        document.getElementById("loginUsername").focus();
        return;
    }

    try {
        await window.auth.sendPasswordResetEmail(email);

        message.style.color = "green";
        message.textContent =
            "Đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra Gmail và thư Spam!";

    } catch (error) {
        console.error("Lỗi gửi email:", error);

        message.style.color = "red";

        if (error.code === "auth/invalid-email") {
            message.textContent = "Địa chỉ email không hợp lệ!";
        } else if (error.code === "auth/too-many-requests") {
            message.textContent = "Bạn thử quá nhiều lần. Vui lòng thử lại sau!";
        } else {
            message.textContent =
                "Không gửi được email. Vui lòng thử lại sau!";
        }
    }
};

let selectedLoginType = "employee";

window.switchLoginType = function(type) {
    selectedLoginType = type;

    const adminTab = document.getElementById("adminLoginTab");
    const employeeTab = document.getElementById("employeeLoginTab");

    const title = document.getElementById("loginTitle");
    const description = document.getElementById("loginDescription");
    const submitBtn = document.getElementById("loginSubmitBtn");
    const message = document.getElementById("loginMessage");

    adminTab.classList.toggle("active", type === "admin");
    employeeTab.classList.toggle("active", type === "employee");

    if (type === "admin") {
        title.textContent = "Đăng nhập Quản trị viên";
        description.textContent = "Dành riêng cho tài khoản quản trị hệ thống";
        submitBtn.textContent = "Đăng nhập Admin";
    } else {
        title.textContent = "Đăng nhập Nhân viên";
        description.textContent = "Đăng nhập để đăng ký lịch làm việc";
        submitBtn.textContent = "Đăng nhập Nhân viên";
    }

    message.textContent = "";
};
