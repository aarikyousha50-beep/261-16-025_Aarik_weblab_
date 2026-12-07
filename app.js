window.onload = function () {
  var topBtn = document.getElementById('topBtn');
  if (topBtn) {
    window.onscroll = function () {
      if (document.body.scrollTop > 200 || document.documentElement.scrollTop > 200) {
        topBtn.style.display = 'block';
      } else {
        topBtn.style.display = 'none';
      }
    };

    topBtn.onclick = function () {
      window.scrollTo(0, 0);
    };
  }

  var slides = document.getElementsByClassName('slide');
  if (slides.length > 0) {
    var slideIndex = 0;
    var nextBtn = document.getElementById('nextBtn');
    var prevBtn = document.getElementById('prevBtn');

    function updateSlide(n) {
      for (var i = 0; i < slides.length; i++) {
        slides[i].className = 'slide';
      }
      slides[n].className = 'slide active';
    }

    if (nextBtn && prevBtn) {
      nextBtn.onclick = function () {
        slideIndex = (slideIndex + 1) % slides.length;
        updateSlide(slideIndex);
      };

      prevBtn.onclick = function () {
        slideIndex = (slideIndex - 1 + slides.length) % slides.length;
        updateSlide(slideIndex);
      };
    }

    setInterval(function () {
      slideIndex = (slideIndex + 1) % slides.length;
      updateSlide(slideIndex);
    }, 4000);
  }

  var regionFilter = document.getElementById('regionFilter');
  var priceFilter = document.getElementById('priceFilter');
  var cards = document.getElementsByClassName('destination-card');

  if (regionFilter && priceFilter && cards.length > 0) {
    function filterCards() {
      var selectedRegion = regionFilter.value;
      var maxPrice = parseInt(priceFilter.value);
      document.getElementById('priceDisplay').innerHTML = 'BDT ' + maxPrice;

      for (var j = 0; j < cards.length; j++) {
        var cardRegion = cards[j].getAttribute('data-region');
        var cardPrice = parseInt(cards[j].getAttribute('data-price'));

        var regionMatch = selectedRegion === 'all' || cardRegion === selectedRegion;
        var priceMatch = cardPrice <= maxPrice;

        if (regionMatch && priceMatch) {
          cards[j].style.display = 'block';
        } else {
          cards[j].style.display = 'none';
        }
      }
    }

    regionFilter.onchange = filterCards;
    priceFilter.oninput = filterCards;
  }

  var bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    var travelersInput = document.getElementById('travelers');
    var packageSelect = document.getElementById('packageSelect');
    var transitRadios = document.getElementsByName('transitType');
    var localRadios = document.getElementsByName('localType');
    var dateInput = document.getElementById('travelDate');
    var dateError = document.getElementById('dateError');
    var hotelAddon = document.getElementById('hotelAddon');
    var guideAddon = document.getElementById('guideAddon');

    function updateTransitLabels(acBusFare) {
      var nonAcFare = acBusFare - 1000;
      var trainFare = nonAcFare - 300;

      document.getElementById('labelAcBus').innerHTML = 'AC Bus (+BDT ' + acBusFare + ')';
      document.getElementById('labelNonAcBus').innerHTML = 'Non-AC Bus (+BDT ' + nonAcFare + ')';
      document.getElementById('labelTrain').innerHTML = 'Train Express (+BDT ' + trainFare + ')';
    }

    function calculateCost() {
      var count = parseInt(travelersInput.value);
      if (isNaN(count) || count < 1) {
        count = 1;
      }

      var selectedOption = packageSelect.options[packageSelect.selectedIndex];
      var basePrice = parseInt(selectedOption.value) || 0;
      var acBusFare = parseInt(selectedOption.getAttribute('data-ac')) || 1800;
      var days = parseInt(selectedOption.getAttribute('data-days')) || 1;

      updateTransitLabels(acBusFare);

      var selectedTransit = 'ac';
      for (var tr = 0; tr < transitRadios.length; tr++) {
        if (transitRadios[tr].checked) {
          selectedTransit = transitRadios[tr].value;
          break;
        }
      }

      var currentTransitFare = 0;
      if (selectedTransit === 'ac') {
        currentTransitFare = acBusFare;
      } else if (selectedTransit === 'nonac') {
        currentTransitFare = acBusFare - 1000;
      } else if (selectedTransit === 'train') {
        currentTransitFare = acBusFare - 1300;
      }

      var isJeep = false;
      for (var lr = 0; lr < localRadios.length; lr++) {
        if (localRadios[lr].checked && localRadios[lr].value === 'jeep') {
          isJeep = true;
          break;
        }
      }

      var jeepTotal = isJeep ? (4000 * days) : 0;

      var addons = 0;
      if (hotelAddon.checked) {
        addons = addons + parseInt(hotelAddon.value);
      }
      if (guideAddon.checked) {
        addons = addons + parseInt(guideAddon.value);
      }

      var perPersonCost = basePrice + currentTransitFare + addons;
      var subtotal = (perPersonCost * count) + jeepTotal;
      var discount = 0;

      if (count >= 5) {
        discount = subtotal * 0.10;
      }

      var finalTotal = subtotal - discount;

      document.getElementById('outBaseRate').innerHTML = 'BDT ' + basePrice;
      document.getElementById('outTransitRate').innerHTML = 'BDT ' + currentTransitFare;
      document.getElementById('outJeepRate').innerHTML = 'BDT ' + jeepTotal;
      document.getElementById('outSubtotal').innerHTML = 'BDT ' + subtotal;
      document.getElementById('outDiscount').innerHTML = 'BDT ' + discount;
      document.getElementById('outTotal').innerHTML = 'BDT ' + finalTotal;
    }

    travelersInput.oninput = calculateCost;
    packageSelect.onchange = calculateCost;
    hotelAddon.onchange = calculateCost;
    guideAddon.onchange = calculateCost;

    for (var t = 0; t < transitRadios.length; t++) {
      transitRadios[t].onchange = calculateCost;
    }
    for (var l = 0; l < localRadios.length; l++) {
      localRadios[l].onchange = calculateCost;
    }

    bookingForm.onsubmit = function (e) {
      e.preventDefault();
      var userDate = new Date(dateInput.value);
      var now = new Date();
      now.setHours(0, 0, 0, 0);

      if (!dateInput.value || userDate < now) {
        dateError.style.display = 'block';
        dateError.innerHTML = 'Travel date cannot be in the past.';
        return false;
      } else {
        dateError.style.display = 'none';
      }

      var confBox = document.getElementById('confirmationBox');
      if (confBox) {
        var chosenTransitText = '';
        for (var idx = 0; idx < transitRadios.length; idx++) {
          if (transitRadios[idx].checked) {
            chosenTransitText = transitRadios[idx].parentElement.textContent.trim();
            break;
          }
        }

        var isJeepSelected = false;
        for (var k = 0; k < localRadios.length; k++) {
          if (localRadios[k].checked && localRadios[k].value === 'jeep') {
            isJeepSelected = true;
            break;
          }
        }

        document.getElementById('confName').innerHTML = document.getElementById('fullName').value;
        document.getElementById('confEmail').innerHTML = document.getElementById('email').value;
        document.getElementById('confDate').innerHTML = dateInput.value;
        document.getElementById('confTransit').innerHTML = chosenTransitText;
        document.getElementById('confLocal').innerHTML = isJeepSelected ? 'Private 4x4 Safari Jeep' : 'Shared Transit (Free)';
        document.getElementById('confTotal').innerHTML = document.getElementById('outTotal').innerHTML;
        confBox.style.display = 'block';
      }

      alert('Booking inquiry sent successfully.');
    };

    calculateCost();
  }

  var accordions = document.getElementsByClassName('accordion-title');
  if (accordions.length > 0) {
    for (var a = 0; a < accordions.length; a++) {
      accordions[a].onclick = function () {
        var content = this.nextElementSibling;
        if (content.style.display === 'block') {
          content.style.display = 'none';
        } else {
          for (var m = 0; m < accordions.length; m++) {
            accordions[m].nextElementSibling.style.display = 'none';
          }
          content.style.display = 'block';
        }
      };
    }
  }

  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.onsubmit = function (e) {
      e.preventDefault();
      alert('Message sent successfully.');
      contactForm.reset();
    };
  }
};