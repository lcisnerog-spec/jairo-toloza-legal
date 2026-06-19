/* ===================================================
   JAIRO TOLOZA — booking.js
   Calendar, time slots, appointment confirmation
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const cfg = typeof CONFIG !== 'undefined' ? CONFIG : null;

  // ---- Verify payment came through ----
  const params = new URLSearchParams(window.location.search);
  const transState = params.get('transactionState') || params.get('lap_response_code');
  const ref = params.get('referenceCode') || params.get('ref') || '';

  const pending = JSON.parse(sessionStorage.getItem('jt_pending') || '{}');

  // If payment not approved, show warning (but still allow for demo)
  if (transState && transState !== '4' && transState !== 'APPROVED') {
    showPaymentWarning('El pago no fue aprobado. Por favor intente nuevamente.', ref);
    return;
  }

  // Show booking info banner
  if (pending.servicioLabel && pending.ref) {
    const banner = document.getElementById('bookingBanner');
    if (banner) {
      banner.innerHTML = `
        <i class="fas fa-check-circle" style="color:var(--success)"></i>
        Pago confirmado — Ref: <strong>${pending.ref}</strong> · Servicio: <strong>${pending.servicioLabel}</strong>
      `;
    }
  }

  // ---- Calendar ----
  const today = new Date();
  today.setHours(0,0,0,0);

  let currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = null;
  let selectedTime = null;

  const bookedSlots = JSON.parse(localStorage.getItem('jt_booked_slots') || '{}');

  const availDays = cfg ? cfg.AGENDA.DIAS_DISPONIBLES : [1,2,3,4,5];
  const morningSlots = cfg ? cfg.AGENDA.HORARIO_MANANA : ['08:00','09:00','10:00','11:00'];
  const afternoonSlots = cfg ? cfg.AGENDA.HORARIO_TARDE : ['14:00','15:00','16:00','17:00'];
  const allSlots = [...morningSlots, ...afternoonSlots];
  const maxDays = cfg ? cfg.AGENDA.MAX_DIAS_ADELANTE : 60;

  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + maxDays);

  const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const DAYS_SHORT = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

  function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function isAvailable(d) {
    const day = d.getDay();
    if (!availDays.includes(day)) return false;
    if (d < today) return false;
    if (d > maxDate) return false;
    const booked = bookedSlots[dateKey(d)] || [];
    return booked.length < allSlots.length;
  }

  function getAvailableSlots(d) {
    const booked = bookedSlots[dateKey(d)] || [];
    return allSlots.filter(s => !booked.includes(s));
  }

  function renderCalendar() {
    const container = document.getElementById('calendarGrid');
    if (!container) return;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = (firstDay + 6) % 7; // Monday-based
    const daysInMonth = new Date(year, month+1, 0).getDate();

    document.getElementById('calMonth').textContent = `${MONTHS[month]} ${year}`;

    // Disable prev if already at minimum month
    const prevBtn = document.getElementById('calPrev');
    const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prevBtn) prevBtn.disabled = currentDate <= minMonth;

    let html = '';
    // Empty cells
    for (let i = 0; i < startOffset; i++) html += '<div class="cal-day empty"></div>';

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const av = isAvailable(date);
      const isTd = dateKey(date) === dateKey(today);
      const isSel = selectedDate && dateKey(date) === dateKey(selectedDate);
      let cls = 'cal-day';
      if (!av) cls += ' disabled';
      else cls += ' available';
      if (isTd) cls += ' today';
      if (isSel) cls += ' selected';

      html += `<div class="${cls}" data-date="${dateKey(date)}">${d}</div>`;
    }

    container.innerHTML = html;

    container.querySelectorAll('.cal-day.available:not(.disabled)').forEach(el => {
      el.addEventListener('click', () => {
        const [y,m,dv] = el.dataset.date.split('-').map(Number);
        selectedDate = new Date(y, m-1, dv);
        selectedTime = null;
        renderCalendar();
        renderSlots(getAvailableSlots(selectedDate));
        updateFormState();
      });
    });
  }

  function renderSlots(slots) {
    const container = document.getElementById('timeSlots');
    if (!container) return;

    if (!selectedDate) {
      container.innerHTML = '<p class="slots-placeholder"><i class="fas fa-calendar-alt"></i> Seleccione una fecha para ver horarios</p>';
      return;
    }

    if (slots.length === 0) {
      container.innerHTML = '<p class="slots-placeholder">No hay horarios disponibles para esta fecha. Pruebe con otra fecha.</p>';
      return;
    }

    const morning = slots.filter(s => parseInt(s) < 12);
    const afternoon = slots.filter(s => parseInt(s) >= 14);

    let html = '';
    if (morning.length) {
      html += `<div class="slot-group">
        <span class="slot-group-label"><i class="fas fa-sun"></i> Mañana</span>
        <div class="slot-buttons">${morning.map(s => `<button class="time-slot" data-time="${s}">${s}</button>`).join('')}</div>
      </div>`;
    }
    if (afternoon.length) {
      html += `<div class="slot-group">
        <span class="slot-group-label"><i class="fas fa-cloud-sun"></i> Tarde</span>
        <div class="slot-buttons">${afternoon.map(s => `<button class="time-slot" data-time="${s}">${s}</button>`).join('')}</div>
      </div>`;
    }

    container.innerHTML = html;

    container.querySelectorAll('.time-slot').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedTime = btn.dataset.time;
        updateFormState();
      });
    });
  }

  function updateFormState() {
    const formCard = document.getElementById('bookingFormCard');
    const summaryDate = document.getElementById('summaryDate');
    const summaryTime = document.getElementById('summaryTime');

    if (formCard) {
      if (selectedDate && selectedTime) {
        formCard.querySelector('.booking-form-hidden').style.display = 'block';
        if (summaryDate) summaryDate.textContent = formatDate(selectedDate);
        if (summaryTime) summaryTime.textContent = selectedTime;
      }
    }
  }

  function formatDate(d) {
    const weekdays = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    return `${weekdays[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;
  }

  // ---- Nav buttons ----
  const prevBtn = document.getElementById('calPrev');
  const nextBtn = document.getElementById('calNext');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      if (currentDate > minMonth) {
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth()-1, 1);
        renderCalendar();
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const maxMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1);
      if (currentDate < maxMonth) {
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth()+1, 1);
        renderCalendar();
      }
    });
  }

  // Initial render
  renderCalendar();
  renderSlots([]);

  // ---- Booking form submission ----
  const bookingForm = document.getElementById('bookingSubmitForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!selectedDate || !selectedTime) {
        alert('Por favor seleccione fecha y hora.');
        return;
      }

      const motivo = document.getElementById('motivo').value.trim();
      if (!motivo) {
        alert('Por favor describa brevemente su caso.');
        return;
      }

      // Save appointment
      const appointment = {
        id: pending.ref || ('JT-' + Date.now()),
        clientName: pending.nombre || document.getElementById('clientName')?.value || 'Cliente',
        clientEmail: pending.email || '',
        clientPhone: pending.tel || '',
        servicio: pending.servicio || 'consulta-presencial',
        servicioLabel: pending.servicioLabel || 'Consulta',
        amount: pending.amount || 0,
        date: dateKey(selectedDate),
        time: selectedTime,
        motivo,
        paymentRef: pending.ref || '',
        paymentStatus: 'approved',
        status: 'pending',
        createdAt: Date.now()
      };

      // Save to localStorage (admin will see this)
      const appointments = JSON.parse(localStorage.getItem('jt_appointments') || '[]');
      appointments.unshift(appointment);
      localStorage.setItem('jt_appointments', JSON.stringify(appointments));

      // Mark slot as booked
      const key = dateKey(selectedDate);
      const slots = bookedSlots[key] || [];
      slots.push(selectedTime);
      bookedSlots[key] = slots;
      localStorage.setItem('jt_booked_slots', JSON.stringify(bookedSlots));

      // Save confirmation data
      sessionStorage.setItem('jt_confirmed', JSON.stringify(appointment));

      // Clear pending
      sessionStorage.removeItem('jt_pending');

      // Redirect to confirmation
      window.location.href = 'confirmacion.html';
    });
  }

  function showPaymentWarning(msg, ref) {
    const wrapper = document.querySelector('.booking-layout') || document.body;
    wrapper.innerHTML = `
      <div style="min-height:60vh;display:flex;align-items:center;justify-content:center;padding:40px;">
        <div style="text-align:center;max-width:420px;">
          <div style="font-size:3rem;color:#C0192F;margin-bottom:20px;">⚠</div>
          <h2 style="font-family:var(--font-d);margin-bottom:12px;">Pago no confirmado</h2>
          <p style="color:var(--text-m);margin-bottom:28px;">${msg}</p>
          <a href="pago.html" style="display:inline-flex;align-items:center;gap:8px;padding:12px 24px;background:var(--accent);color:#fff;border-radius:8px;font-weight:600;">
            ← Volver al pago
          </a>
          ${ref ? `<p style="margin-top:16px;font-size:0.8rem;color:var(--text-m);">Ref: ${ref}</p>` : ''}
        </div>
      </div>`;
  }
});
