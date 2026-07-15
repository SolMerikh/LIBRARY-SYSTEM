document.addEventListener("DOMContentLoaded", function () {

  const form = document.getElementById("recordForm");
  const studentNoInput = document.getElementById("studentNo");

  const preview = document.getElementById("studentPreview");

  const pName = document.getElementById("pName");
  const pCourse = document.getElementById("pCourse");
  const pYear = document.getElementById("pYear");

  const confirmStudentBtn = document.getElementById("confirmStudentBtn");

  // 🔹 Get PC number from URL
  const urlParams = new URLSearchParams(window.location.search);
  const pcNumber = urlParams.get("pc");


  /* =========================
     SEARCH STUDENT
  ========================= */

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const studentNo = studentNoInput.value.trim();

    if (!studentNo) {
      Swal.fire({
        icon: "warning",
        title: "Missing Student No.",
        text: "Please enter a student number.",
      });
      return;
    }

    fetch("get_student.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "studentNo=" + encodeURIComponent(studentNo)
    })
    .then(res => res.json())
    .then(data => {

      if (data.error) {
        Swal.fire({
          icon: "error",
          title: "Not Found",
          text: "Student number doesn't exist in database.",
        });
        preview.style.display = "none";
        return;
      }

      pName.textContent = data.name;
      pCourse.textContent = data.course;
      pYear.textContent = data.year;

      preview.style.display = "block";
    });
  });


  /* =========================
     CONFIRM LOGIN
  ========================= */

  confirmStudentBtn.addEventListener("click", function () {

    const studentNo = studentNoInput.value.trim();

    if (!studentNo) {
      Swal.fire({
        icon: "warning",
        title: "Missing Student No.",
        text: "Please enter a student number.",
      });
      return;
    }

    Swal.fire({
      title: "Library Computer Use & Privacy Notice",
      html: `
        <p>
        The library will record limited usage information such as student number, login time, and duration
        under the Data Privacy Act of 2012 (RA 10173).
        </p>
        <p><strong>No keystrokes, screen, email, or personal files are monitored.</strong></p>
        <br>
        <label style="font-size:14px;">
          <input type="checkbox" id="agreeCheckboxSwal"> I agree to the policy
        </label>
      `,
      icon: "info",
      showCancelButton: true,
      confirmButtonText: "Continue",
      cancelButtonText: "Cancel",

      preConfirm: () => {
        const checkbox = Swal.getPopup().querySelector('#agreeCheckboxSwal');
        if (!checkbox.checked) {
          Swal.showValidationMessage("You must agree before continuing.");
        }
      }
    }).then(result => {

      if (result.isConfirmed) {

        Swal.fire({
          icon: "success",
          title: "Verified",
          text: "Student verified and accepted.",
          timer: 1100,
          showConfirmButton: false
        });

        setTimeout(() => {
          window.location.href =
            `session.php?student=${encodeURIComponent(studentNo)}&pc=${encodeURIComponent(pcNumber)}`;
        }, 1200);
      }

    });

  });

});