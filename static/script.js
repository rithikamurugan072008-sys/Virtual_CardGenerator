document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("profile-form");
  const nameInput = document.getElementById("name");
  const bioInput = document.getElementById("bio");
  const imageUrlInput = document.getElementById("image_url");
  const bioCounter = document.getElementById("bio-counter");
  const submitBtn = document.getElementById("submit-btn");
  const errorBanner = document.getElementById("error-banner");
  const errorMessage = document.getElementById("error-message");
  const cardContainer = document.getElementById("card-container");

  const maxBioLength = Number(bioCounter.dataset.max) || 200;
  const defaultBtnText = submitBtn.textContent.trim();

  function updateBioCounter() {
    const currentLength = bioInput.value.length;
    bioCounter.textContent = `${currentLength} / ${maxBioLength}`;
    bioCounter.classList.remove("is-warning", "is-exceeded");

    if (currentLength > maxBioLength) {
      bioCounter.classList.add("is-exceeded");
    } else if (currentLength >= Math.floor(maxBioLength * 0.85)) {
      bioCounter.classList.add("is-warning");
    }
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorBanner.hidden = false;
  }

  function clearError() {
    errorMessage.textContent = "";
    errorBanner.hidden = true;
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function createAvatarFallback(name) {
    const fallback = document.createElement("div");
    fallback.className = "profile-avatar-fallback";
    fallback.setAttribute("aria-label", `${name} avatar placeholder`);
    fallback.textContent = getInitials(name);
    return fallback;
  }

  function renderProfileCard(profile) {
    // Build the entire card safely from the server response using DOM APIs and textContent
    const card = document.createElement("article");
    card.className = "profile-card";

    const banner = document.createElement("div");
    banner.className = "profile-banner";
    banner.setAttribute("aria-hidden", "true");

    const body = document.createElement("div");
    body.className = "profile-body";

    const avatarWrapper = document.createElement("div");
    avatarWrapper.className = "avatar-wrapper";

    if (typeof profile.image_url === "string" && profile.image_url.startsWith("https://")) {
      const img = document.createElement("img");
      img.className = "profile-avatar";
      img.src = profile.image_url;
      img.alt = `${profile.name}'s profile picture`;
      img.referrerPolicy = "no-referrer";

      img.addEventListener("error", () => {
        avatarWrapper.replaceChildren(createAvatarFallback(profile.name));

        const existingNote = body.querySelector(".profile-image-note");
        if (!existingNote) {
          const note = document.createElement("p");
          note.className = "profile-image-note";
          note.textContent = "Image could not be loaded. Showing initials instead.";
          body.insertBefore(note, footer);
        }
      });

      avatarWrapper.appendChild(img);
    } else {
      avatarWrapper.appendChild(createAvatarFallback(profile.name));
    }

    const nameEl = document.createElement("h3");
    nameEl.className = "profile-name";
    nameEl.textContent = profile.name;

    const bioEl = document.createElement("p");
    bioEl.className = "profile-bio";
    bioEl.textContent = profile.bio;

    const footer = document.createElement("div");
    footer.className = "profile-footer";

    const statusPill = document.createElement("span");
    statusPill.className = "status-pill";

    const statusDot = document.createElement("span");
    statusDot.className = "status-dot";
    statusDot.setAttribute("aria-hidden", "true");

    const statusText = document.createElement("span");
    statusText.textContent = "Profile verified via Flask API";

    statusPill.appendChild(statusDot);
    statusPill.appendChild(statusText);
    footer.appendChild(statusPill);

    body.appendChild(avatarWrapper);
    body.appendChild(nameEl);
    body.appendChild(bioEl);
    body.appendChild(footer);

    card.appendChild(banner);
    card.appendChild(body);

    cardContainer.replaceChildren(card);
  }

  bioInput.addEventListener("input", updateBioCounter);
  updateBioCounter();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    const payload = {
      name: nameInput.value,
      bio: bioInput.value,
      image_url: imageUrlInput.value,
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Generating...";

    try {
      const response = await fetch("/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        showError("Received an unexpected response from the server.");
        return;
      }

      if (!response.ok || !data.success || !data.profile) {
        showError(data.error || "Unable to generate profile card. Please check your details.");
        return;
      }

      renderProfileCard(data.profile);
    } catch {
      showError("Could not connect to the server. Make sure Flask is running and try again.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = defaultBtnText;
    }
  });
});
