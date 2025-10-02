// script.js - Código completo y corregido

document.addEventListener("DOMContentLoaded", function () {
  // === Referencias de elementos ===
  const viewCartBtn = document.getElementById("view-cart");
  const reserveBtn = document.getElementById("reserve-btn");
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  const cartIcon = document.getElementById("cart-icon");
  const cartDropdown = document.getElementById("cart-dropdown");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartCounter = document.getElementById("cart-count");
  const cartNotification = document.getElementById("cart-notification");
  const clearCartBtn = document.getElementById("clear-cart");
  const searchInput = document.getElementById("search-input");
  const subscriptionForm = document.getElementById("subscription-form");
  const subscriptionMessage = document.getElementById("subscription-message");

  // === Verificar que los elementos existan antes de agregar listeners ===
  if (viewCartBtn) {
    viewCartBtn.addEventListener("click", function () {
      window.location.href = "carrito.html";
    });
  }

  if (reserveBtn) {
    reserveBtn.addEventListener("click", function () {
      window.location.href = "reservas.html";
    });
  }

  // Menú hamburguesa
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      mainNav.classList.toggle("active");
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", (!expanded).toString());
    });
  }

  // Carrito en localStorage
  let cart = [];
  try {
    const stored = localStorage.getItem("barberCart");
    if (stored) cart = JSON.parse(stored);
  } catch (e) {
    console.error("Error leyendo carrito de localStorage:", e);
    cart = [];
  }

  const cartUtils = {
    saveCart: function () {
      try {
        localStorage.setItem("barberCart", JSON.stringify(cart));
      } catch (e) {
        console.error("Error al guardar carrito:", e);
      }
      updateCartUI();
    },
    showNotification: function () {
      if (cartNotification) {
        cartNotification.style.display = "block";
        setTimeout(function () {
          cartNotification.style.display = "none";
        }, 2000);
      }
    },
    animateCartIcon: function () {
      if (cartIcon) {
        cartIcon.classList.add("animate");
        setTimeout(function () {
          cartIcon.classList.remove("animate");
        }, 500);
      }
    },
    addToCart: function (item) {
      cart.push(item);
      this.saveCart();
      this.showNotification();
      this.animateCartIcon();
    }
  };

  // Botón para eliminar todo el carrito
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", function () {
      if (cart.length === 0) {
        alert("El carrito ya está vacío.");
        return;
      }
      if (confirm("¿Estás seguro de que deseas eliminar todos los productos del carrito?")) {
        cart = [];
        cartUtils.saveCart();
        if (cartDropdown) cartDropdown.classList.remove("active");
      }
    });
  }

  // Mostrar/ocultar carrito al hacer clic sobre el icono
  if (cartIcon && cartDropdown) {
    cartIcon.addEventListener("click", function (e) {
      e.stopPropagation();
      cartDropdown.classList.toggle("active");
    });
    // Cerrar si clic afuera
    document.addEventListener("click", function (e) {
      if (cartDropdown && cartIcon && 
          !cartDropdown.contains(e.target) && 
          !cartIcon.contains(e.target)) {
        cartDropdown.classList.remove("active");
      }
    });
  }

  // Añadir al carrito desde botón "Añadir al carrito"
  document.querySelectorAll(".add-to-cart").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      const productCard = btn.closest(".product-card");
      if (!productCard) return;
      const nameEl = productCard.querySelector(".product-name");
      const priceEl = productCard.querySelector(".product-price");
      const imgEl = productCard.querySelector("img");
      if (!nameEl || !priceEl || !imgEl) return;

      const item = {
        name: nameEl.textContent.trim(),
        price: priceEl.textContent.trim(),
        imgSrc: imgEl.src
      };
      cartUtils.addToCart(item);
    });
  });

  // Drag & Drop productos al carrito - MEJORADO
  document.querySelectorAll(".product-card img").forEach(function (img) {
    // Asegurar que los datos estén disponibles
    if (!img.hasAttribute("data-name") || !img.hasAttribute("data-price")) {
      const productCard = img.closest(".product-card");
      if (productCard) {
        const nameEl = productCard.querySelector(".product-name");
        const priceEl = productCard.querySelector(".product-price");
        if (nameEl) img.setAttribute("data-name", nameEl.textContent.trim());
        if (priceEl) img.setAttribute("data-price", priceEl.textContent.trim());
      }
    }

    img.setAttribute("draggable", "true");
    
    img.addEventListener("dragstart", function (e) {
      const name = img.getAttribute("data-name");
      const price = img.getAttribute("data-price");
      
      if (!name || !price) {
        console.warn("Faltan datos para drag & drop");
        return;
      }
      
      e.dataTransfer.setData("application/json", JSON.stringify({
        name: name,
        price: price,
        imgSrc: img.src
      }));
    });
  });

  if (cartIcon) {
    cartIcon.addEventListener("dragover", function (e) {
      e.preventDefault();
    });
    
    cartIcon.addEventListener("drop", function (e) {
      e.preventDefault();
      e.stopPropagation();
      const data = e.dataTransfer.getData("application/json");
      if (!data) return;
      try {
        const obj = JSON.parse(data);
        if (obj.name && obj.price && obj.imgSrc) {
          cartUtils.addToCart(obj);
        }
      } catch (err) {
        console.error("Error parsing dragged item:", err);
      }
    });
  }

  // Actualizar UI del carrito (función interna)
  function updateCartUI() {
    if (!cartItemsContainer || !cartCounter) return;

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p>🛒 Carrito vacío</p>';
      const cartActions = document.getElementById("cart-actions");
      if (cartActions) cartActions.style.display = "none";
    } else {
      cart.forEach(function (item, index) {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
          <img src="${item.imgSrc}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px;" />
          <span>${item.name} - ${item.price}</span>
          <button class="remove-btn" data-index="${index}">✕</button>
        `;
        cartItemsContainer.appendChild(div);
      });
      const cartActions = document.getElementById("cart-actions");
      if (cartActions) cartActions.style.display = "flex";
    }

    // Actualizar contador
    cartCounter.textContent = cart.length;

    // Agregar eventos de eliminar por elemento
    document.querySelectorAll(".remove-btn").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const index = parseInt(btn.getAttribute("data-index"), 10);
        if (!isNaN(index) && index >= 0 && index < cart.length) {
          cart.splice(index, 1);
          cartUtils.saveCart();
        }
      });
    });
  }

  // Buscador de productos
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const query = this.value.trim().toLowerCase();
      document.querySelectorAll(".product-card").forEach(function (card) {
        const nameEl = card.querySelector(".product-name");
        if (!nameEl) return;
        const nameText = nameEl.textContent.trim().toLowerCase();
        if (nameText.includes(query)) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  }

  // Formulario de suscripción
  if (subscriptionForm && subscriptionMessage) {
    subscriptionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const emailInput = subscriptionForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value.trim() === "") {
        alert("Por favor, ingresa tu email");
        return;
      }
      subscriptionForm.style.display = "none";
      subscriptionMessage.classList.add("show");
    });
  }

  // Inicializar UI al cargar
  updateCartUI();
});