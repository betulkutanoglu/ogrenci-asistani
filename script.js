/* ---- Tema ---- */
var root = document.documentElement;
var themeBtn = document.getElementById("themeBtn");
function systemDark() { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; }
function isDark() { var t = root.getAttribute("data-theme"); return t ? t === "dark" : systemDark(); }
function icon() { themeBtn.textContent = isDark() ? "☀️" : "🌙"; }
try { var s = localStorage.getItem("tema"); if (s) root.setAttribute("data-theme", s); } catch (e) {}
icon();
themeBtn.addEventListener("click", function () {
  var n = isDark() ? "light" : "dark";
  root.setAttribute("data-theme", n);
  try { localStorage.setItem("tema", n); } catch (e) {}
  icon();
});

/* ---- Hesap kayıtları (bu tarayıcıda saklanır) ---- */
function kullanicilar() {
  try { return JSON.parse(localStorage.getItem("kullanicilar") || "{}"); } catch (e) { return {}; }
}
function kaydet(obj) {
  try { localStorage.setItem("kullanicilar", JSON.stringify(obj)); return true; } catch (e) { return false; }
}
/* Şifreyi düz yazı olarak değil, özet (hash) olarak saklar */
function ozet(metin) {
  if (window.crypto && crypto.subtle && window.TextEncoder) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }
  return Promise.resolve("b64:" + btoa(unescape(encodeURIComponent(metin))));
}

/* ---- Sekmeler ---- */
var mod = "sifre";
var kayitModu = false;
var tabSifre = document.getElementById("tabSifre");
var tabKod = document.getElementById("tabKod");
var sifreBlok = document.getElementById("sifreBlok");
var gonder = document.getElementById("gonder");
var msg = document.getElementById("msg");
var sifre = document.getElementById("sifre");

function setMod(m) {
  mod = m;
  tabSifre.classList.toggle("active", m === "sifre");
  tabKod.classList.toggle("active", m === "kod");
  sifreBlok.style.display = m === "sifre" ? "block" : "none";
  gonder.textContent = m === "sifre" ? "Giriş Yap" : "Kod Gönder";
  msg.textContent = "";
}
tabSifre.addEventListener("click", function () { setMod("sifre"); });
tabKod.addEventListener("click", function () { setMod("kod"); });

/* ---- Giriş / Kayıt modu değiştirme ---- */
var baslik = document.querySelector("#main h1");
var altYazi = document.querySelector("#main .sub");
var sekmeler = document.querySelector(".tabs");
var unuttumBtn = document.getElementById("unuttum");
var kayitLink = document.querySelector(".btn-fill");

function setKayit(k) {
  kayitModu = k;
  setMod("sifre");
  if (k) {
    baslik.textContent = "Hesap oluştur";
    altYazi.textContent = "E-posta ve şifreni yaz, hesabını hemen oluşturalım.";
    sekmeler.style.visibility = "hidden";
    unuttumBtn.style.visibility = "hidden";
    gonder.textContent = "Kayıt Ol";
    kayitLink.textContent = "Giriş Yap";
    sifre.setAttribute("autocomplete", "new-password");
  } else {
    baslik.textContent = "Çalışma alanına giriş yap";
    altYazi.textContent = "Ders materyallerine, terim korumalı özetlere ve kaynak referanslı testlere eriş.";
    sekmeler.style.visibility = "visible";
    unuttumBtn.style.visibility = "visible";
    gonder.textContent = "Giriş Yap";
    kayitLink.textContent = "Kayıt Ol";
    sifre.setAttribute("autocomplete", "current-password");
  }
  msg.textContent = "";
}
kayitLink.addEventListener("click", function (e) {
  e.preventDefault();
  setKayit(!kayitModu);
});

/* ---- Şifre göster/gizle ---- */
document.getElementById("goz").addEventListener("click", function () {
  var gizli = sifre.type === "password";
  sifre.type = gizli ? "text" : "password";
  document.getElementById("gozIkon").innerHTML = gizli
    ? '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2"/><path d="M6.6 6.6C3.7 8.5 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'
    : '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>';
});

/* ---- Bilgi mesajları ---- */
function bilgi(t) { msg.className = "msg info"; msg.textContent = t; }
document.getElementById("unuttum").addEventListener("click", function () { bilgi("Şifre sıfırlama sonraki aşamada eklenecek."); });
document.getElementById("yeniSifre").addEventListener("click", function () { bilgi("Yeni şifre oluşturma sonraki aşamada eklenecek."); });

/* ---- Başarı ekranı ---- */
function basariGoster(baslikMetni, aciklama) {
  document.getElementById("basari").textContent = baslikMetni;
  document.getElementById("kimlik").textContent = aciklama;
  document.getElementById("main").style.display = "none";
  document.getElementById("success").style.display = "block";
}

/* ---- Form gönderme: kayıt ve giriş ---- */
document.getElementById("form").addEventListener("submit", function (e) {
  e.preventDefault();
  msg.className = "msg";
  var email = document.getElementById("email").value.trim().toLowerCase();
  var s = sifre.value;

  if (email === "") { msg.textContent = "Lütfen e-posta adresini yaz."; return; }
  if (email.indexOf("@") < 1 || email.indexOf(".") < 0) { msg.textContent = "E-posta adresi geçerli görünmüyor."; return; }

  /* E-posta kodu sekmesi (demo) */
  if (mod === "kod" && !kayitModu) {
    basariGoster("Kod gönderildi!", email + " adresine giriş kodu gönderildiği varsayılıyor (demo).");
    return;
  }

  if (s === "") { msg.textContent = "Lütfen şifreni yaz."; return; }
  if (s.length < 6) { msg.textContent = "Şifren en az 6 karakter olmalı."; return; }

  var users = kullanicilar();

  /* KAYIT */
  if (kayitModu) {
    if (users[email]) {
      msg.textContent = "Bu e-posta ile zaten bir hesap var. Giriş yapabilirsin.";
      return;
    }
    ozet(email + ":" + s).then(function (h) {
      users[email] = h;
      if (!kaydet(users)) {
        msg.textContent = "Hesap kaydedilemedi. Tarayıcı depolaması kapalı olabilir.";
        return;
      }
      setKayit(false);
      sifre.value = "";
      bilgi("Hesabın oluşturuldu! Şimdi giriş yapabilirsin.");
    });
    return;
  }

  /* GİRİŞ */
  if (!users[email]) {
    msg.textContent = "Bu e-posta ile kayıtlı hesap bulunamadı. Önce Kayıt Ol.";
    return;
  }
  ozet(email + ":" + s).then(function (h) {
    if (h !== users[email]) {
      msg.textContent = "E-posta veya şifre hatalı.";
      return;
    }
    basariGoster("Giriş yapıldı!", email + " ile giriş yaptın.");
  });
});
/* ---- Kart boyunu sabit tut ---- */
var formEl = document.getElementById("form");
function sabitleBoy() {
  var onceki = sifreBlok.style.display;
  sifreBlok.style.display = "block";
  formEl.style.minHeight = "";
  formEl.style.minHeight = formEl.offsetHeight + "px";
  sifreBlok.style.display = onceki;
}
window.addEventListener("load", sabitleBoy);
window.addEventListener("resize", sabitleBoy);
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(sabitleBoy); }