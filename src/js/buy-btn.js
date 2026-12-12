"use strict";

(() => {
  const dialog = document.querySelector("[data-checkout-dialog]");
  const content = dialog?.querySelector("[data-checkout-content]");
  if (!dialog || !content) return;

  const copy = {
    ru: {
      title: "Оформление заказа",
      product: "Курс",
      price: "Стоимость",
      email: "Адрес электронной почты",
      emailHint:
        "Этот адрес будет передан сервису LAVA.top для оформления покупки и отправки инструкций по доступу.",
      consent:
        "Принимаю условия договора оферты и подтверждаю, что ознакомился(ась) с политикой конфиденциальности и обработки персональных данных.",
      offer: "договором оферты",
      privacy: "политикой конфиденциальности и обработки персональных данных",
      create: "Создать заказ",
      creating: "Создаём заказ…",
      ready: "Заказ создан",
      pay: "Оплатить заказ",
      requestError:
        "Не удалось создать заказ. Проверьте соединение и попробуйте ещё раз.",
      configError:
        "Для этого курса пока не настроено оформление через Business Core.",
      invalidResponse:
        "Сервис вернул некорректную ссылку оплаты. Повторите попытку позже.",
      legacyTitle: "Покупка на LAVA.top",
      legacyMessage:
        "Для покупки этого продукта продолжите оформление заказа на сайте LAVA.top.",
      legacyPay: "Перейти к оплате на LAVA.top",
      successTitle: "Проверяем оплату",
      success:
        "Вы вернулись со страницы LAVA с успешным статусом. Сам возврат ещё не подтверждает платёж. После проверки инструкции по доступу придут на указанную почту.",
      failureTitle: "Не удалось завершить оплату",
      failure:
        "Платёж не подтверждён. Можно вернуться к курсу и попробовать ещё раз позже.",
      cancelTitle: "Покупка отменена",
      cancel:
        "Оплата не завершена. Вы можете вернуться к курсу и оформить заказ позже.",
      close: "Закрыть",
      back: "Вернуться к курсу",
    },
    en: {
      title: "Checkout",
      product: "Course",
      price: "Price",
      email: "Email address",
      emailHint:
        "This address will be sent to LAVA.top to create the purchase and send access instructions.",
      consent:
        "I agree to the public offer and acknowledge that I have read the Privacy and Personal Data Processing Policy.",
      offer: "public offer",
      privacy: "Privacy and Personal Data Processing Policy",
      create: "Create order",
      creating: "Creating order…",
      ready: "Order created",
      pay: "Pay for order",
      requestError:
        "We could not create the order. Check your connection and try again.",
      configError:
        "Checkout through Business Core is not configured for this course yet.",
      invalidResponse:
        "The service returned an invalid payment link. Please try again later.",
      legacyTitle: "Purchase on LAVA.top",
      legacyMessage:
        "To purchase this product, continue to checkout on LAVA.top.",
      legacyPay: "Continue to LAVA.top",
      successTitle: "Payment is being checked",
      success:
        "You returned from LAVA with a successful status. The redirect alone does not confirm payment. Access instructions will be emailed after verification.",
      failureTitle: "Payment was not completed",
      failure:
        "Payment has not been confirmed. You can return to the course and try again later.",
      cancelTitle: "Purchase cancelled",
      cancel:
        "Payment was not completed. You can return to the course and place the order later.",
      close: "Close",
      back: "Back to courses",
    },
    es: {
      title: "Finalizar compra",
      product: "Curso",
      price: "Precio",
      email: "Correo electrónico",
      emailHint:
        "Esta dirección se enviará a LAVA.top para tramitar la compra y enviar las instrucciones de acceso.",
      consent:
        "Acepto la oferta pública y confirmo que he leído la política de privacidad y tratamiento de datos.",
      offer: "oferta pública",
      privacy: "política de privacidad y tratamiento de datos",
      create: "Crear pedido",
      creating: "Creando pedido…",
      ready: "Pedido creado",
      pay: "Pagar pedido",
      requestError:
        "No se pudo crear el pedido. Comprueba la conexión e inténtalo de nuevo.",
      configError:
        "La compra de este curso a través de Business Core todavía no está configurada.",
      invalidResponse:
        "El servicio devolvió un enlace de pago no válido. Inténtalo más tarde.",
      legacyTitle: "Compra en LAVA.top",
      legacyMessage:
        "Para comprar este producto, continúa con el proceso de compra en LAVA.top.",
      legacyPay: "Continuar a LAVA.top",
      successTitle: "Estamos verificando el pago",
      success:
        "Has vuelto de LAVA con un estado de pago satisfactorio. La redirección por sí sola no confirma el pago. Las instrucciones de acceso se enviarán después de verificarlo.",
      failureTitle: "No se pudo completar el pago",
      failure:
        "El pago no está confirmado. Puedes volver al curso e intentarlo más tarde.",
      cancelTitle: "Compra cancelada",
      cancel:
        "El pago no se completó. Puedes volver al curso y realizar el pedido más tarde.",
      close: "Cerrar",
      back: "Volver a los cursos",
    },
  };
  const locale = document.documentElement.lang.toLowerCase();
  const text = copy[locale] || copy.en;
  const buyerLanguage = { ru: "RU", en: "EN", es: "ES" }[locale] || "EN";
  const endpoint = dialog.dataset.checkoutEndpoint || "/api/checkout/lava";
  dialog
    .querySelector("[data-checkout-close]")
    ?.setAttribute("aria-label", text.close);

  let selectedProduct = null;
  let activeAttempt = null;
  let paymentUrl = null;

  const escapeHtml = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );

  const getProductFromButton = (button) => {
    const card = button.closest(".part__item");
    const price = card?.querySelector(".costs__price");
    return {
      key: button.dataset.productKey || "course",
      slug: button.dataset.productSlug || button.dataset.productKey || "course",
      courseCode: button.dataset.courseCode || "",
      currency: button.dataset.currency || "USD",
      title:
        button.dataset.productTitle ||
        card?.querySelector(".costs__title")?.textContent.trim() ||
        text.title,
      price:
        button.dataset.productPrice ||
        price?.innerText.trim().replace(/\s+/g, " ") ||
        "—",
    };
  };

  const openDialog = () => {
    if (!dialog.open) dialog.showModal();
  };
  const openCheckout = (product) => {
    selectedProduct = product;
    activeAttempt = null;
    paymentUrl = null;
    renderForm();
    openDialog();
  };

  const renderForm = (error = "") => {
    const productTitle = escapeHtml(selectedProduct?.title || text.title);
    const productPrice = escapeHtml(selectedProduct?.price || "—");
    const email = escapeHtml(activeAttempt?.email || "");
    content.innerHTML = `
      <h2 class="payment-window__heading" id="checkout-title">${text.title}</h2>
      <div class="checkout-summary">
        <div><span>${text.product}</span><strong>${productTitle}</strong></div>
        <div><span>${text.price}</span><strong class="saleCorrect">${productPrice}</strong></div>
      </div>
      <form class="checkout-form" data-checkout-form>
        <label class="checkout-form__label" for="checkout-email">${text.email}</label>
        <input class="checkout-form__input" id="checkout-email" name="email" type="email" autocomplete="email" value="${email}" required>
        <p class="checkout-form__hint">${text.emailHint}</p>
        <label class="checkout-form__consent"><input type="checkbox" name="terms" required>
          <span>${text.consent} <a href="#public-offer" data-legal-link="public-offer">${text.offer}</a> · <a href="#privacy-policy" data-legal-link="privacy-policy">${text.privacy}</a>.</span>
        </label>
        ${error ? `<p class="checkout-form__error" role="alert">${error}</p>` : ""}
        <button class="checkout-action" type="submit">${text.create}</button>
      </form>`;
  };

  const renderReady = (response) => {
    const amountValue =
      response.amount && typeof response.amount === "object"
        ? response.amount.amount
        : response.amount;
    const currency =
      response.amount && typeof response.amount === "object"
        ? response.amount.currency || selectedProduct.currency
        : selectedProduct.currency;
    const amount =
      amountValue === null || amountValue === undefined || amountValue === ""
        ? NaN
        : Number(amountValue);
    const amountText = Number.isFinite(amount)
      ? new Intl.NumberFormat(locale, { style: "currency", currency }).format(
          amount,
        )
      : escapeHtml(amountValue ?? selectedProduct.price);
    content.innerHTML = `
      <h2 class="payment-window__heading" id="checkout-title">${text.ready}</h2>
      <div class="checkout-summary"><div><span>${text.product}</span><strong>${escapeHtml(selectedProduct.title)}</strong></div><div><span>${text.price}</span><strong>${amountText}</strong></div></div>
      <button class="checkout-action checkout-action--pay" type="button" data-pay-order>${text.pay}</button>`;
  };

  const renderLegacy = (product, href) => {
    content.innerHTML = `
      <h2 class="payment-window__heading" id="checkout-title">${text.legacyTitle}</h2>
      <div class="checkout-summary"><div><span>${text.product}</span><strong>${escapeHtml(product.title)}</strong></div><div><span>${text.price}</span><strong class="saleCorrect">${escapeHtml(product.price)}</strong></div></div>
      <p class="checkout-form__hint">${text.legacyMessage}</p>
      <a class="checkout-action checkout-action--link" href="${escapeHtml(href)}" target="_self">${text.legacyPay}</a>`;
  };

  const renderResult = (status) => {
    const results = {
      success: [text.successTitle, text.success, "checkout-result--success"],
      failure: [text.failureTitle, text.failure, "checkout-result--failure"],
      cancel: [text.cancelTitle, text.cancel, "checkout-result--cancel"],
    };
    const [heading, message, modifier] = results[status];
    const summary = selectedProduct
      ? `<div class="checkout-summary"><div><span>${text.product}</span><strong>${escapeHtml(selectedProduct.title)}</strong></div><div><span>${text.price}</span><strong class="saleCorrect">${escapeHtml(selectedProduct.price)}</strong></div></div>`
      : "";
    content.innerHTML = `<div class="checkout-result ${modifier}" role="status"><h2 class="payment-window__heading" id="checkout-title">${heading}</h2><p>${message}</p></div>${summary}<button class="checkout-action" type="button" data-return-courses>${text.back}</button>`;
  };

  const createRequestId = () => {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  };

  const isSecureLavaUrl = (value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        (url.hostname === "lava.top" || url.hostname.endsWith(".lava.top"))
      );
    } catch {
      return false;
    }
  };

  const submitOrder = async (form) => {
    const email = new FormData(form).get("email").trim();
    if (!activeAttempt || activeAttempt.email !== email) {
      const requestId = createRequestId();
      activeAttempt = {
        requestId,
        email,
        body: {
          requestId,
          courseCode: selectedProduct.courseCode,
          email,
          currency: selectedProduct.currency,
          buyerLanguage,
          productSlug: selectedProduct.slug,
        },
      };
    }

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = text.creating;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(activeAttempt.body),
        credentials: "same-origin",
      });
      const result = await response.json();
      if (!response.ok || !isSecureLavaUrl(result.paymentUrl)) {
        renderForm(response.ok ? text.invalidResponse : text.requestError);
        return;
      }
      paymentUrl = result.paymentUrl;
      renderReady(result);
    } catch {
      renderForm(text.requestError);
    }
  };

  document.querySelectorAll("[data-product-key]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = getProductFromButton(button);
      if (product.courseCode && button.dataset.checkoutMode !== "legacy") {
        openCheckout(product);
        return;
      }
      const legacyLink = dialog.querySelector(
        `[data-legacy-product="payment-window__link-${CSS.escape(product.key === "generalCourse" ? "general" : product.key)}"]`,
      );
      if (legacyLink) {
        selectedProduct = product;
        renderLegacy(product, legacyLink.href);
        openDialog();
        return;
      }
      selectedProduct = product;
      renderForm(text.configError);
      openDialog();
    });
  });
  content.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-checkout-form]")) return;
    event.preventDefault();
    if (!selectedProduct?.courseCode) {
      renderForm(text.configError);
      return;
    }
    if (!event.target.reportValidity()) return;
    submitOrder(event.target);
  });

  content.addEventListener("input", (event) => {
    if (
      event.target.name === "email" &&
      activeAttempt &&
      event.target.value.trim() !== activeAttempt.email
    )
      activeAttempt = null;
  });

  content.addEventListener("click", (event) => {
    if (event.target.closest("[data-pay-order]") && paymentUrl)
      window.location.assign(paymentUrl);
    const legalLink = event.target.closest("[data-legal-link]");
    if (legalLink) {
      event.preventDefault();
      const target = document.getElementById(legalLink.dataset.legalLink);
      dialog.close();
      if (target) {
        target.open = true;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    if (event.target.closest("[data-return-courses]")) dialog.close();
  });

  dialog
    .querySelector("[data-checkout-close]")
    ?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  const params = new URLSearchParams(window.location.search);
  const returnStatus = params.get("payment");
  if (["success", "failure", "cancel"].includes(returnStatus)) {
    const productSlug = params.get("product");
    const buttons = Array.from(document.querySelectorAll("[data-product-key]"));
    const button = buttons.find(
      (item) =>
        item.dataset.productSlug === productSlug ||
        item.dataset.productKey === productSlug,
    );
    selectedProduct = button ? getProductFromButton(button) : null;
    renderResult(returnStatus);
    openDialog();
  }
})();
