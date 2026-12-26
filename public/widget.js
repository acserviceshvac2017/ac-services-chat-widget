(function () {
  if (window.__acServicesChatLoaded) return;
  window.__acServicesChatLoaded = true;

  var script = document.currentScript;
  var origin = "";
  try {
    origin = script && script.src ? new URL(script.src).origin : window.location.origin;
  } catch {
    origin = window.location.origin;
  }

  var NAVY = "#0F2A47";
  var ORANGE = "#E86A17";
  var PHONE_A = "(859) 953-1847";
  var PHONE_B = "(606) 625-7375";
  var CONFIRM =
    "Thanks! Adam, Kenneth & the AC Services crew got your message. For urgent no-heat/no-AC emergencies, call (859) 953-1847.";

  var TOPICS = [
    {
      id: "No Heat / No AC",
      label: "No Heat / No AC",
      reply:
        "If you have no heat or no AC, call " +
        PHONE_A +
        " or " +
        PHONE_B +
        ". AC Services offers 24/7 emergency service calls. You can also leave your details below and the crew will follow up.",
    },
    {
      id: "New System Estimate",
      label: "New System Estimate",
      reply:
        "We install furnaces, heat pumps, split systems, ductwork, and thermostats. New installations include a 10-year warranty, and financing options are available. Share your details for an estimate.",
    },
    {
      id: "Generac Generator",
      label: "Generac Generator",
      reply:
        "AC Services is a Generac Select Dealer for standby generator sales, installation, service, and warranty work. Leave your name and number and we will follow up.",
    },
    {
      id: "Maintenance / Tune-Up",
      label: "Maintenance / Tune-Up",
      reply:
        "Regular maintenance keeps heating and cooling systems reliable. Service and repair work includes a 2-year warranty. Tell us what you need and we will get you on the schedule.",
    },
    {
      id: "Hours & Service Area",
      label: "Hours & Service Area",
      reply:
        "Hours: Monday–Friday, plus 24/7 emergency service calls. We serve Eastern Kentucky, including Phelps, Pikeville, Prestonsburg, and surrounding areas. Shop: 41538 State Highway 194 E, Phelps, KY 41553. Call " +
        PHONE_A +
        " or " +
        PHONE_B +
        ". Warranties: 10-year installation and 2-year service and repair. Financing options available.",
    },
  ];

  var host = document.createElement("div");
  host.id = "ac-services-chat-widget";
  host.setAttribute("data-ac-services-widget", "true");
  var shadow = host.attachShadow({ mode: "open" });

  var style = document.createElement("style");
  style.textContent =
    ":host{all:initial}" +
    "*{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}" +
    ".wrap{position:fixed;right:18px;bottom:18px;z-index:2147483000}" +
    ".launch{display:flex;align-items:center;gap:10px;border:0;border-radius:999px;background:" +
    NAVY +
    ";color:#fff;padding:12px 16px 12px 14px;box-shadow:0 12px 30px rgba(15,42,71,.28);cursor:pointer;font-size:15px;font-weight:700}" +
    ".launch .dot{width:12px;height:12px;border-radius:50%;background:" +
    ORANGE +
    ";box-shadow:0 0 0 4px rgba(232,106,23,.22)}" +
    ".panel{display:none;position:absolute;right:0;bottom:64px;width:min(380px,calc(100vw - 24px));height:min(620px,calc(100vh - 110px));background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(15,42,71,.28);border:1px solid #d9e0e8;flex-direction:column}" +
    ".panel.open{display:flex}" +
    ".head{background:" +
    NAVY +
    ";color:#fff;padding:14px 16px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start}" +
    ".head h2{margin:0;font-size:16px}" +
    ".head p{margin:4px 0 0;color:#d5deea;font-size:12px}" +
    ".close{background:transparent;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}" +
    ".body{padding:14px;overflow:auto;flex:1;background:#f7f4ef}" +
    ".bubble{background:#fff;border:1px solid #e4e8ee;border-radius:14px;padding:10px 12px;margin:0 0 10px;color:#1b2836;font-size:14px;line-height:1.45}" +
    ".bubble.me{background:#fff4ea;border-color:#f0d2b8}" +
    ".topics{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}" +
    ".topics button{border:1px solid " +
    NAVY +
    ";background:#fff;color:" +
    NAVY +
    ";border-radius:999px;padding:8px 10px;font-size:13px;font-weight:700;cursor:pointer}" +
    ".topics button:hover,.topics button.active{background:" +
    ORANGE +
    ";border-color:" +
    ORANGE +
    ";color:#fff}" +
    ".info{font-size:12px;color:#5b6b7c;margin:0 0 12px;line-height:1.45}" +
    "form{display:grid;gap:8px;background:#fff;border:1px solid #e4e8ee;border-radius:14px;padding:12px}" +
    "label{font-size:12px;font-weight:700;color:" +
    NAVY +
    "}" +
    "input,select,textarea{width:100%;border:1px solid #d5dde6;border-radius:10px;padding:9px 10px;font-size:14px}" +
    "textarea{min-height:72px;resize:vertical}" +
    ".send{border:0;border-radius:10px;background:" +
    ORANGE +
    ";color:#fff;font-weight:700;padding:11px;cursor:pointer}" +
    ".send[disabled]{opacity:.7;cursor:wait}" +
    ".error{color:#9b2c2c;font-size:13px;margin:0}" +
    ".ok{background:#eaf7ef;border:1px solid #b7e0c6;color:#1f7a4d;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.45}" +
    "@media (max-width:520px){.wrap{right:10px;left:10px;bottom:10px}.launch{width:100%;justify-content:center}.panel{position:fixed;left:10px;right:10px;bottom:68px;width:auto;height:min(72vh,640px)}}";

  var wrap = document.createElement("div");
  wrap.className = "wrap";

  var launch = document.createElement("button");
  launch.className = "launch";
  launch.type = "button";
  launch.setAttribute("aria-expanded", "false");
  launch.innerHTML = '<span class="dot" aria-hidden="true"></span><span>Text / Chat with AC Services</span>';

  var panel = document.createElement("div");
  panel.className = "panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with AC Services");

  var head = document.createElement("div");
  head.className = "head";
  head.innerHTML =
    "<div><h2>AC Services, LLC</h2><p>Heating, cooling, and Generac · Eastern Kentucky</p></div>";
  var close = document.createElement("button");
  close.className = "close";
  close.type = "button";
  close.setAttribute("aria-label", "Close chat");
  close.textContent = "×";
  head.appendChild(close);

  var body = document.createElement("div");
  body.className = "body";

  var greeting = document.createElement("div");
  greeting.className = "bubble";
  greeting.textContent =
    "Hi! Thanks for contacting AC Services. Tap a topic for a quick answer, or send your details and Adam, Kenneth, and the crew will follow up.";

  var info = document.createElement("p");
  info.className = "info";
  info.textContent =
    "Hours: Monday–Friday, 24/7 emergency calls. Phones: " +
    PHONE_A +
    " · " +
    PHONE_B +
    ". 10-year installation warranty, 2-year service warranty, financing available.";

  var topics = document.createElement("div");
  topics.className = "topics";

  var thread = document.createElement("div");

  var form = document.createElement("form");
  form.innerHTML =
    "<label>Name<input name='name' required maxlength='80' autocomplete='name'></label>" +
    "<label>Mobile Phone<input name='phone' required maxlength='32' autocomplete='tel' inputmode='tel'></label>" +
    "<label>City/Town<input name='city' required maxlength='80' autocomplete='address-level2'></label>" +
    "<label>Service Type<select name='serviceType' required>" +
    "<option value=''>Choose a service</option>" +
    "<option>No Heat / No AC</option>" +
    "<option>New System Estimate</option>" +
    "<option>Generac Generator</option>" +
    "<option>Maintenance / Tune-Up</option>" +
    "<option>Hours & Service Area</option>" +
    "<option>Other</option>" +
    "</select></label>" +
    "<label>Brief Description of Issue<textarea name='message' required maxlength='2000'></textarea></label>" +
    "<p class='error' hidden></p>" +
    "<button class='send' type='submit'>Send to AC Services</button>";

  var selectedType = "";

  TOPICS.forEach(function (topic) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = topic.label;
    btn.addEventListener("click", function () {
      selectedType = topic.id;
      Array.prototype.forEach.call(topics.querySelectorAll("button"), function (el) {
        el.classList.toggle("active", el === btn);
      });
      var mine = document.createElement("div");
      mine.className = "bubble me";
      mine.textContent = topic.label;
      var reply = document.createElement("div");
      reply.className = "bubble";
      reply.textContent = topic.reply;
      thread.appendChild(mine);
      thread.appendChild(reply);
      var select = form.querySelector("select");
      if (select) select.value = topic.id;
      body.scrollTop = body.scrollHeight;
    });
    topics.appendChild(btn);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var error = form.querySelector(".error");
    var send = form.querySelector(".send");
    var data = {
      name: form.name.value,
      phone: form.phone.value,
      city: form.city.value,
      serviceType: form.serviceType.value || selectedType,
      message: form.message.value,
    };
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    if (send) send.disabled = true;
    fetch(origin + "/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (response) {
        return response.json().then(function (payload) {
          return { ok: response.ok, payload: payload };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          throw new Error(result.payload && result.payload.error ? result.payload.error : "Could not send your message.");
        }
        form.reset();
        form.hidden = true;
        var ok = document.createElement("div");
        ok.className = "ok";
        ok.textContent = result.payload.confirmation || CONFIRM;
        body.appendChild(ok);
        body.scrollTop = body.scrollHeight;
      })
      .catch(function (err) {
        if (error) {
          error.hidden = false;
          error.textContent = err && err.message ? err.message : "Could not send your message.";
        }
      })
      .then(function () {
        if (send) send.disabled = false;
      });
  });

  function setOpen(open) {
    panel.classList.toggle("open", open);
    launch.setAttribute("aria-expanded", open ? "true" : "false");
  }

  launch.addEventListener("click", function () {
    setOpen(!panel.classList.contains("open"));
  });
  close.addEventListener("click", function () {
    setOpen(false);
  });

  body.appendChild(greeting);
  body.appendChild(info);
  body.appendChild(topics);
  body.appendChild(thread);
  body.appendChild(form);
  panel.appendChild(head);
  panel.appendChild(body);
  wrap.appendChild(panel);
  wrap.appendChild(launch);
  shadow.appendChild(style);
  shadow.appendChild(wrap);

  function mount() {
    if (!document.body.contains(host)) document.body.appendChild(host);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
