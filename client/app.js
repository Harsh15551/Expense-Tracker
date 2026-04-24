const API_BASE_URL = "http://localhost:4000";

const form = document.getElementById("expense-form");
const submitBtn = document.getElementById("submit-btn");
const formFeedback = document.getElementById("form-feedback");
const listFeedback = document.getElementById("list-feedback");
const body = document.getElementById("expenses-body");
const filterSelect = document.getElementById("category-filter");
const refreshBtn = document.getElementById("refresh-btn");
const totalLabel = document.getElementById("total-label");
const dateInput = document.getElementById("date");

let isSubmitting = false;
let isLoadingList = false;

dateInput.value = new Date().toISOString().slice(0, 10);

function setFeedback(el, message, type = "") {
  el.textContent = message;
  el.className = `feedback ${type}`.trim();
}

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
      const errorMessage = data?.error || "Request failed";
      throw new Error(errorMessage);
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

function renderExpenses(items) {
  if (!items.length) {
    body.innerHTML = '<tr><td colspan="4" class="empty-row">No expenses found.</td></tr>';
    return;
  }

  body.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>${new Date(item.date).toLocaleDateString("en-IN")}</td>
        <td>${item.category}</td>
        <td>${item.description}</td>
        <td>Rs ${Number(item.amount).toFixed(2)}</td>
      </tr>
    `,
    )
    .join("");
}

function updateCategoryFilter(items) {
  const selected = filterSelect.value;
  const categories = [...new Set(items.map((item) => item.category))].sort((a, b) => a.localeCompare(b));
  const options = ['<option value="">All</option>'].concat(
    categories.map((category) => `<option value="${category}">${category}</option>`),
  );

  filterSelect.innerHTML = options.join("");
  if (categories.includes(selected)) {
    filterSelect.value = selected;
  }
}

async function loadExpenses() {
  if (isLoadingList) {
    return;
  }

  isLoadingList = true;
  refreshBtn.disabled = true;
  setFeedback(listFeedback, "Loading expenses...");

  const category = filterSelect.value ? `?category=${encodeURIComponent(filterSelect.value)}` : "";

  try {
    const data = await apiFetch(`/api/expenses${category}`);
    renderExpenses(data.items || []);
    totalLabel.textContent = `Total: Rs ${Number(data.total || 0).toFixed(2)}`;
    updateCategoryFilter(data.items || []);
    setFeedback(listFeedback, "");
  } catch (error) {
    setFeedback(listFeedback, `Unable to load expenses. ${error.message}`, "error");
  } finally {
    refreshBtn.disabled = false;
    isLoadingList = false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) {
    setFeedback(formFeedback, "Save in progress. Please wait...", "error");
    return;
  }

  const formData = new FormData(form);
  const payload = {
    amount: Number(formData.get("amount")),
    category: String(formData.get("category") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    date: String(formData.get("date") || ""),
  };

  isSubmitting = true;
  submitBtn.disabled = true;
  setFeedback(formFeedback, "Saving expense...");

  try {
    await apiFetch("/api/expenses", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    setFeedback(formFeedback, "Expense saved successfully.", "success");
    form.reset();
    dateInput.value = new Date().toISOString().slice(0, 10);
    await loadExpenses();
  } catch (error) {
    setFeedback(formFeedback, `Save failed. ${error.message}`, "error");
  } finally {
    isSubmitting = false;
    submitBtn.disabled = false;
  }
});

filterSelect.addEventListener("change", () => {
  loadExpenses();
});

refreshBtn.addEventListener("click", () => {
  loadExpenses();
});

loadExpenses();
