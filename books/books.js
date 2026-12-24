// The books page sign-up. Sends the address to Kit and shows the answer in
// place. Without this script the form still works and opens Kit's own page.
(() => {
  const form = document.getElementById("signup-form");
  if (!form) return;
  const status = document.getElementById("signup-status");
  const button = form.querySelector("button");
  const FAILED = "That didn’t go through. Please try again.";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    button.disabled = true;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const answer = await res.json();
      if (answer.status === "success") {
        const done = document.createElement("p");
        done.className = "signup-done";
        done.tabIndex = -1;
        done.textContent = "Thanks. Now check your email and confirm your address.";
        form.replaceWith(done);
        done.focus();
        return;
      }
      if (answer.status === "quarantined" && answer.url) {
        // Kit wants to check this is a person; its page finishes the sign-up.
        window.location.assign(answer.url);
        return;
      }
      status.textContent = answer.errors?.messages?.[0] || FAILED;
    } catch {
      status.textContent = FAILED;
    }
    button.disabled = false;
  });
})();
