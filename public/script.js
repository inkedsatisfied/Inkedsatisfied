const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = bookingForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "SENDING...";

    try {
      const formData = Object.fromEntries(new FormData(bookingForm));

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Booking failed.");
      }

      alert("Your appointment request has been submitted.");
      bookingForm.reset();

    } catch (error) {
      alert("Unable to submit your request. Please try again later.");
    } finally {
      button.disabled = false;
      button.textContent = "SEND APPOINTMENT REQUEST ↗";
    }
  });
}
