$(document).ready(function () {
  function setFieldState($input, state, message) {
    var $msg = $input.closest(".form-group").find(".field-msg");
    $input.removeClass("input-error input-valid input-focus");
    $msg.removeClass("error valid");
    if (state === "error") {
      $input.addClass("input-error");
      $msg.addClass("error").text(message);
    } else if (state === "valid") {
      $input.addClass("input-valid");
      $msg.addClass("valid").text(message);
    } else if (state === "focus") {
      $input.addClass("input-focus");
      $msg.text(message);
    } else {
      $msg.text(message || "");
    }
  }

  function showStatus($box, isSuccess, htmlContent) {
    $box.removeClass("status-success status-error");
    $box.addClass(isSuccess ? "status-success" : "status-error");
    $box.html(htmlContent).fadeIn(200);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* 1. FOCUS & BLUR EVENTS: Field guidance and immediate validation */
  $(".form-control").focus(function () {
    var hint = $(this).data("hint");
    if (hint) {
      setFieldState($(this), "focus", hint);
    } else {
      $(this).addClass("input-focus");
    }
  });

  $(".form-control").blur(function () {
    var $el = $(this);
    var val = $.trim($el.val());
    $el.removeClass("input-focus");
    if ($el.prop("required") && val === "") {
      setFieldState($el, "error", "This field is required.");
    } else if ($el.attr("type") === "email" && val !== "" && !isValidEmail(val)) {
      setFieldState($el, "error", "Please enter a valid email address.");
    } else if (val !== "") {
      setFieldState($el, "valid", "Looks good.");
    } else {
      setFieldState($el, "", "");
    }
  });

  /* 2. KEYPRESS EVENT: Input restrictions and real-time counter */
  $(".no-space").keypress(function (e) {
    if (e.which === 32) {
      e.preventDefault();
      setFieldState($(this), "error", "Spaces are not allowed in this field.");
    }
  });

  $(".digits-only").keypress(function (e) {
    if (e.which !== 0 && (e.which < 48 || e.which > 57)) {
      e.preventDefault();
      setFieldState($(this), "error", "Digits only (0-9) are allowed.");
    }
  });

  $("#message").on("keypress keyup", function () {
    var len = $(this).val().length;
    $("#char-counter").text(len + " / 250 characters (min. 15)");
    if (len > 250) {
      $(this).val($(this).val().substring(0, 250));
    }
  });

  /* 3. MOUSE MOVE EVENT: Human verification & elemental radar */
  $(".human-check-box").mousemove(function () {
    var $box = $(this);
    if ($box.data("verified") === true) {
      return;
    }
    var moves = ($box.data("moves") || 0) + 1;
    $box.data("moves", moves);
    if (moves >= 8) {
      $box.data("verified", true).addClass("verified");
      $box.text("Human Verified (Mouse movement confirmed)");
    } else {
      $box.text("Move mouse inside this box to verify (" + moves + "/8)");
    }
  });

  $("#element-radar").mousemove(function (e) {
    var offset = $(this).offset();
    var relX = Math.round(e.pageX - offset.left);
    var relY = Math.round(e.pageY - offset.top);
    var width = $(this).outerWidth();
    var zone = relX < width / 3 ? "Lightning / Wind Zone" : (relX < (2 * width) / 3 ? "Earth / Fire Zone" : "Water / Leaf / Light Zone");
    $("#radar-readout").html("<strong>Cursor Coordinates:</strong> X=" + relX + "px, Y=" + relY + "px &mdash; <strong>Sector:</strong> " + zone);
  });

  /* 4. CLICK EVENT: Password toggles, filters, and form resets */
  $(".toggle-pass-btn").click(function () {
    var targetId = $(this).data("target");
    var $input = $("#" + targetId);
    if ($input.attr("type") === "password") {
      $input.attr("type", "text");
      $(this).text("Hide");
    } else {
      $input.attr("type", "password");
      $(this).text("Show");
    }
  });

  $(".filter-btn").click(function () {
    var category = $(this).data("filter");
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    if (category === "all") {
      $(".char-col").fadeIn(200);
    } else {
      $(".char-col").hide();
      $(".char-col[data-category='" + category + "']").fadeIn(200);
    }
  });

  $(".reset-btn").click(function () {
    var $form = $(this).closest("form");
    $form[0].reset();
    $form.find(".form-control").removeClass("input-error input-valid input-focus");
    $form.find(".field-msg").removeClass("error valid").text("");
    $form.closest(".card, .form-box").find(".status-box").hide();
    $form.find(".human-check-box").data("moves", 0).data("verified", false).removeClass("verified")
      .text("Move your mouse across this box to verify you are human");
    if ($("#order-summary").length) {
      updateOrderTotal();
    }
  });

  /* 5. CHANGE EVENT: Select updates, password matching & price calculator */
  $("#reg-division").change(function () {
    var val = $(this).val();
    var notes = {
      vanguard: "Focuses on front-line elemental offense and rapid interception.",
      defense: "Specializes in shield barriers and Power Sphera vault security.",
      intel: "Handles cosmic navigation, sensor decoding, and stealth missions."
    };
    setFieldState($(this), "valid", notes[val] || "Division selected.");
  });

  $("#reg-confirm").change(function () {
    var pass = $("#reg-pass").val();
    if ($(this).val() !== pass) {
      setFieldState($(this), "error", "Passwords do not match.");
    } else if (pass.length >= 8) {
      setFieldState($(this), "valid", "Passwords match.");
    }
  });

  $("#security-q").change(function () {
    setFieldState($(this), "valid", "Security question selected. Enter your answer below.");
  });

  $("#fav-element").change(function () {
    var topic = $("#fav-element option:selected").text();
    setFieldState($(this), "valid", "Inquiry will be routed to the " + topic + " desk.");
  });

  function updateOrderTotal() {
    var $selected = $("#item-select option:selected");
    var price = parseFloat($selected.data("price")) || 0;
    var qty = parseInt($("#item-qty").val(), 10) || 0;
    var shipping = parseFloat($("input[name='shipping']:checked").val()) || 0;
    var giftWrap = $("#gift-wrap").is(":checked") ? 3 : 0;
    var promo = $.trim($("#promo-code").val()).toUpperCase();
    var subtotal = price * qty;
    var discount = promo === "TAPOPS10" ? subtotal * 0.1 : 0;
    var total = subtotal - discount + (price > 0 ? shipping + giftWrap : 0);
    $("#order-summary").html(
      "<strong>Live Order Summary:</strong> Subtotal: $" + subtotal.toFixed(2) +
      " | Discount: -$" + discount.toFixed(2) +
      " | Shipping &amp; Add-ons: $" + (price > 0 ? (shipping + giftWrap).toFixed(2) : "0.00") +
      " | <strong>Total: $" + total.toFixed(2) + "</strong>"
    );
  }
  $(".order-calc").on("change keyup", updateOrderTotal);

  /* FORM 1: Login Form (index.html) */
  $("#loginForm").submit(function (e) {
    e.preventDefault();
    var user = $.trim($("#login-username").val());
    var pass = $("#login-password").val();
    var humanOk = $("#login-human-box").data("verified") === true;
    var valid = true;

    if (user.length < 3) {
      setFieldState($("#login-username"), "error", "Username must be at least 3 characters.");
      valid = false;
    }
    if (pass.length < 8) {
      setFieldState($("#login-password"), "error", "Passcode must be at least 8 characters.");
      valid = false;
    }
    if (!humanOk) {
      showStatus($("#login-status"), false, "Please move your mouse inside the Human Verification box before logging in.");
      return;
    }
    if (!valid) {
      showStatus($("#login-status"), false, "Please fix the highlighted fields above.");
      return;
    }
    var rememberMsg = $("#remember-me").is(":checked") ? "Session saved for this browser." : "Temporary session active.";
    showStatus($("#login-status"), true, "<strong>Login Successful!</strong> Welcome back, Cadet " + user + ". " + rememberMsg);
  });

  /* FORM 2: User Registration Form (characters.html) */
  $("#registerForm").submit(function (e) {
    e.preventDefault();
    var name = $.trim($("#reg-name").val());
    var username = $.trim($("#reg-username").val());
    var email = $.trim($("#reg-email").val());
    var phone = $.trim($("#reg-phone").val());
    var pass = $("#reg-pass").val();
    var confirm = $("#reg-confirm").val();
    var division = $("#reg-division").val();
    var divisionText = $("#reg-division option:selected").text();
    var shift = $("input[name='shift']:checked").val();

    if (name === "" || username.length < 4 || !isValidEmail(email) || phone.length < 10 || pass.length < 8 || pass !== confirm || !division || !$("#reg-agree").is(":checked")) {
      if (pass !== confirm) {
        setFieldState($("#reg-confirm"), "error", "Passwords do not match.");
      }
      if (!isValidEmail(email)) {
        setFieldState($("#reg-email"), "error", "Enter a valid email address.");
      }
      showStatus($("#reg-status"), false, "Please complete all required registration fields accurately (Phone min 10 digits, Passcode min 8 chars, Agreement checked).");
      return;
    }
    $("#cadet-roster tbody").append(
      "<tr><td>" + name + "</td><td>@" + username + "</td><td>" + divisionText + "</td><td>" + shift + "</td></tr>"
    );
    showStatus($("#reg-status"), true, "<strong>Registration Complete!</strong> Cadet @" + username + " has been added to the Active Roster table below.");
  });

  /* FORM 3: Forgot Password Form (elements.html) */
  $("#forgotForm").submit(function (e) {
    e.preventDefault();
    var email = $.trim($("#forgot-email").val());
    var question = $("#security-q").val();
    var answer = $.trim($("#security-a").val());
    var pin = $.trim($("#recovery-pin").val());
    var newPass = $("#new-pass").val();
    var confirmNew = $("#confirm-new-pass").val();

    if (!isValidEmail(email) || !question || answer.length < 2 || !/^\d{4}$/.test(pin) || newPass.length < 8 || newPass !== confirmNew) {
      if (!/^\d{4}$/.test(pin)) {
        setFieldState($("#recovery-pin"), "error", "Recovery PIN must be exactly 4 digits.");
      }
      if (newPass !== confirmNew) {
        setFieldState($("#confirm-new-pass"), "error", "New passcodes do not match.");
      }
      showStatus($("#forgot-status"), false, "Verification failed. Check email, security answer, 4-digit PIN, and matching 8+ character passcodes.");
      return;
    }
    var refCode = "BBB-" + Math.floor(1000 + Math.random() * 9000);
    showStatus($("#forgot-status"), true, "<strong>Passcode Updated!</strong> Recovery reference <strong>" + refCode + "</strong> issued for " + email + ".");
  });

  /* FORM 4: Item Purchasing Form (series.html) */
  $("#purchaseForm").submit(function (e) {
    e.preventDefault();
    var buyer = $.trim($("#buyer-name").val());
    var email = $.trim($("#buyer-email").val());
    var item = $("#item-select").val();
    var itemName = $("#item-select option:selected").text();
    var price = parseFloat($("#item-select option:selected").data("price")) || 0;
    var qty = parseInt($("#item-qty").val(), 10) || 0;
    var shipping = parseFloat($("input[name='shipping']:checked").val()) || 0;
    var giftWrap = $("#gift-wrap").is(":checked") ? 3 : 0;
    var promo = $.trim($("#promo-code").val()).toUpperCase();

    if (buyer === "" || !isValidEmail(email) || !item || qty < 1 || qty > 20 || !$("#purchase-confirm").is(":checked")) {
      showStatus($("#purchase-status"), false, "Please enter buyer name, valid email, select an item, choose quantity (1-20), and confirm order terms.");
      return;
    }
    var subtotal = price * qty;
    var discount = promo === "TAPOPS10" ? subtotal * 0.1 : 0;
    var total = subtotal - discount + shipping + giftWrap;
    showStatus($("#purchase-status"), true,
      "<strong>Order Confirmed!</strong> Receipt for <strong>" + buyer + "</strong>:<br>" +
      qty + "x " + itemName + " &mdash; Total Paid: <strong>$" + total.toFixed(2) + "</strong> (Confirmation sent to " + email + ")."
    );
  });

  /* FORM 5: Contact Us Form (contact.html) */
  $("#contactForm").submit(function (e) {
    e.preventDefault();
    var name = $.trim($("#fan-name").val());
    var pass = $("#fan-password").val();
    var fav = $("#fav-element").val();
    var msg = $.trim($("#message").val());
    var humanOk = $("#contact-human-box").data("verified") === true;

    if (name.length < 2 || pass.length < 8 || !fav || msg.length < 15 || !$("#terms").is(":checked")) {
      if (msg.length < 15) {
        setFieldState($("#message"), "error", "Message must be at least 15 characters long.");
      }
      showStatus($("#contact-status"), false, "Please fill all required fields (Passcode 8+ chars, Message 15+ chars, Agreement checked).");
      return;
    }
    if (!humanOk) {
      showStatus($("#contact-status"), false, "Please move your mouse across the Human Verification box before submitting.");
      return;
    }
    var category = $("input[name='category']:checked").val();
    var ticketId = "TKT-" + Math.floor(100 + Math.random() * 900);
    showStatus($("#contact-status"), true,
      "<strong>Message Sent (" + ticketId + ")!</strong> Thank you, " + name + ". Category: <strong>" + category + "</strong> | Topic: <strong>" + fav + "</strong>."
    );
  });
});
