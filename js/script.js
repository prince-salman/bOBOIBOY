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
      setFieldState($el, "error", "Please fill out this field.");
    } else if ($el.attr("type") === "email" && val !== "" && !isValidEmail(val)) {
      setFieldState($el, "error", "Please enter a valid email address.");
    } else if (val !== "") {
      setFieldState($el, "valid", "Valid.");
    } else {
      setFieldState($el, "", "");
    }
  });

  $(".no-space").keypress(function (e) {
    if (e.which === 32) {
      e.preventDefault();
      setFieldState($(this), "error", "Spaces are not allowed.");
    }
  });

  $(".digits-only").keypress(function (e) {
    if (e.which !== 0 && (e.which < 48 || e.which > 57)) {
      e.preventDefault();
      setFieldState($(this), "error", "Numbers only (0-9).");
    }
  });

  $("#message").on("keypress keyup", function () {
    var len = $(this).val().length;
    $("#char-counter").text(len + " / 250 characters (min. 15)");
    if (len > 250) {
      $(this).val($(this).val().substring(0, 250));
    }
  });

  $(".human-check-box").mousemove(function () {
    var $box = $(this);
    if ($box.data("verified") === true) {
      return;
    }
    var moves = ($box.data("moves") || 0) + 1;
    $box.data("moves", moves);
    if (moves >= 8) {
      $box.data("verified", true).addClass("verified");
      $box.text("Verified! Mouse check complete.");
    } else {
      $box.text("Keep moving your mouse here (" + moves + "/8)");
    }
  });

  $("#element-radar").mousemove(function (e) {
    var offset = $(this).offset();
    var relX = Math.round(e.pageX - offset.left);
    var relY = Math.round(e.pageY - offset.top);
    var width = $(this).outerWidth();
    var zone = relX < width / 3 ? "Lightning / Wind" : (relX < (2 * width) / 3 ? "Earth / Fire" : "Water / Leaf / Light");
    $("#radar-readout").html("<strong>Cursor Position:</strong> X=" + relX + "px, Y=" + relY + "px | <strong>Element Group:</strong> " + zone);
  });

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
      .text("Move your mouse inside this box to verify");
    if ($("#order-summary").length) {
      updateOrderTotal();
    }
  });

  $("#reg-division").change(function () {
    var val = $(this).val();
    var notes = {
      vanguard: "Main combat team using elemental attacks.",
      defense: "Protects the Power Sphera storage vault.",
      intel: "Handles scouting, radar checks, and navigation."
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
    setFieldState($(this), "valid", "Question selected. Type your answer below.");
  });

  $("#fav-element").change(function () {
    var topic = $("#fav-element option:selected").text();
    setFieldState($(this), "valid", "Selected topic: " + topic);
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
      "<strong>Order Summary:</strong> Subtotal: $" + subtotal.toFixed(2) +
      " | Discount: -$" + discount.toFixed(2) +
      " | Shipping &amp; Add-ons: $" + (price > 0 ? (shipping + giftWrap).toFixed(2) : "0.00") +
      " | <strong>Total: $" + total.toFixed(2) + "</strong>"
    );
  }
  $(".order-calc").on("change keyup", updateOrderTotal);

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
      setFieldState($("#login-password"), "error", "Password must be at least 8 characters.");
      valid = false;
    }
    if (!humanOk) {
      showStatus($("#login-status"), false, "Please move your mouse inside the verification box first.");
      return;
    }
    if (!valid) {
      showStatus($("#login-status"), false, "Please fix the red fields above.");
      return;
    }
    var rememberMsg = $("#remember-me").is(":checked") ? "Your login is remembered." : "Logged in for this session.";
    showStatus($("#login-status"), true, "<strong>Login Successful!</strong> Welcome, " + user + ". " + rememberMsg);
  });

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
      showStatus($("#reg-status"), false, "Please fill all required fields correctly (phone min 10 digits, password min 8 characters, and check the box).");
      return;
    }
    $("#cadet-roster tbody").append(
      "<tr><td>" + name + "</td><td>@" + username + "</td><td>" + divisionText + "</td><td>" + shift + "</td></tr>"
    );
    showStatus($("#reg-status"), true, "<strong>Registration Saved!</strong> User @" + username + " was added to the table below.");
  });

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
        setFieldState($("#recovery-pin"), "error", "PIN must be 4 digits.");
      }
      if (newPass !== confirmNew) {
        setFieldState($("#confirm-new-pass"), "error", "Passwords do not match.");
      }
      showStatus($("#forgot-status"), false, "Please check your email, security answer, 4-digit PIN, and matching 8+ character passwords.");
      return;
    }
    var refCode = "BBB-" + Math.floor(1000 + Math.random() * 9000);
    showStatus($("#forgot-status"), true, "<strong>Password Updated!</strong> Reset code: <strong>" + refCode + "</strong> for " + email + ".");
  });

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
      showStatus($("#purchase-status"), false, "Please enter your name, valid email, item, quantity (1-20), and check the confirmation box.");
      return;
    }
    var subtotal = price * qty;
    var discount = promo === "TAPOPS10" ? subtotal * 0.1 : 0;
    var total = subtotal - discount + shipping + giftWrap;
    showStatus($("#purchase-status"), true,
      "<strong>Order Placed!</strong> Buyer: <strong>" + buyer + "</strong><br>" +
      qty + "x " + itemName + " - Total: <strong>$" + total.toFixed(2) + "</strong> (Receipt sent to " + email + ")."
    );
  });

  $("#contactForm").submit(function (e) {
    e.preventDefault();
    var name = $.trim($("#fan-name").val());
    var pass = $("#fan-password").val();
    var fav = $("#fav-element").val();
    var msg = $.trim($("#message").val());
    var humanOk = $("#contact-human-box").data("verified") === true;

    if (name.length < 2 || pass.length < 8 || !fav || msg.length < 15 || !$("#terms").is(":checked")) {
      if (msg.length < 15) {
        setFieldState($("#message"), "error", "Message must be at least 15 characters.");
      }
      showStatus($("#contact-status"), false, "Please fill all required fields (password 8+ chars, message 15+ chars, and check the box).");
      return;
    }
    if (!humanOk) {
      showStatus($("#contact-status"), false, "Please move your mouse inside the verification box first.");
      return;
    }
    var category = $("input[name='category']:checked").val();
    var ticketId = "TKT-" + Math.floor(100 + Math.random() * 900);
    showStatus($("#contact-status"), true,
      "<strong>Message Sent (" + ticketId + ")!</strong> Thank you, " + name + ". Category: <strong>" + category + "</strong> | Topic: <strong>" + fav + "</strong>."
    );
  });
});
