/* ==================================================
   RETAIL BOOKING PROTOTYPE  (pairs with retail-proto.css)
   Reads the Home hero booking widget's params from the URL and draws an emulated
   core.savoya.net "New Reservation" page with those fields filled in.
   Params: trip_type (one_way | airport | hourly), pickup, dropoff, flight, hours, date (YYYY-MM-DD), time (HH:MM).
   Renders into [data-retail-proto], or the end of <body> if there is none.
================================================== */
(function () {
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var P = new URLSearchParams(location.search);
  var t = {
    mode: ['one_way', 'airport', 'hourly'].indexOf(P.get('trip_type')) > -1 ? P.get('trip_type') : 'one_way',
    pickup: (P.get('pickup') || '').trim(), dropoff: (P.get('dropoff') || '').trim(), flight: (P.get('flight') || '').trim(),
    hours: (P.get('hours') || '').trim(), date: P.get('date') || '', time: P.get('time') || ''
  };
  var air = t.mode === 'airport', hourly = t.mode === 'hourly';
  var hoursTxt = t.hours ? (/^\d+$/.test(t.hours) ? t.hours + ' hours' : t.hours) : '';

  function fmtDate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? m[2] + '/' + m[3] + '/' + m[1] : v; }
  function fmtTime(v) { var m = /^(\d{1,2}):(\d{2})/.exec(v); if (!m) return v; var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m[2] + ' ' + ap; }
  function splitFlight(v) { var m = /^([A-Za-z0-9]{2})\s*-?\s*(\d{1,4})$/.exec(v); return m ? { airline: m[1].toUpperCase(), num: m[2] } : { airline: '', num: v }; }
  function field(ph, val) { return '<div class="rp-in' + (val ? ' is-f' : '') + '">' + esc(val || ph) + '</div>'; }
  function fixed(v) { return '<div class="rp-in is-set">' + esc(v) + '</div>'; }
  function opts(list, on) {
    return '<div class="rp-opts">' + list.map(function (o) {
      return '<div class="rp-opt' + (o[0] === on ? ' is-on' : '') + '"><i></i><span><b>' + esc(o[0]) + '</b>' + esc(o[1]) + '</span></div>';
    }).join('') + '</div>';
  }
  var PIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var PERSON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/></svg>';

  // Pick-up
  var pu = ['<p class="rp-lbl">Pick-up Location Type:</p><p class="rp-sub">Select your pick-up location type and provide the necessary details.</p>',
    opts([['Address', 'Pick-up at any non-airport address'], ['Commercial Airline', 'Pick-up at Commercial Airport'], ['Private Airline', 'Pick-up at Private Airport or FBO']], air ? 'Commercial Airline' : 'Address')];
  if (air) {
    var f = splitFlight(t.flight);
    pu.push('<p class="rp-lbl">Flight Information:</p>', fixed('Arrival'), field('Search Airport *', t.pickup),
      '<div class="rp-row">' + field('Search Airline *', f.airline) + field('Flight Number *', f.num) + '</div>',
      '<div class="rp-row">' + field('Flight Arrival Date *', t.date ? fmtDate(t.date) : '') + field('Arrival Time', t.time ? fmtTime(t.time) : '') + '</div>',
      '<p class="rp-lbl">Preferred Pick-up Location:</p><div class="rp-radio"><span class="is-on">Baggage Claim</span><span>Curbside</span></div>',
      '<div class="rp-warn">Please note that this is a preference and may not be guaranteed due to airport protocols.</div>');
  } else {
    pu.push('<p class="rp-lbl">Pick-up Location Details:</p>', field('Search Location', t.pickup), field('Location Name', ''),
      '<div class="rp-row">' + field('Address *', '') + field('Zip *', '') + '</div>',
      '<div class="rp-row">' + field('Pick-up Date *', t.date ? fmtDate(t.date) : '') + field('Pick-up Time *', t.time ? fmtTime(t.time) : '') + '</div>');
  }
  pu.push('<p class="rp-lbl">Add Notes:</p>' + (hourly && hoursTxt
    ? '<div class="rp-in rp-note is-f">' + esc('Hourly service, ' + hoursTxt + '. Chauffeur stays with the passenger.') + '</div>'
    : '<div class="rp-in rp-note">Add notes for your chauffeur with specific pick-up or drop-off instructions.</div>'));

  // Drop-off
  var toAirport = !hourly && /airport|\b[A-Z]{3}\b/.test(t.dropoff);
  var dOn = hourly ? 'As Directed' : toAirport ? 'Commercial Airline' : 'Address';
  var dl = ['<p class="rp-lbl">Drop-off Location Type:</p>', opts([['Address', 'Drop-off at any non-airport address'], ['Commercial Airline', 'Drop-off at Commercial Airport'], ['Private Airline', 'Drop-off at Private Airport or FBO'], ['As Directed', 'Driver goes wherever instructed']], dOn)];
  if (hourly) dl.push('<p class="rp-lbl">As Directed:</p>', field('Duration', hoursTxt));
  else if (toAirport) dl.push('<p class="rp-lbl">Flight Information:</p>', fixed('Departure'), field('Search Airport *', t.dropoff), '<div class="rp-row">' + field('Search Airline *', '') + field('Flight Number *', '') + '</div>');
  else dl.push('<p class="rp-lbl">Drop-off Location Details:</p>', field('Search Location', t.dropoff), '<div class="rp-row">' + field('Address *', '') + field('Zip *', '') + '</div>');

  // Summary
  var when = [t.date ? fmtDate(t.date) : '', t.time ? fmtTime(t.time) : ''].filter(Boolean).join(' · ');
  var rows = [['Trip', { one_way: 'One way', airport: 'Airport pickup', hourly: 'By the hour' }[t.mode]], ['Pick-up', t.pickup],
    air ? ['Flight', t.flight] : null, hourly ? ['Duration', hoursTxt] : ['Drop-off', t.dropoff], ['When', when]]
    .filter(function (r) { return r && r[1]; });
  var hasTrip = !!(t.pickup || t.dropoff || t.flight || t.date);
  var back = /savoya/.test(document.referrer) ? document.referrer : '/home-page-v2';

  var html =
    '<div class="rp">' +
    '<div class="rp-tag"><b>Prototype</b><span>Emulated core.savoya.net retail booking, filled from the savoya.com hero.</span>' + (location.search ? '<code>' + esc(location.search) + '</code>' : '') + '</div>' +
    '<header class="rp-head"><h1>New Reservation</h1><span class="rp-btn is-ghost">Map</span><span class="rp-btn">Review Quote Before Booking</span></header>' +
    '<div class="rp-body"><p class="rp-login">Already have an account? Log in <a href="#" onclick="return false">here</a></p>' +
    (hasTrip ? '<div class="rp-carried"><span>Trip details carried over from <b>savoya.com</b>. Check them, then continue.</span><a href="' + esc(back) + '">Edit on savoya.com</a></div>'
      : '<div class="rp-carried"><span>No trip details came through. Start from the savoya.com hero to see the hand-off.</span><a href="/home-page-v2">Go to savoya.com</a></div>') +
    '<div class="rp-grid"><div class="rp-form">' +
    '<div class="rp-sec"><div class="rp-sech"><span class="rp-ic">' + PIN + '</span><h2>Pick-up</h2></div><div class="rp-secb">' + pu.join('') + '</div></div>' +
    '<span class="rp-stop">+ Add Stop</span>' +
    '<div class="rp-sec"><div class="rp-sech"><span class="rp-ic">' + PERSON + '</span><h2>Drop-off</h2></div><div class="rp-secb">' + dl.join('') + '</div></div>' +
    '<div class="rp-next"><span class="rp-btn">Next: Booker →</span></div></div>' +
    '<aside class="rp-sum" aria-label="Reservation summary"><h2>Reservation Summary</h2><div class="rp-k">Itinerary</div>' +
    (hasTrip ? '<dl>' + rows.map(function (r) { return '<div class="rp-it"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '<p class="rp-empty">No itinerary yet.</p>') +
    '<div class="rp-k">Booker <span>?</span></div><div class="rp-k">Passengers <span>?</span></div><div class="rp-k">Vehicle <span>?</span></div>' +
    '<span class="rp-btn">Review Quote Before Booking</span></aside></div></div></div>';

  function mount() {
    var host = document.querySelector('[data-retail-proto]');
    if (!host) { host = document.createElement('div'); document.body.appendChild(host); }
    host.innerHTML = html;
    document.title = 'New Reservation · Prototype | Savoya';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
