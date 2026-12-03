(function () {
  'use strict';

  var WA_NUMBER = '5493464680109';

  // Año footer
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Menú móvil
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Fechas: mínimo hoy, egreso posterior al ingreso
  var checkin = document.getElementById('checkin');
  var checkout = document.getElementById('checkout');
  function iso(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  if (checkin && checkout) {
    var today = new Date();
    checkin.min = iso(today);
    checkout.min = iso(today);
    checkin.addEventListener('change', function () {
      if (!checkin.value) return;
      var next = new Date(checkin.value + 'T00:00:00');
      next.setDate(next.getDate() + 1);
      checkout.min = iso(next);
      if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
    });
  }

  function formatDate(value) {
    var p = value.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function setMsg(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = 'form-msg' + (type ? ' ' + type : '');
  }

  // Disponibilidad -> WhatsApp
  var availForm = document.getElementById('availability-form');
  var availMsg = document.getElementById('availability-msg');
  if (availForm) {
    availForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!checkin.value || !checkout.value) {
        setMsg(availMsg, 'Completá las fechas de ingreso y egreso.', 'error');
        return;
      }
      if (checkout.value <= checkin.value) {
        setMsg(availMsg, 'La fecha de egreso debe ser posterior al ingreso.', 'error');
        return;
      }
      var guests = document.getElementById('guests').value;
      var text = 'Hola, quisiera consultar disponibilidad en el Hotel Cuatro Plazas.\n' +
        'Ingreso: ' + formatDate(checkin.value) + '\n' +
        'Egreso: ' + formatDate(checkout.value) + '\n' +
        'Huéspedes: ' + guests;
      setMsg(availMsg, 'Abriendo WhatsApp…', 'ok');
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

   // Contacto -> correo / WhatsApp 
  var contactForm = document.getElementById('contact-form');
  var contactMsg = document.getElementById('contact-msg');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      
      
      var nameInput = document.getElementById('name');
      var emailInput = document.getElementById('email');
      var messageInput = document.getElementById('message');

      nameInput.classList.remove('error');
      emailInput.classList.remove('error');
      messageInput.classList.remove('error');

      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var message = messageInput.value.trim();
      
      var isValid = true;
      var errorMessages = [];

      
      if (!name) {
        nameInput.classList.add('error');
        isValid = false;
        errorMessages.push('nombre');
      }
      
      // Validar email (vacío o formato incorrecto)
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.classList.add('error');
        isValid = false;
        errorMessages.push('email');
      }
      
      if (!message) {
        messageInput.classList.add('error');
        isValid = false;
        errorMessages.push('mensaje');
      }

     
      if (!isValid) {
        var textoError = "Revisá ";
        if (errorMessages.length === 1) {
          textoError += errorMessages[0] + ".";
        } else {
          var ultimo = errorMessages.pop();
          textoError += errorMessages.join(", ") + " y " + ultimo + ".";
        }
        setMsg(contactMsg, textoError, 'error');
        return;
      }

      
      var subject = 'Consulta desde la web - ' + name;
      var body = message + '\n\n' + name + '\n' + email;
      setMsg(contactMsg, 'Abriendo tu programa de correo…', 'ok');
      window.location.href = 'mailto:contacto@hotelcuatroplazas.com.ar?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });

    
    var inputs = [document.getElementById('name'), document.getElementById('email'), document.getElementById('message')];
    inputs.forEach(function(input) {
      input.addEventListener('input', function() {
        this.classList.remove('error');
      });
    });
  }

  // Lightbox de galería
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lastFocus = null;

  function closeLightbox() {
    lightbox.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.g-item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      lastFocus = btn;
     var photo = btn.querySelector('img');
if (photo) {
  lbImg.className = 'lb-img';
  lbImg.style.backgroundImage = 'url("' + (photo.currentSrc || photo.src) + '")';
  lbImg.setAttribute('role', 'img');
  lbImg.setAttribute('aria-label', photo.alt);
} else {
  var cls = Array.prototype.find.call(btn.classList, function (c) { return c.indexOf('img-') === 0; });
  lbImg.className = 'lb-img ' + (cls || '');
}
      lbCap.textContent = btn.getAttribute('data-label') || '';
      lightbox.hidden = false;
      lightbox.querySelector('.lb-close').focus();
    });
  });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lb-close')) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  // Animación de entrada 
  var targets = document.querySelectorAll('.section .container, .card');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
  // Carruseles
  document.querySelectorAll('.carousel').forEach(function (car) {
    var track = car.querySelector('.carousel-track');
    var slides = track.children;
    var dotsBox = car.querySelector('.carousel-dots');
    var dots = [];
    Array.prototype.forEach.call(slides, function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      dots.push(b);
    });
    function current() { return Math.round(track.scrollLeft / track.clientWidth) || 0; }
    function go(i) {
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
    }
    function paint() {
      var c = current();
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === c ? 'true' : 'false'); });
    }
    car.querySelector('.prev').addEventListener('click', function () { go(current() - 1); });
    car.querySelector('.next').addEventListener('click', function () { go(current() + 1); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(paint); }, { passive: true });
    paint();
  });

  // Ventanas de comodidades 
  document.querySelectorAll('[data-modal]').forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute('data-modal'));
    if (!dlg || typeof dlg.showModal !== 'function') return;
    btn.addEventListener('click', function () {
      dlg.showModal();
      document.body.classList.add('modal-open');
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.hasAttribute('data-close')) dlg.close();
    });
    dlg.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
      btn.focus();
    });
  });
})();