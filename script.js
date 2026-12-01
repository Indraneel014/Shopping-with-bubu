import { ensureUser } from "./cart-backend.js";

ensureUser()
  .then((user) => console.log("Signed in as", user.uid))
  .catch((err) => console.error("Sign-in failed", err));
  
const form = document.querySelector("#add-form");
const input = document.querySelector("#item-input");
const chips = document.querySelector("#chips");
const cartList = document.querySelector("#list");
const countText = document.querySelector("#count");
const emptyText = document.querySelector("#empty");
const clearBtn = document.querySelector("#clear-btn");

const STORAGE_KEY = "bubu-cart";
const QUICK_ITEMS = ["Milk", "Eggs", "Bread", "Fruits", "Rice", "Wheat" , "Sugar", "Coke"];

let items = (JSON.parse(localStorage.getItem(STORAGE_KEY)) || []).map((item) =>
  typeof item === "string" ? { name: item, done: false } : item
);

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Save the list and redraw it
function update() {
  saveItems();
  showItems();
}

function addItem(name) {
  name = name.trim();
  if (name === "") return;

  items.push({ name: name, done: false });
  update();
}

function showItems() {
  cartList.innerHTML = "";

  items.forEach((item, index) => {
    const li = document.createElement("li");
    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.addEventListener("change", () => {
      item.done = checkbox.checked;
      update();
    });

    const text = document.createElement("span");
    text.textContent = item.name;
    text.style.textDecoration = item.done ? "line-through" : "none";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove";
    removeBtn.textContent = "\u2715";
    removeBtn.setAttribute("aria-label", "Remove " + item.name);
    removeBtn.addEventListener("click", () => {
      items.splice(index, 1);
      update();
    });

    label.append(checkbox, " ", text);
    li.append(label, " ", removeBtn);
    cartList.appendChild(li);
  });

  const left = items.filter((item) => !item.done).length;
  countText.textContent = items.length ? left + " left" : "";
  emptyText.hidden = items.length > 0;
  clearBtn.hidden = items.length === 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addItem(input.value);
  input.value = "";
  input.focus();
});

QUICK_ITEMS.forEach((name) => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.textContent = name;
  chip.addEventListener("click", () => addItem(name));
  chips.appendChild(chip);
});

clearBtn.addEventListener("click", () => {
  items = [];
  update();
});

showItems();
