const API_URL = "./api/index.php";
let csrfToken = "";
let loading = false;

const loginView = document.querySelector("#login-view");
const passwordView = document.querySelector("#password-view");
const dashboard = document.querySelector("#dashboard");
const loginNotice = document.querySelector("#login-notice");
const passwordNotice = document.querySelector("#password-notice");
const dashboardNotice = document.querySelector("#dashboard-notice");
const loginButton = document.querySelector("#login-submit");
const passwordButton = document.querySelector("#password-submit");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

function showNotice(element, message, success = false) {
  element.textContent = message;
  element.classList.toggle("success", success);
  element.hidden = !message;
}

async function request(action, options = {}) {
  const method = options.method || "GET";
  if (method !== "GET" && !csrfToken) {
    const csrfResponse = await fetch(`${API_URL}?action=csrf`, { credentials: "same-origin", cache: "no-store" });
    const csrfData = await csrfResponse.json().catch(() => null);
    if (!csrfResponse.ok || !csrfData.csrf_token) throw new Error(csrfData.error || "Could not start a secure session.");
    csrfToken = csrfData.csrf_token;
  }
  const headers = { Accept: "application/json" };
  if (method !== "GET") {
    headers["Content-Type"] = "application/json";
    headers["X-CSRF-Token"] = csrfToken;
  }
  const response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers,
    body: method === "GET" ? undefined : JSON.stringify(options.body || {})
  });
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new Error(`The server returned an invalid response (${response.status}).`);
  }
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function setSignedIn(user) {
  if (!user) {
    csrfToken = "";
    document.querySelectorAll("tbody").forEach((body) => body.replaceChildren());
  }
  const mustChangePassword = Boolean(user && user.must_change_password);
  loginView.hidden = Boolean(user);
  passwordView.hidden = !mustChangePassword;
  dashboard.hidden = !user || mustChangePassword;
  document.querySelector("#signout-button").hidden = !user;
  document.querySelector("#admin-email").textContent = user ? user.email : "";
  if (!user) {
    showNotice(passwordNotice, "");
  }
  if (user && !mustChangePassword) {
    showNotice(loginNotice, "");
    loadDashboard();
  }
}

function formatMoney(cents, currency = "usd") {
  const amount = Number(cents);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: String(currency).toUpperCase()
  }).format(amount / 100);
}

function statusBadge(status) {
  const safeStatus = escapeHtml(status);
  return `<span class="status ${safeStatus}">${safeStatus.replaceAll("_", " ")}</span>`;
}

function renderBookings(bookings) {
  const body = document.querySelector("#bookings-body");
  document.querySelector("#bookings-empty").hidden = bookings.length !== 0;
  body.innerHTML = bookings.map((booking) => {
    const decisionButtons = booking.status === "pending"
      ? `<div class="actions"><button class="button primary" data-booking-decision="approved" data-id="${Number(booking.id)}">Approve</button><button class="button danger" data-booking-decision="rejected" data-id="${Number(booking.id)}">Reject</button></div>`
      : "—";
    return `<tr>
      <td><strong>${escapeHtml(booking.confirmation_code)}</strong><small>${escapeHtml(booking.created_at)}</small></td>
      <td><strong>${escapeHtml(booking.guest_name)}</strong><small>${escapeHtml(booking.guest_email)}</small></td>
      <td><strong>${escapeHtml(booking.hotel_name)}</strong><small>${escapeHtml(booking.check_in)} — ${escapeHtml(booking.check_out)} · ${Number(booking.guests)} guest(s)</small></td>
      <td>${formatMoney(booking.total_cents, booking.currency)}</td>
      <td>${statusBadge(booking.status)}</td>
      <td>${statusBadge(booking.payment_status)}</td>
      <td>${decisionButtons}</td>
    </tr>`;
  }).join("");
}

function renderRequests(requests) {
  const body = document.querySelector("#requests-body");
  document.querySelector("#requests-empty").hidden = requests.length !== 0;
  body.innerHTML = requests.map((requestItem) => {
    let actions = "—";
    if (requestItem.status === "pending") {
      actions = `<div class="actions"><button class="button primary" data-request-decision="approved" data-id="${Number(requestItem.id)}">Approve</button><button class="button danger" data-request-decision="rejected" data-id="${Number(requestItem.id)}">Decline</button></div>`;
    } else if (requestItem.status === "approved") {
      actions = `<button class="button" data-request-decision="completed" data-id="${Number(requestItem.id)}">Mark complete</button>`;
    }
    return `<tr>
      <td><strong>${escapeHtml(requestItem.request_type)}</strong><small>${escapeHtml(requestItem.confirmation_code)} · ${escapeHtml(requestItem.created_at)}</small></td>
      <td><strong>${escapeHtml(requestItem.guest_name)}</strong><small>${escapeHtml(requestItem.guest_email)} · ${escapeHtml(requestItem.hotel_name)}</small></td>
      <td style="white-space:pre-wrap">${escapeHtml(requestItem.details)}</td>
      <td>${statusBadge(requestItem.status)}</td>
      <td>${actions}</td>
    </tr>`;
  }).join("");
}

function renderFinance(finance) {
  const summary = finance.summary;
  document.querySelector("#metric-bookings").textContent = Number(summary.booking_count);
  document.querySelector("#metric-pending").textContent = Number(summary.pending_bookings);
  document.querySelector("#metric-paid").textContent = formatMoney(summary.net_cents);
  document.querySelector("#metric-refunded").textContent = formatMoney(summary.refunded_cents);
  document.querySelector("#finance-subtitle").textContent =
    `${Number(summary.pending_payments)} checkout session(s) pending · ${Number(summary.pending_refunds)} refund(s) processing · ${Number(summary.pending_requests)} guest request(s) awaiting review`;
  const body = document.querySelector("#payments-body");
  document.querySelector("#payments-empty").hidden = finance.payments.length !== 0;
  body.innerHTML = finance.payments.map((payment) => {
    const canRefund = payment.status === "paid";
    const action = canRefund
      ? `<button class="button danger" data-refund-payment="${Number(payment.id)}">Refund via Stripe</button>`
      : "—";
    return `<tr>
      <td><strong>${escapeHtml(payment.confirmation_code)}</strong><small>Payment #${Number(payment.id)} · ${escapeHtml(payment.created_at)}</small></td>
      <td><strong>${escapeHtml(payment.guest_name)}</strong><small>${escapeHtml(payment.guest_email)}</small></td>
      <td>${escapeHtml(payment.hotel_name)}</td>
      <td>${formatMoney(payment.amount_cents, payment.currency)}${Number(payment.refunded_cents) > 0 ? `<small>Refunded ${formatMoney(payment.refunded_cents, payment.currency)}</small>` : ""}</td>
      <td>${statusBadge(payment.status)}</td>
      <td>${action}</td>
    </tr>`;
  }).join("");
}

function populateHotelOptions(hotels) {
  const select = document.querySelector("#inventory-hotel");
  select.replaceChildren(...hotels.map((hotel) => {
    const option = document.createElement("option");
    option.value = hotel.id;
    option.textContent = hotel.name;
    return option;
  }));
}

function renderInventory(inventory) {
  populateHotelOptions(inventory.hotels);
  const itemBody = document.querySelector("#inventory-body");
  document.querySelector("#inventory-empty").hidden = inventory.items.length !== 0;
  itemBody.innerHTML = inventory.items.map((item) => {
    const isLow = Number(item.on_hand) <= Number(item.reorder_level);
    return `<tr>
      <td><strong>${escapeHtml(item.hotel_name)}</strong><small>${escapeHtml(item.name)} · ${escapeHtml(item.unit)}</small></td>
      <td>${escapeHtml(item.category)}<small>${escapeHtml(item.supplier || "No supplier listed")}</small></td>
      <td><span class="${isLow ? "stock-low" : ""}">${Number(item.on_hand)} ${escapeHtml(item.unit)}${isLow ? " · reorder" : ""}</span><small>Updated ${escapeHtml(item.updated_at)}</small></td>
      <td>At ${Number(item.reorder_level)}<small>Order ${Number(item.reorder_quantity)}</small></td>
      <td><form class="row-form" data-inventory-update data-id="${Number(item.id)}">
        <input aria-label="On hand" name="on_hand" type="number" min="0" max="1000000" value="${Number(item.on_hand)}" required>
        <input aria-label="Reorder level" name="reorder_level" type="number" min="0" max="1000000" value="${Number(item.reorder_level)}" required>
        <input aria-label="Reorder quantity" name="reorder_quantity" type="number" min="1" max="1000000" value="${Number(item.reorder_quantity)}" required>
        <button class="button" type="submit">Save</button>
      </form></td>
      <td><form class="row-form" data-order-create data-item-id="${Number(item.id)}">
        <input aria-label="Order quantity" name="quantity" type="number" min="1" max="1000000" value="${Number(item.reorder_quantity)}" required>
        <button class="button primary" type="submit">Order</button>
      </form></td>
    </tr>`;
  }).join("");

  const orderBody = document.querySelector("#orders-body");
  document.querySelector("#orders-empty").hidden = inventory.orders.length !== 0;
  orderBody.innerHTML = inventory.orders.map((order) => {
    let action = "—";
    if (order.status === "ordered") {
      action = `<div class="actions"><button class="button primary" data-order-receive="${Number(order.id)}">Receive stock</button><button class="button danger" data-order-cancel="${Number(order.id)}">Cancel</button></div>`;
    }
    return `<tr>
      <td><strong>PO-${Number(order.id)}</strong><small>${escapeHtml(order.created_at)}</small></td>
      <td><strong>${escapeHtml(order.hotel_name)}</strong><small>${escapeHtml(order.item_name)} · ${escapeHtml(order.supplier || "No supplier listed")}</small></td>
      <td>${Number(order.quantity)} ${escapeHtml(order.unit)}</td>
      <td>${statusBadge(order.status)}</td>
      <td>${action}</td>
    </tr>`;
  }).join("");
}

function renderFeedback(feedbackItems) {
  const body = document.querySelector("#feedback-body");
  document.querySelector("#feedback-empty").hidden = feedbackItems.length !== 0;
  body.innerHTML = feedbackItems.map((item) => `<tr>
    <td>${escapeHtml(item.stakeholder_type.replaceAll("_", " "))}</td>
    <td style="white-space:pre-wrap">${escapeHtml(item.message)}</td>
    <td>${escapeHtml(item.created_at)}</td>
    <td>${statusBadge(item.status)}</td>
    <td><form class="row-form" data-feedback-update data-id="${Number(item.id)}">
      <select aria-label="Backlog status" name="status">
        ${["submitted", "planned", "in_progress", "done"].map((status) =>
          `<option value="${status}"${item.status === status ? " selected" : ""}>${status.replaceAll("_", " ")}</option>`
        ).join("")}
      </select>
      <button class="button" type="submit">Update</button>
    </form></td>
  </tr>`).join("");
}

async function loadDashboard() {
  if (loading) return;
  loading = true;
  showNotice(dashboardNotice, "");
  try {
    const [bookings, requests, finance, inventory, feedback] = await Promise.all([
      request("admin_bookings"),
      request("admin_requests"),
      request("finance"),
      request("admin_inventory"),
      request("admin_feedback")
    ]);
    renderBookings(bookings.bookings);
    renderRequests(requests.requests);
    renderFinance(finance);
    renderInventory(inventory);
    renderFeedback(feedback.feedback);
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      setSignedIn(null);
      showNotice(loginNotice, "Your administrator session ended. Please sign in again.");
    } else {
      showNotice(dashboardNotice, error.message);
    }
  } finally {
    loading = false;
  }
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  loginButton.disabled = true;
  showNotice(loginNotice, "");
  const form = event.currentTarget;
  try {
    const result = await request("admin_login", {
      method: "POST",
      body: { email: form.elements.email.value.trim(), password: form.elements.password.value }
    });
    csrfToken = result.csrf_token;
    form.reset();
    setSignedIn(result.user);
  } catch (error) {
    showNotice(loginNotice, error.message);
  } finally {
    loginButton.disabled = false;
  }
});

document.querySelector("#password-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  passwordButton.disabled = true;
  showNotice(passwordNotice, "");
  const form = event.currentTarget;
  try {
    const result = await request("admin_change_password", {
      method: "POST",
      body: {
        current_password: form.elements.current_password.value,
        new_password: form.elements.new_password.value
      }
    });
    csrfToken = result.csrf_token;
    form.reset();
    setSignedIn(result.user);
    showNotice(dashboardNotice, "Password updated. Your administrator account is ready.", true);
  } catch (error) {
    showNotice(passwordNotice, error.message);
  } finally {
    passwordButton.disabled = false;
  }
});

document.querySelector("#signout-button").addEventListener("click", async () => {
  try {
    await request("admin_logout", { method: "POST" });
    csrfToken = "";
    setSignedIn(null);
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      setSignedIn(null);
      showNotice(loginNotice, "Your administrator session ended. Please sign in again.");
    } else {
      showNotice(dashboardNotice, error.message);
    }
  }
});

document.querySelector(".tabs").addEventListener("click", (event) => {
  const tab = event.target.closest("[data-panel]");
  if (!tab) return;
  document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
  document.querySelectorAll(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === `panel-${tab.dataset.panel}`));
});

dashboard.addEventListener("click", async (event) => {
  const bookingButton = event.target.closest("[data-booking-decision]");
  const requestButton = event.target.closest("[data-request-decision]");
  const refundButton = event.target.closest("[data-refund-payment]");
  const receiveButton = event.target.closest("[data-order-receive]");
  const cancelOrderButton = event.target.closest("[data-order-cancel]");
  const button = bookingButton || requestButton || refundButton || receiveButton || cancelOrderButton;
  if (!button || button.disabled) return;
  button.disabled = true;
  try {
    if (bookingButton) {
      await request("booking_decision", {
        method: "POST",
        body: { id: Number(button.dataset.id), decision: button.dataset.bookingDecision }
      });
    } else if (requestButton) {
      await request("request_decision", {
        method: "POST",
        body: { id: Number(button.dataset.id), decision: button.dataset.requestDecision }
      });
    } else if (refundButton) {
      const confirmed = window.confirm("Submit a full refund request to Stripe for this payment?");
      if (!confirmed) {
        button.disabled = false;
        return;
      }
      await request("payment_refund", {
        method: "POST",
        body: { id: Number(button.dataset.refundPayment) }
      });
    } else if (receiveButton) {
      await request("procurement_order_receive", { method: "POST", body: { id: Number(button.dataset.orderReceive) } });
    } else {
      await request("procurement_order_cancel", { method: "POST", body: { id: Number(button.dataset.orderCancel) } });
    }
    await loadDashboard();
  } catch (error) {
    showNotice(dashboardNotice, error.message);
    button.disabled = false;
  }
});

dashboard.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!form.matches("#inventory-create-form, [data-inventory-update], [data-order-create], [data-feedback-update]")) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  const values = Object.fromEntries(new FormData(form).entries());
  try {
    if (form.matches("#inventory-create-form")) {
      values.on_hand = Number(values.on_hand);
      values.reorder_level = Number(values.reorder_level);
      values.reorder_quantity = Number(values.reorder_quantity);
      await request("inventory_item_create", { method: "POST", body: values });
      form.reset();
      form.elements.on_hand.value = "0";
      form.elements.reorder_level.value = "5";
      form.elements.reorder_quantity.value = "10";
    } else if (form.matches("[data-inventory-update]")) {
      values.id = Number(form.dataset.id);
      values.on_hand = Number(values.on_hand);
      values.reorder_level = Number(values.reorder_level);
      values.reorder_quantity = Number(values.reorder_quantity);
      await request("inventory_item_update", { method: "POST", body: values });
    } else if (form.matches("[data-order-create]")) {
      await request("procurement_order_create", {
        method: "POST",
        body: { inventory_item_id: Number(form.dataset.itemId), quantity: Number(values.quantity) }
      });
    } else {
      await request("feedback_status", {
        method: "POST",
        body: { id: Number(form.dataset.id), status: values.status }
      });
    }
    showNotice(dashboardNotice, "Changes saved.", true);
    await loadDashboard();
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      setSignedIn(null);
      showNotice(loginNotice, "Your administrator session ended. Please sign in again.");
    } else {
      showNotice(dashboardNotice, error.message);
    }
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", loadDashboard));
window.setInterval(() => {
  const activeElement = document.activeElement;
  const editing = activeElement && dashboard.contains(activeElement) && activeElement.matches("input, select, textarea");
  if (!dashboard.hidden && document.visibilityState === "visible"
    && document.querySelector("#panel-procurement").classList.contains("active") && !editing) {
    loadDashboard();
  }
}, 30000);

(async function initializeAdmin() {
  if (window.location.protocol === "file:") {
    showNotice(loginNotice, "Administrator sign-in needs the PHP backend. Start the server using the instructions in README.md.");
    return;
  }
  try {
    const result = await request("session");
    setSignedIn(result.user);
  } catch (error) {
    showNotice(loginNotice, `Admin API unavailable: ${error.message}`);
  }
})();
