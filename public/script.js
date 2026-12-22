const bookingForm = document.getElementById("bookingForm");
const formStatus = document.getElementById("formStatus");
const submitButton = bookingForm?.querySelector('button[type="submit"]');

if (bookingForm) {
  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    submitButton.disabled = true;
    submitButton.innerHTML = 'SENDING REQUEST <span>…</span>';
    formStatus.textContent = "";
    try {
      const payload = Object.fromEntries(new FormData(bookingForm).entries());
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Your request could not be sent.");
      formStatus.textContent = `${result.message} Reference: ${result.reference}`;
      bookingForm.reset();
    } catch (error) {
      formStatus.textContent = error.message || "Unable to submit. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'SEND APPOINTMENT REQUEST <span>↗</span>';
    }
  });
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
menuToggle?.addEventListener("click", () => {
  const open = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  navigation.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();
