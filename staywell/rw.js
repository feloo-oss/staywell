const hotels = [
  {
    id: "casa-morna",
    name: "Casa Morna",
    location: "Lisbon, Portugal",
    category: "Design hotels",
    price: 184,
    rating: 4.96,
    reviews: 128,
    badge: "Guest favorite",
    details: "A sunlit townhouse tucked between Lisbon's tiled lanes and leafy courtyards. Think slow breakfasts, original details, and a rooftop made for golden hour.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Rooftop terrace", "Breakfast included", "Walkable neighborhood", "Free Wi-Fi"],
    guestReviews: [{ name: "Amelia", text: "The loveliest base for exploring the city. We already want to come back." }]
  },
  {
    id: "fern-house",
    name: "The Fern House",
    location: "Ubud, Bali",
    category: "Nature escapes",
    price: 142,
    rating: 4.91,
    reviews: 96,
    badge: "Quiet retreat",
    details: "A handful of private villas hidden in the green heart of Ubud. Wake up to birdsong, take a dip in your plunge pool, and let the day unfold slowly.",
    image: "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Private pool", "Garden views", "Wellness treatments", "Restaurant"],
    guestReviews: [{ name: "Noah", text: "Peaceful, beautiful, and somehow even better than the photos." }]
  },
  {
    id: "salt-house",
    name: "Salt House",
    location: "Paros, Greece",
    category: "Beach stays",
    price: 216,
    rating: 4.89,
    reviews: 84,
    badge: "By the sea",
    details: "Whitewashed rooms, salty air, and the Aegean just beyond your door. Come for the beach, stay for long dinners under the bougainvillea.",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Beach access", "Sea view", "Outdoor dining", "Airport transfer"],
    guestReviews: [{ name: "Sofia", text: "Beautiful little hotel with the warmest team and the clearest water." }]
  },
  {
    id: "atelier-17",
    name: "Atelier 17",
    location: "Copenhagen, Denmark",
    category: "Design hotels",
    price: 198,
    rating: 4.94,
    reviews: 152,
    badge: "Design pick",
    details: "A calm, character-filled hideaway in the middle of Copenhagen. Locally made furniture, excellent coffee, and the city's best corners a short walk away.",
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Cafe downstairs", "Bicycle rental", "Pet friendly", "Free Wi-Fi"],
    guestReviews: [{ name: "Luca", text: "Thoughtful details everywhere and a perfect location for a long weekend." }]
  },
  {
    id: "lake-and-pine",
    name: "Lake & Pine",
    location: "Lake Bled, Slovenia",
    category: "Nature escapes",
    price: 168,
    rating: 4.97,
    reviews: 73,
    badge: "Nature escape",
    details: "A timber lodge for early lake swims and evenings by the fire. Mountain paths start right outside, and the little lakeside town is just around the bend.",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Lake access", "Fireplace", "Hiking trails", "Breakfast included"],
    guestReviews: [{ name: "Mia", text: "Fell asleep to rain on the roof and woke up to the most beautiful view." }]
  },
  {
    id: "casa-luna",
    name: "Casa Luna",
    location: "Oaxaca, Mexico",
    category: "City hideaways",
    price: 119,
    rating: 4.88,
    reviews: 110,
    badge: "Local favorite",
    details: "A colorful old home turned intimate guesthouse, steps from Oaxaca's markets and mezcal bars. The courtyard is a welcome pause from a day out.",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Courtyard", "Local breakfast", "Walking tours", "Air conditioning"],
    guestReviews: [{ name: "Jules", text: "So much personality, and the staff gave us our favorite food tips." }]
  },
  {
    id: "the-slow",
    name: "The Slow",
    location: "Canggu, Bali",
    category: "Beach stays",
    price: 205,
    rating: 4.9,
    reviews: 89,
    badge: "Poolside days",
    details: "A considered coastal stay for surf mornings and unhurried afternoons. Minimal rooms open onto tropical gardens, with the beach an easy stroll away.",
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Outdoor pool", "Surf lessons", "Garden", "Restaurant"],
    guestReviews: [{ name: "Ella", text: "We came for two nights and stayed for a week. That says it all." }]
  },
  {
    id: "house-of-kin",
    name: "House of Kin",
    location: "Kyoto, Japan",
    category: "City hideaways",
    price: 176,
    rating: 4.93,
    reviews: 141,
    badge: "Hidden gem",
    details: "A modern machiya-inspired stay on a quiet Kyoto lane. Sliding wood screens, a tiny garden, and thoughtful neighborhood recommendations make it feel like home.",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Private garden", "Tea set", "Transit nearby", "Free Wi-Fi"],
    guestReviews: [{ name: "Kenji", text: "A peaceful home between long days of seeing the city. Wonderful hosts." }]
  },
  {
    id: "cove-studio",
    name: "Cove Studio",
    location: "Ericeira, Portugal",
    category: "Beach stays",
    price: 154,
    rating: 4.87,
    reviews: 67,
    badge: "Coastal calm",
    details: "A bright coastal studio above the surf, with a little balcony for salty sunsets. An easy, welcoming base for beach days and seafood suppers.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1100&q=85",
    amenities: ["Ocean view", "Surfboard storage", "Kitchenette", "Free parking"],
    guestReviews: [{ name: "Rae", text: "Sunsets from the balcony are unreal. Great cafes just down the road." }]
  }
];

const storageKeys = {
  favorites: "staywell.favorites.v1",
  bookings: "staywell.bookings.v1",
  reviews: "staywell.reviews.v1",
  requests: "staywell.requests.v1",
  profile: "staywell.profile.v1",
  feedback: "staywell.feedback.v1"
};
const localDemoMode = window.location.protocol === "file:";
const state = {
  category: "All stays",
  destination: "",
  view: "explore",
  favorites: readStorage(storageKeys.favorites, []),
  bookings: readStorage(storageKeys.bookings, []),
  reviews: readStorage(storageKeys.reviews, {}),
  reviewSummaries: {},
  requests: readStorage(storageKeys.requests, []),
  profile: normalizeProfile(readStorage(storageKeys.profile, { name: "", email: "" })),
  feedback: readStorage(storageKeys.feedback, [])
};
const hotelGrid = document.querySelector("#hotel-grid");
const modalBackdrop = document.querySelector("#modal-backdrop");
const modalContent = document.querySelector("#modal-content");
const toast = document.querySelector("#toast");
let toastTimer;
let activeHotelId = null;
let csrfToken = "";

async function apiRequest(action, options = {}) {
  const method = options.method || "GET";
  const url = new URL("./api/index.php", window.location.href);
  url.searchParams.set("action", action);
  Object.entries(options.query || {}).forEach(([key, value]) => url.searchParams.set(key, value));

  if (method !== "GET" && !csrfToken) {
    let csrfResponse;
    try {
      csrfResponse = await fetch(`${url.origin}${url.pathname}?action=csrf`, {
        credentials: "same-origin",
        cache: "no-store"
      });
    } catch (error) {
      throw new Error("The Staywell API is unavailable. Check that the PHP backend is running.");
    }
    const csrfData = await csrfResponse.json().catch(() => null);
    if (!csrfResponse.ok || !csrfData || !csrfData.csrf_token) {
      throw new Error((csrfData && csrfData.error) || "Could not start a secure request.");
    }
    csrfToken = csrfData.csrf_token;
  }

  const headers = { Accept: "application/json" };
  if (method !== "GET") {
    headers["Content-Type"] = "application/json";
    headers["X-CSRF-Token"] = csrfToken;
  }
  let response;
  try {
    response = await fetch(url, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers,
      body: method === "GET" ? undefined : JSON.stringify(options.body || {})
    });
  } catch (error) {
    throw new Error("The Staywell API is unavailable. Check your connection and try again.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((result && result.error) || `The Staywell API returned an error (${response.status}).`);
  }
  if (!result || typeof result !== "object") {
    throw new Error("The Staywell API returned an invalid response.");
  }
  return result;
}

function readStorage(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return Array.isArray(fallback) && !Array.isArray(parsed) ? fallback : parsed;
  } catch (error) {
    window.setTimeout(() => showToast("Saved app data couldn't be loaded. Your browser storage may be unavailable."), 0);
    return fallback;
  }
}

function normalizeProfile(profile) {
  return {
    name: profile && typeof profile.name === "string" ? profile.name : "",
    email: profile && typeof profile.email === "string" ? profile.email : ""
  };
}

function saveStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    showToast("Couldn't save that change. Check your browser storage settings.");
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
}

function favoriteIcon(isFavorite) {
  return `<svg viewBox="0 0 24 24" fill="${isFavorite ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.8 8.6c0 5-8.8 10-8.8 10s-8.8-5-8.8-10a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z"></path></svg>`;
}

function getVisibleHotels() {
  let visible = hotels;
  if (state.view === "saved") {
    visible = visible.filter((hotel) => state.favorites.includes(hotel.id));
  } else if (state.view !== "explore") {
    visible = [];
  }
  if (state.category !== "All stays") {
    visible = visible.filter((hotel) => hotel.category === state.category);
  }
  const search = state.destination.trim().toLowerCase();
  if (search) {
    visible = visible.filter((hotel) =>
      `${hotel.name} ${hotel.location} ${hotel.category}`.toLowerCase().includes(search)
    );
  }
  return visible;
}

function renderHotels() {
  const visible = getVisibleHotels();
  const heading = document.querySelector("#stays-heading");
  const caption = document.querySelector("#results-caption");
  const clearButton = document.querySelector("#clear-filters");
  heading.textContent = state.view === "saved" ? "Your saved stays" : "Stays worth the trip";
  caption.textContent = state.destination
    ? `${visible.length} stay${visible.length === 1 ? "" : "s"} matching “${state.destination}”`
    : state.view === "saved" ? "All the places you have your eye on" : "Little places with a lot of character";
  clearButton.hidden = state.view !== "explore" || (!state.destination && state.category === "All stays");

  if (visible.length === 0) {
    const message = state.view === "saved" && state.favorites.length === 0
      ? "Save a stay to keep it close."
      : state.view === "trips" ? "Your next story starts here." : "Try another destination or stay type.";
    const title = state.view === "saved" ? "No saved stays yet" : state.view === "trips" ? "No trips booked yet" : "No stays found";
    hotelGrid.innerHTML = `<div class="empty-state"><strong>${title}</strong>${message}</div>`;
    return;
  }

  hotelGrid.innerHTML = visible.map((hotel) => {
    const isFavorite = state.favorites.includes(hotel.id);
    const reviewSummary = state.reviewSummaries[hotel.id];
    const liveCount = Number(reviewSummary && reviewSummary.review_count);
    const rating = liveCount > 0 ? Number(reviewSummary.average_rating) : hotel.rating;
    const reviewCount = liveCount > 0 ? liveCount : hotel.reviews;
    return `<article class="hotel-card" data-hotel-id="${escapeHtml(hotel.id)}" tabindex="0" aria-label="View ${escapeHtml(hotel.name)} details">
      <div class="hotel-image-wrap">
        <img class="hotel-image" src="${escapeHtml(hotel.image)}" alt="${escapeHtml(hotel.name)} in ${escapeHtml(hotel.location)}" loading="lazy">
        <span class="hotel-badge">${escapeHtml(hotel.badge)}</span>
        <button class="favorite-button${isFavorite ? " is-favorite" : ""}" type="button" data-favorite-id="${escapeHtml(hotel.id)}" aria-label="${isFavorite ? "Remove from" : "Add to"} saved stays" aria-pressed="${isFavorite}">${favoriteIcon(isFavorite)}</button>
      </div>
      <div class="hotel-details">
        <div class="hotel-title-row"><h3>${escapeHtml(hotel.name)}</h3><span class="rating"><span class="rating-star">★</span> ${rating.toFixed(2)}</span></div>
        <p class="hotel-location">${escapeHtml(hotel.location)}</p>
        <div class="hotel-meta"><span>${escapeHtml(hotel.category)}</span><span>${reviewCount} ${liveCount > 0 ? "verified reviews" : "guest reviews"}</span></div>
        <p class="hotel-price"><strong>$${hotel.price}</strong> <span>/ night</span></p>
      </div>
    </article>`;
  }).join("");
}

function renderTrips() {
  headingState("Your trips", "Booking approvals, payments, and guest services");
  document.querySelector("#categories").hidden = true;
  document.querySelector("#clear-filters").hidden = true;
  if (state.bookings.length === 0) {
    hotelGrid.innerHTML = `<div class="empty-state"><strong>No trips booked yet</strong>Your next story starts here. Explore stays and request your dates.</div>`;
    return;
  }
  hotelGrid.innerHTML = `<div class="trip-list">${state.bookings.map((booking) => {
    const hotelId = booking.hotelId || booking.hotel_id;
    const hotel = hotels.find((item) => item.id === hotelId);
    if (!hotel) return "";
    const status = booking.status || "demo";
    const paymentStatus = booking.paymentStatus || booking.payment_status || "unpaid";
    const total = Number(booking.totalCents || booking.total_cents || 0);
    const confirmation = booking.confirmation || booking.confirmation_code || booking.id;
    const canPay = !localDemoMode && status === "approved" && ["unpaid", "failed", "checkout_pending"].includes(paymentStatus) && booking.guestToken;
    const actions = [
      `<button type="button" data-service-booking="${escapeHtml(booking.id)}">Food &amp; other requests</button>`,
      canPay ? `<button type="button" data-pay-booking="${escapeHtml(booking.id)}">${paymentStatus === "checkout_pending" ? "Resume secure payment" : "Pay securely"}</button>` : "",
      localDemoMode ? `<button type="button" data-cancel-booking="${escapeHtml(booking.id)}">Remove demo booking</button>` : ""
    ].filter(Boolean).join("");
    return `<article class="trip-card">
      <img src="${escapeHtml(hotel.image)}" alt="">
      <div><strong>${escapeHtml(hotel.name)}</strong><span>${escapeHtml(booking.checkIn || booking.check_in)} — ${escapeHtml(booking.checkOut || booking.check_out)} · ${Number(booking.guests)} guest${Number(booking.guests) === 1 ? "" : "s"}</span><span>Booking ${escapeHtml(confirmation)}${total ? ` · $${(total / 100).toFixed(2)}` : ""}</span><span class="trip-status ${escapeHtml(status)}">${escapeHtml(status.replaceAll("_", " "))} · ${escapeHtml(paymentStatus.replaceAll("_", " "))}</span></div>
      <div class="trip-card-actions">${booking.canReview && !booking.hasReviewed ? `<button type="button" data-review-booking="${escapeHtml(booking.id)}">Leave a verified review</button>` : ""}${booking.hasReviewed ? `<span class="trip-status">review submitted</span>` : ""}${actions}</div>
    </article>`;
  }).join("")}</div>`;
}

async function refreshTripStatuses() {
  if (localDemoMode || !state.bookings.some((booking) => booking.guestToken)) return;
  let changed = false;
  for (const booking of state.bookings) {
    if (!booking.guestToken) continue;
    try {
      const result = await apiRequest("booking_status", {
        method: "POST",
        body: { guest_token: booking.guestToken }
      });
      booking.status = result.booking.status;
      booking.paymentStatus = result.booking.payment_status;
      booking.totalCents = Number(result.booking.total_cents);
      booking.hotelId = result.booking.hotel_id;
      booking.currency = result.booking.currency;
      booking.canReview = result.booking.can_review;
      booking.hasReviewed = result.booking.has_review;
      changed = true;
    } catch (error) {
      showToast(`Could not refresh booking status: ${error.message}`);
      break;
    }
  }
  if (changed && saveStorage(storageKeys.bookings, state.bookings) && state.view === "trips") {
    renderTrips();
  }
}

function headingState(title, caption) {
  document.querySelector("#stays-heading").textContent = title;
  document.querySelector("#results-caption").textContent = caption;
}

function setView(view) {
  state.view = view;
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.querySelector("#hero-title").textContent = view === "saved" ? "Keep your favorites close." : view === "trips" ? "Your next story starts here." : view === "profile" ? "A little space that's yours." : "Find your kind of stay.";
  document.querySelector(".hero-copy").textContent = view === "saved" ? "The stays you love, all in one place." : view === "trips" ? "Your upcoming escapes and good memories." : view === "profile" ? "A thoughtful home for all your travel plans." : "Thoughtful little hideaways for the trips you'll talk about.";
  document.querySelector("#search-form").hidden = view !== "explore";
  document.querySelector("#categories").hidden = view !== "explore";
  document.querySelector(".promo").hidden = view !== "explore";
  document.querySelector("#clear-filters").hidden = view !== "explore";

  if (view === "trips") {
    renderTrips();
    refreshTripStatuses();
  } else if (view === "profile") {
    renderProfile();
  } else {
    renderHotels();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderProfile() {
  headingState("Your travel profile", "Manage your details and help us improve Staywell");
  document.querySelector("#categories").hidden = true;
  document.querySelector("#clear-filters").hidden = true;
  const count = state.bookings.length;
  const firstName = state.profile.name.trim().split(/\s+/)[0];
  document.querySelector(".account-button span:last-child").textContent = firstName || "Guest";
  hotelGrid.innerHTML = `<section class="profile-panel">
    <div class="profile-summary"><strong>${count} trip${count === 1 ? "" : "s"} planned</strong><span>${state.favorites.length} saved stay${state.favorites.length === 1 ? "" : "s"}</span><button class="text-button" type="button" data-view="explore">Explore stays →</button></div>
    <form class="profile-form" id="profile-form">
      <h3>Your details</h3><p>Saved on this device and used to prefill future bookings.</p>
      <label>Full name<input name="name" autocomplete="name" maxlength="80" required value="${escapeHtml(state.profile.name || "")}"></label>
      <label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required value="${escapeHtml(state.profile.email || "")}"></label>
      <button class="primary-button" type="submit">Save profile</button>
    </form>
    <form class="profile-form feedback-form" id="product-feedback-form">
      <h3>Help shape the next update</h3><p>${localDemoMode ? "Demo mode: feedback stays on this browser." : "Share feedback as a guest or hotel manager. The Staywell team tracks it in the improvement backlog."}</p>
      <label>I am a<select name="stakeholder_type"><option value="guest">Guest</option><option value="hotel_manager">Hotel manager</option></select></label>
      <label>Your feedback<textarea name="message" maxlength="1000" required placeholder="What should we improve next?"></textarea></label>
      <button class="primary-button" type="submit">Send feedback</button>
    </form>
  </section>`;
}

function openServiceRequest(bookingId) {
  const booking = state.bookings.find((item) => String(item.id) === String(bookingId));
  if (!booking) {
    showToast("That booking could not be found.");
    return;
  }
  const hotel = hotels.find((item) => item.id === (booking.hotelId || booking.hotel_id));
  if (!localDemoMode && !booking.guestToken) {
    showToast("The secure access token for this booking is unavailable.");
    return;
  }
  modalContent.innerHTML = `<button class="modal-close" type="button" aria-label="Close dialog">×</button>
    <form class="service-form" data-service-booking="${escapeHtml(booking.id)}">
      <h2>How can we help?</h2>
      <p>${escapeHtml(hotel ? hotel.name : "Your stay")} · booking ${escapeHtml(booking.confirmation || booking.confirmation_code || booking.id)}</p>
      <label>Request type<select name="type" required>
        <option value="food">Food or drink</option>
        <option value="housekeeping">Housekeeping</option>
        <option value="accessibility">Accessibility requirement</option>
        <option value="other">Other requirement</option>
      </select></label>
      <label>What do you need?<textarea name="details" maxlength="1000" required placeholder="For example: vegetarian breakfast for two, extra towels, or a quiet room..."></textarea></label>
      <button class="primary-button" type="submit">Send request</button>
      <small style="color:var(--muted);text-align:center">Requests are sent to the property for approval.</small>
    </form>`;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-label", "Food and special requirements");
  modalContent.querySelector(".modal-close").focus();
}

async function onServiceRequest(event) {
  event.preventDefault();
  const form = event.target;
  const booking = state.bookings.find((item) => String(item.id) === form.dataset.serviceBooking);
  if (!booking) {
    showToast("That booking could not be found.");
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = {
      id: localDemoMode ? `${Date.now()}-${Math.random().toString(16).slice(2)}` : null,
      bookingId: booking.id,
      type: form.elements.type.value,
      details: form.elements.details.value.trim(),
      status: "pending",
      createdAt: new Date().toISOString()
    };
    if (localDemoMode) {
      state.requests = [...state.requests, request];
      if (!saveStorage(storageKeys.requests, state.requests)) {
        button.disabled = false;
        return;
      }
    } else {
      await apiRequest("service_request", {
        method: "POST",
        body: { guest_token: booking.guestToken, type: request.type, details: request.details }
      });
    }
    closeModal();
    showToast(localDemoMode ? "Demo request saved." : "Your request was sent to the property.");
  } catch (error) {
    showToast(error.message);
    button.disabled = false;
  }
}

async function startCheckout(bookingId) {
  const booking = state.bookings.find((item) => String(item.id) === String(bookingId));
  if (!booking || !booking.guestToken) {
    showToast("The secure access token for this booking is unavailable.");
    return;
  }
  try {
    const result = await apiRequest("payment_checkout", {
      method: "POST",
      body: { guest_token: booking.guestToken }
    });
    const checkoutUrl = new URL(result.checkout_url);
    if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com") {
      throw new Error("The payment provider returned an unsafe checkout URL.");
    }
    window.location.assign(checkoutUrl.href);
  } catch (error) {
    showToast(error.message);
  }
}

function toggleFavorite(hotelId) {
  const exists = state.favorites.includes(hotelId);
  state.favorites = exists
    ? state.favorites.filter((id) => id !== hotelId)
    : [...state.favorites, hotelId];
  if (!saveStorage(storageKeys.favorites, state.favorites)) {
    state.favorites = exists
      ? [...state.favorites, hotelId]
      : state.favorites.filter((id) => id !== hotelId);
    return;
  }
  renderHotels();
  if (activeHotelId === hotelId) renderHotelDetails(hotelId);
  showToast(exists ? "Removed from saved stays" : "Saved for later");
}

function renderHotelDetails(hotelId, loadReviews = true) {
  const hotel = hotels.find((item) => item.id === hotelId);
  if (!hotel) return;
  activeHotelId = hotelId;
  const reviews = [...hotel.guestReviews, ...(state.reviews[hotelId] || [])];
  const reviewSummary = state.reviewSummaries[hotel.id];
  const liveReviewCount = Number(reviewSummary && reviewSummary.review_count);
  const rating = liveReviewCount > 0 ? Number(reviewSummary.average_rating) : hotel.rating;
  const reviewCount = liveReviewCount > 0 ? `${liveReviewCount} verified reviews` : `${hotel.reviews} reviews`;
  const isFavorite = state.favorites.includes(hotelId);
  const checkIn = document.querySelector("#check-in").value;
  const checkOut = document.querySelector("#check-out").value;
  const guests = document.querySelector("#guests").value;
  modalContent.innerHTML = `<button class="modal-close" type="button" aria-label="Close dialog">×</button>
    <div class="modal-hero"><img src="${escapeHtml(hotel.image)}" alt="${escapeHtml(hotel.name)}"></div>
    <div class="modal-content">
      <div class="hotel-title-row"><h2>${escapeHtml(hotel.name)}</h2><button class="favorite-button${isFavorite ? " is-favorite" : ""}" type="button" data-favorite-id="${escapeHtml(hotel.id)}" aria-label="${isFavorite ? "Remove from" : "Add to"} saved stays" aria-pressed="${isFavorite}">${favoriteIcon(isFavorite)}</button></div>
      <p class="modal-subtitle">${escapeHtml(hotel.location)} · <span class="rating-star">★</span> ${rating.toFixed(2)} (${reviewCount})</p>
      <p class="modal-description">${escapeHtml(hotel.details)}</p>
      <div class="amenities">${hotel.amenities.map((amenity) => `<span class="amenity">${escapeHtml(amenity)}</span>`).join("")}</div>
      <div class="modal-bottom"><div class="modal-price"><strong>$${hotel.price}</strong> <span>/ night</span><br><span>${localDemoMode ? "Demo preview · no payment" : "Request approval · pay securely after approval"}</span></div><button class="primary-button" type="button" data-book-id="${escapeHtml(hotel.id)}">Reserve your stay</button></div>
      <section class="reviews"><h3>Guest reviews</h3>${reviews.map((review) => `<p class="review"><strong>${escapeHtml(review.name)}${review.rating ? ` · ${"★".repeat(Number(review.rating))}` : ""}</strong>${escapeHtml(review.text || review.comment)}</p>`).join("")}
        ${localDemoMode
          ? `<form class="review-form" data-review-hotel="${escapeHtml(hotel.id)}"><input name="review" maxlength="240" required placeholder="Share a demo note..." aria-label="Write a guest review"><button type="submit">Add note</button></form>`
          : `<p class="review-hint">Only guests with a completed, paid stay can submit a verified review from My trips.</p>`}
      </section>
    </div>`;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-label", `${hotel.name} details`);
  modalContent.querySelector(".modal-close").focus();
  if (!localDemoMode && loadReviews) refreshHotelReviews(hotel.id);
}

async function refreshHotelReviews(hotelId) {
  try {
    const result = await apiRequest("hotel_reviews", { query: { hotel_id: hotelId } });
    state.reviewSummaries[hotelId] = result.summary;
    state.reviews[hotelId] = result.reviews.map((review) => ({
      name: review.guest_name,
      rating: Number(review.rating),
      comment: review.comment
    }));
    if (activeHotelId === hotelId) renderHotelDetails(hotelId, false);
  } catch (error) {
    showToast(`Could not load guest reviews: ${error.message}`);
  }
}

function openGuestReview(bookingId) {
  const booking = state.bookings.find((item) => String(item.id) === String(bookingId));
  if (!booking || !booking.guestToken || !booking.canReview || booking.hasReviewed) {
    showToast("A verified review is available after a paid stay is complete.");
    return;
  }
  const hotel = hotels.find((item) => item.id === (booking.hotelId || booking.hotel_id));
  if (!hotel) {
    showToast("The hotel for this booking could not be found.");
    return;
  }
  modalContent.innerHTML = `<button class="modal-close" type="button" aria-label="Close dialog">×</button>
    <form class="guest-review-form" data-guest-review="${escapeHtml(booking.id)}">
      <h2>Review your stay</h2><p>${escapeHtml(hotel.name)} · verified booking ${escapeHtml(booking.confirmation || booking.confirmation_code || booking.id)}</p>
      <label>Rating<select name="rating" required><option value="5">5 — Excellent</option><option value="4">4 — Great</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Poor</option></select></label>
      <label>Your review<textarea name="comment" maxlength="1000" required placeholder="What should future guests know about your stay?"></textarea></label>
      <button class="primary-button" type="submit">Submit verified review</button>
    </form>`;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-label", "Submit a verified guest review");
  modalContent.querySelector(".modal-close").focus();
}

async function onGuestReview(event) {
  event.preventDefault();
  const form = event.target;
  const booking = state.bookings.find((item) => String(item.id) === form.dataset.guestReview);
  if (!booking || !booking.guestToken) {
    showToast("Secure booking access is unavailable.");
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await apiRequest("review_create", {
      method: "POST",
      body: {
        guest_token: booking.guestToken,
        hotel_id: booking.hotelId || booking.hotel_id,
        rating: Number(form.elements.rating.value),
        comment: form.elements.comment.value.trim()
      }
    });
    booking.hasReviewed = true;
    booking.canReview = false;
    saveStorage(storageKeys.bookings, state.bookings);
    const hotelId = booking.hotelId || booking.hotel_id;
    closeModal();
    if (state.view === "trips") renderTrips();
    showToast("Your verified review was submitted. Thank you!");
    refreshHotelReviews(hotelId);
  } catch (error) {
    showToast(error.message);
    button.disabled = false;
  }
}

function openBooking(hotelId) {
  const hotel = hotels.find((item) => item.id === hotelId);
  if (!hotel) return;
  const checkIn = document.querySelector("#check-in").value;
  const checkOut = document.querySelector("#check-out").value;
  const guests = document.querySelector("#guests").value;
  modalContent.innerHTML = `<button class="modal-close" type="button" aria-label="Close dialog">×</button>
    <form class="booking-form" data-booking-hotel="${escapeHtml(hotel.id)}">
      <h2>Make it a getaway.</h2><p>${escapeHtml(hotel.name)} · $${hotel.price} per night</p>
      <label>Your name<input name="name" autocomplete="name" required maxlength="80" value="${escapeHtml(state.profile.name || "")}" placeholder="Name on the booking"></label>
      <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254" value="${escapeHtml(state.profile.email || "")}" placeholder="you@example.com"></label>
      <label>Check in<input name="checkIn" type="date" required value="${escapeHtml(checkIn)}"></label>
      <label>Check out<input name="checkOut" type="date" required value="${escapeHtml(checkOut)}"></label>
      <label>Guests<select name="guests">${[1, 2, 3, 4].map((number) => `<option value="${number}"${Number(guests) === number ? " selected" : ""}>${number} guest${number === 1 ? "" : "s"}</option>`).join("")}</select></label>
      <button class="primary-button" type="submit">${localDemoMode ? "Confirm demo booking" : "Request to book"}</button>
      <small style="color:var(--muted);text-align:center">${localDemoMode ? "Demo only — no payment is collected." : "Your request is reviewed by the property. Payment opens after approval."}</small>
    </form>`;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-label", "Reserve a stay");
  modalContent.querySelector(".modal-close").focus();
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  activeHotelId = null;
}

function validDateRange(checkIn, checkOut) {
  return Boolean(checkIn && checkOut && new Date(`${checkOut}T00:00:00`) > new Date(`${checkIn}T00:00:00`));
}

function onSearch(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const checkIn = form.elements.checkIn.value;
  const checkOut = form.elements.checkOut.value;
  if (checkIn && checkOut && !validDateRange(checkIn, checkOut)) {
    showToast("Check-out must be after check-in.");
    form.elements.checkOut.focus();
    return;
  }
  state.destination = form.elements.destination.value.trim();
  state.view = "explore";
  renderHotels();
  document.querySelector("#stays-heading").scrollIntoView({ behavior: "smooth", block: "start" });
}

function onReview(event) {
  event.preventDefault();
  if (!localDemoMode) return;
  const form = event.target;
  const hotelId = form.dataset.reviewHotel;
  const text = form.elements.review.value.trim();
  if (!text || text.length > 240) return;
  const newReviews = { ...state.reviews };
  newReviews[hotelId] = [...(newReviews[hotelId] || []), { name: "You", text }];
  if (!saveStorage(storageKeys.reviews, newReviews)) return;
  state.reviews = newReviews;
  renderHotelDetails(hotelId);
  showToast("Your note was added.");
}

function onProfileSave(event) {
  event.preventDefault();
  const form = event.target;
  const previous = state.profile;
  state.profile = {
    name: form.querySelector('[name="name"]').value.trim(),
    email: form.querySelector('[name="email"]').value.trim()
  };
  if (!saveStorage(storageKeys.profile, state.profile)) {
    state.profile = previous;
    return;
  }
  const firstName = state.profile.name.split(/\s+/)[0];
  document.querySelector(".account-button span:last-child").textContent = firstName || "Guest";
  showToast("Your profile was saved on this device.");
}

async function onProductFeedback(event) {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button[type="submit"]');
  const feedback = {
    stakeholder_type: form.querySelector('[name="stakeholder_type"]').value,
    message: form.querySelector('[name="message"]').value.trim()
  };
  if (!feedback.message || feedback.message.length > 1000) return;
  button.disabled = true;
  try {
    if (localDemoMode) {
      state.feedback.push({ ...feedback, created_at: new Date().toISOString(), status: "submitted" });
      if (!saveStorage(storageKeys.feedback, state.feedback)) return;
    } else {
      await apiRequest("product_feedback", { method: "POST", body: feedback });
    }
    form.reset();
    showToast("Thanks — your feedback is in the improvement backlog.");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

async function onBooking(event) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const hotelId = form.dataset.bookingHotel;
  const checkIn = String(data.get("checkIn") || "");
  const checkOut = String(data.get("checkOut") || "");
  if (!validDateRange(checkIn, checkOut)) {
    showToast("Please choose a check-out date after check-in.");
    form.elements.checkOut.focus();
    return;
  }
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    let booking;
    if (localDemoMode) {
      booking = {
        id: window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        confirmation: `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        hotelId,
        checkIn,
        checkOut,
        guests: Number(data.get("guests")),
        name: String(data.get("name")).trim(),
        email: String(data.get("email")).trim(),
        status: "demo",
        paymentStatus: "not_collected",
        createdAt: new Date().toISOString()
      };
    } else {
      const response = await apiRequest("booking_create", {
        method: "POST",
        body: {
          hotel_id: hotelId,
          name: String(data.get("name")).trim(),
          email: String(data.get("email")).trim(),
          check_in: checkIn,
          check_out: checkOut,
          guests: Number(data.get("guests"))
        }
      });
      booking = {
        id: String(response.booking.id),
        confirmation: response.booking.confirmation,
        hotelId: response.booking.hotel_id,
        checkIn: response.booking.check_in,
        checkOut: response.booking.check_out,
        guests: Number(response.booking.guests),
        totalCents: Number(response.booking.total_cents),
        currency: response.booking.currency,
        status: response.booking.status,
        paymentStatus: response.booking.payment_status,
        guestToken: response.guest_token,
        createdAt: response.booking.created_at
      };
    }

    state.bookings = [...state.bookings, booking];
    const saved = saveStorage(storageKeys.bookings, state.bookings);
    closeModal();
    showToast(localDemoMode
      ? `Demo booking saved. Reference ${booking.confirmation}`
      : saved
        ? `Booking request sent. Reference ${booking.confirmation}; awaiting approval.`
        : `Booking created (${booking.confirmation}), but this browser could not save its access token. Keep this page open.`);
    setView("trips");
  } catch (error) {
    showToast(error.message);
    submitButton.disabled = false;
  }
}

function setInitialDates() {
  const today = new Date();
  const checkIn = new Date(today);
  checkIn.setDate(today.getDate() + 7);
  const checkOut = new Date(today);
  checkOut.setDate(today.getDate() + 10);
  const toDateInput = (date) => {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  };
  document.querySelector("#check-in").value = toDateInput(checkIn);
  document.querySelector("#check-out").value = toDateInput(checkOut);
}

document.querySelector("#search-form").addEventListener("submit", onSearch);
document.querySelector("#categories").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  document.querySelectorAll("[data-category]").forEach((category) => category.classList.toggle("active", category === button));
  renderHotels();
});
document.querySelector("#hotel-grid").addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite-id]");
  if (favorite) {
    event.stopPropagation();
    toggleFavorite(favorite.dataset.favoriteId);
    return;
  }
  const cancel = event.target.closest("[data-cancel-booking]");
  if (cancel) {
    state.bookings = state.bookings.filter((booking) => booking.id !== cancel.dataset.cancelBooking);
    if (saveStorage(storageKeys.bookings, state.bookings)) {
      renderTrips();
      showToast("Booking removed from this device.");
    }
    return;
  }
  const review = event.target.closest("[data-review-booking]");
  if (review) {
      openGuestReview(review.dataset.reviewBooking);
      return;
  }
  const serviceRequest = event.target.closest("[data-service-booking]");
  if (serviceRequest) {
    openServiceRequest(serviceRequest.dataset.serviceBooking);
    return;
  }
  const payBooking = event.target.closest("[data-pay-booking]");
  if (payBooking) {
    startCheckout(payBooking.dataset.payBooking);
    return;
  }
  const card = event.target.closest("[data-hotel-id]");
  if (card && state.view === "explore") renderHotelDetails(card.dataset.hotelId);
});
document.querySelector("#hotel-grid").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest("[data-hotel-id]");
  if (card && !event.target.closest("button")) {
    event.preventDefault();
    renderHotelDetails(card.dataset.hotelId);
  }
});
document.querySelector("#hotel-grid").addEventListener("submit", (event) => {
  if (event.target.matches("#profile-form")) onProfileSave(event);
  if (event.target.matches("#product-feedback-form")) onProductFeedback(event);
});
document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});
document.querySelector("#clear-filters").addEventListener("click", () => {
  state.destination = "";
  state.category = "All stays";
  document.querySelector("#destination").value = "";
  document.querySelectorAll("[data-category]").forEach((button) => button.classList.toggle("active", button.dataset.category === state.category));
  renderHotels();
});
document.querySelector("#inspire-button").addEventListener("click", () => {
  state.category = "Nature escapes";
  document.querySelectorAll("[data-category]").forEach((button) => button.classList.toggle("active", button.dataset.category === state.category));
  renderHotels();
  document.querySelector("#stays-heading").scrollIntoView({ behavior: "smooth", block: "start" });
});
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop || event.target.closest(".modal-close")) closeModal();
  const favorite = event.target.closest("[data-favorite-id]");
  if (favorite) toggleFavorite(favorite.dataset.favoriteId);
  const bookButton = event.target.closest("[data-book-id]");
  if (bookButton) openBooking(bookButton.dataset.bookId);
});
modalContent.addEventListener("submit", (event) => {
  if (event.target.matches("[data-review-hotel]")) onReview(event);
  if (event.target.matches("[data-guest-review]")) onGuestReview(event);
  if (event.target.matches("[data-booking-hotel]")) onBooking(event);
  if (event.target.matches("[data-service-booking]")) onServiceRequest(event);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalBackdrop.classList.contains("open")) closeModal();
});

setInitialDates();
renderHotels();

const paymentResult = new URLSearchParams(window.location.search).get("payment");
if (paymentResult === "success" || paymentResult === "cancelled") {
  setView("trips");
  showToast(paymentResult === "success" ? "Payment submitted. Refreshing its confirmed status..." : "Checkout was cancelled; no payment was taken.");
  window.history.replaceState({}, "", window.location.pathname);
}

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Staywell offline support could not be enabled.", error);
    showToast("Offline app support could not be enabled.");
  });
}
