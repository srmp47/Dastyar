const input = document.querySelector('.search-inner input');
const btn = document.querySelector('.search-btn');

function doGoogleSearch(q) {
  const query = (q || '').trim();
  if (!query) {
    input && input.focus();
    return;
  }
  const url = 'https://www.google.com/search?q=' + encodeURIComponent(query);
  window.location.href = url;
}

if (btn) {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    doGoogleSearch(input && input.value);
  });
}

if (input) {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doGoogleSearch(input.value);
    }
  });
}

(function setupQuickLinks() {
  const quickAccessContainer = document.querySelector('.quick_access');
  const LINKS_KEY = 'hw1_quick_links_v1';
  
  function loadLinks() {
    try {
      const raw = localStorage.getItem(LINKS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch(e) {
      return [];
    }
  }
  
  function saveLinks(links) {
    try {
      localStorage.setItem(LINKS_KEY, JSON.stringify(links));
    } catch(e) {}
  }
  
  function initializeLinks() {
    const savedLinks = loadLinks();
    quickAccessContainer.innerHTML = '';
    
    savedLinks.forEach((link, index) => {
      createLinkElement(link.url, index, link.customName);
    });
    
    createAddLinkElement(savedLinks.length);
    updateContainerScroll();
  }
  
  function createLinkElement(url, index, customName = null) {
    const el = document.createElement('div');
    el.className = 'link';
    el.dataset.index = index;
    el.style.position = 'relative';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'link-label';
    
    const iconImg = document.createElement('img');
    iconImg.className = 'link-icon';
    iconImg.alt = '';
    iconImg.style.display = 'none';
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'link-delete';
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('aria-label', 'حذف میان‌بر');
    deleteBtn.textContent = '×';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'link-edit';
    editBtn.type = 'button';
    editBtn.setAttribute('aria-label', 'ویرایش میان‌بر');
    editBtn.textContent = '✎';

    Object.assign(deleteBtn.style, { 
      position: 'absolute', 
      top: '6px', 
      left: '6px', 
      display: 'none',
      width: '24px',
      height: '24px',
      border: 'none',
      background: 'rgba(0,0,0,0.35)',
      color: '#fff',
      borderRadius: '50%',
      cursor: 'pointer',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0',
      zIndex: '5',
      fontSize: '14px',
      lineHeight: '1'
    });
    
    Object.assign(editBtn.style, { 
      position: 'absolute', 
      top: '6px', 
      right: '6px', 
      display: 'none',
      width: '24px',
      height: '24px',
      border: 'none',
      background: 'rgba(0,0,0,0.35)',
      color: '#fff',
      borderRadius: '50%',
      cursor: 'pointer',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0',
      zIndex: '5',
      fontSize: '13px',
      lineHeight: '1'
    });

    el.appendChild(iconImg);
    el.appendChild(labelSpan);
    el.appendChild(deleteBtn);
    el.appendChild(editBtn);
    quickAccessContainer.appendChild(el);

    function faviconFor(url) {
      try {
        const u = new URL(url);
        return 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(u.hostname) + '&sz=64';
      } catch {
        return '';
      }
    }

    function setSaved(url, name = null) {
      el.title = url;
      
      if (name) {
        labelSpan.textContent = name;
      } else {
        try { 
          labelSpan.textContent = new URL(url).hostname.replace('www.', ''); 
        } catch { 
          labelSpan.textContent = url; 
        }
      }

      labelSpan.style.display = 'none';
      deleteBtn.style.display = 'none';
      editBtn.style.display = 'none';
      iconImg.style.display = 'none';

      const fav = faviconFor(url);
      if (fav) {
        iconImg.onload = null;
        iconImg.onerror = null;

        iconImg.onload = () => {
          const links = loadLinks();
          if (links[index]?.url !== url) return;
          iconImg.style.display = 'block';
          labelSpan.style.display = 'none';
          deleteBtn.style.display = 'flex';
          editBtn.style.display = 'flex';
        };
        
        iconImg.onerror = () => {
          iconImg.style.display = 'none';
          labelSpan.style.display = 'block';
          deleteBtn.style.display = 'flex';
          editBtn.style.display = 'flex';
        };

        iconImg.src = fav;
      } else {
        iconImg.onload = null;
        iconImg.onerror = null;
        iconImg.src = '';
        iconImg.style.display = 'none';
        labelSpan.style.display = 'block';
        deleteBtn.style.display = 'flex';
        editBtn.style.display = 'flex';
      }
      
      const links = loadLinks();
      links[index] = { url, customName: name };
      saveLinks(links);
    }

    function clearSavedUI() {
      const links = loadLinks();
      links.splice(index, 1);
      saveLinks(links);
      initializeLinks();
    }

    if (url) {
      setSaved(url, customName);
    } else {
      labelSpan.textContent = '+';
      labelSpan.style.display = 'inline-block';
      deleteBtn.style.display = 'none';
      editBtn.style.display = 'none';
      iconImg.style.display = 'none';
    }

    el.addEventListener('click', (e) => {
      if (e.target === deleteBtn || e.target === editBtn) return;
      
      if (url) {
        window.location.href = url;
        return;
      }
      
      let newUrl = prompt('Enter URL for this shortcut (include http:// or https://):', 'https://');
      if (!newUrl) return;
      newUrl = newUrl.trim();
      if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(newUrl)) newUrl = 'https://' + newUrl;
      try { 
        new URL(newUrl); 
      } catch { 
        alert('Invalid URL. Aborted.'); 
        return; 
      }
      
      setSaved(newUrl, customName);
      
      const links = loadLinks();
      createAddLinkElement(links.length);
      updateContainerScroll();
    });

    editBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const links = loadLinks();
      const currentLink = links[index];
      if (!currentLink) return;
      
      let newUrl = prompt('Edit URL for this shortcut:', currentLink.url);
      if (!newUrl) return;
      newUrl = newUrl.trim();
      if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(newUrl)) newUrl = 'https://' + newUrl;
      try { 
        new URL(newUrl); 
      } catch { 
        alert('Invalid URL. Aborted.'); 
        return; 
      }
      
      setSaved(newUrl, currentLink.customName);
    });

    deleteBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const ok = confirm('آیا می‌خواهید این میان‌بر حذف شود؟');
      if (!ok) return;
      clearSavedUI();
    });
  }
  
  function createAddLinkElement(index) {
    const el = document.createElement('div');
    el.className = 'link add-link';
    el.dataset.index = index;
    el.style.position = 'relative';
    el.style.cursor = 'pointer';
    el.title = 'افزودن میان‌بر جدید';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'link-label';
    labelSpan.textContent = '+';
    labelSpan.style.fontSize = '24px';
    labelSpan.style.color = 'var(--accent)';
    
    el.appendChild(labelSpan);
    quickAccessContainer.appendChild(el);
    
    el.addEventListener('click', () => {
      let newUrl = prompt('Enter URL for new shortcut (include http:// or https://):', 'https://');
      if (!newUrl) return;
      newUrl = newUrl.trim();
      if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(newUrl)) newUrl = 'https://' + newUrl;
      try { 
        new URL(newUrl); 
      } catch { 
        alert('Invalid URL. Aborted.'); 
        return; 
      }
      
      const links = loadLinks();
      links.push({ url: newUrl, customName: null });
      saveLinks(links);
      initializeLinks();
    });
  }
  
  function updateContainerScroll() {
    const links = quickAccessContainer.querySelectorAll('.link');
    if (links.length > 8) {
      quickAccessContainer.style.overflowY = 'auto';
      quickAccessContainer.style.maxHeight = 'calc(100vh - 180px)';
    } else {
      quickAccessContainer.style.overflowY = 'visible';
      quickAccessContainer.style.maxHeight = 'none';
    }
  }

  initializeLinks();
})();

let NOTES_KEY = 'hw1_notes_v1';

function loadNotes(){
  try{
    const raw = localStorage.getItem(NOTES_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    return [];
  }
}

function saveNotes(notes){
  try{
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }catch(e){}
}

const persianMonths = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

const persianWeekdays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

function gregorianToPersian(gy, gm, gd) {
  const gDate = new Date(gy, gm - 1, gd);
  const dayOfYear = Math.floor((gDate - new Date(gy, 0, 0)) / 1000 / 60 / 60 / 24);
  
  let jy = gy - 621;
  let jd = dayOfYear - 79;
  
  if (jd < 1) {
    jy--;
    jd += (isLeapPersianYear(jy) ? 366 : 365);
  }
  
  const monthDays = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
  if (isLeapPersianYear(jy)) monthDays[11] = 30;
  
  let jm = 0;
  let dayCount = 0;
  for (let i = 0; i < 12; i++) {
    dayCount += monthDays[i];
    if (jd <= dayCount) {
      jm = i;
      jd = jd - (dayCount - monthDays[i]);
      break;
    }
  }
  
  return { 
    jy: jy, 
    jm: jm + 1,
    jd: jd
  };
}

function persianToGregorian(jy, jm, jd) {
  const monthDays = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
  if (isLeapPersianYear(jy)) monthDays[11] = 30;
  
  let totalDays = jd - 1;
  for (let i = 0; i < jm - 1; i++) {
    totalDays += monthDays[i];
  }
  
  const gy = jy + 621;
  const startOfYear = new Date(gy, 2, 21);
  const gDate = new Date(startOfYear);
  gDate.setDate(startOfYear.getDate() + totalDays);
  
  return {
    gy: gDate.getFullYear(),
    gm: gDate.getMonth() + 1,
    gd: gDate.getDate()
  };
}

function isLeapPersianYear(jy) {
  const leapYears = [1, 5, 9, 13, 17, 22, 26, 30];
  return leapYears.includes(jy % 33);
}

function getPersianMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  if (isLeapPersianYear(jy)) return 30;
  return 29;
}

function getCurrentPersianDate() {
  const now = new Date();
  return gregorianToPersian(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

(function calendarModule(){
  const calTitle = document.getElementById('cal-title');
  const grid = document.getElementById('calendar-grid');
  const btnPrev = document.querySelector('.cal-prev');
  const btnNext = document.querySelector('.cal-next');
  const btnToday = document.getElementById('cal-today');
  const btnToggle = document.getElementById('cal-toggle');
  const weekdayRow = document.getElementById('weekday-row');
  const modal = document.getElementById('date-notes-modal');
  const modalTitle = document.getElementById('modal-date-title');
  const modalClose = document.querySelector('.modal-close');
  const dateSpecificNotesList = document.getElementById('date-specific-notes');
  const dateNoteTitle = document.getElementById('date-note-title');
  const dateNoteBody = document.getElementById('date-note-body');
  const addDateNoteBtn = document.getElementById('add-date-note');

  const viewNoteModal = document.getElementById('view-note-modal');
  const viewNoteTitle = document.getElementById('view-note-title');
  const viewNoteBody = document.getElementById('view-note-body');
  const viewNoteDate = document.getElementById('view-note-date');
  const viewNoteClose = document.querySelector('#view-note-modal .modal-close');

  let calendarType = localStorage.getItem('calendarType') || 'persian';
  let view = { year: new Date().getFullYear(), month: new Date().getMonth() };
  let currentlySelectedDate = null;

  if (calendarType === 'persian') {
    const persianDate = getCurrentPersianDate();
    view = { year: persianDate.jy, month: persianDate.jm - 1 };
  }

  function updateCalendarTypeUI() {
    btnToggle.textContent = calendarType === 'gregorian' ? 'تقویم شمسی' : 'تقویم میلادی';
    localStorage.setItem('calendarType', calendarType);
    
    if (weekdayRow) {
      if (calendarType === 'persian') {
        weekdayRow.innerHTML = `
          <div>ش</div><div>ی</div><div>د</div><div>س</div><div>چ</div><div>پ</div><div>ج</div>
        `;
      } else {
        weekdayRow.innerHTML = `
          <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
        `;
      }
    }
  }

  function getMonthName(year, month){
    if (calendarType === 'persian') {
      return `${persianMonths[month]} ${year}`;
    } else {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      return `${monthNames[month]} ${year}`;
    }
  }

  function getTodayDate() {
    const now = new Date();
    if (calendarType === 'persian') {
      return getCurrentPersianDate();
    }
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate()
    };
  }

  function isToday(year, month, day) {
    const today = getTodayDate();
    if (calendarType === 'persian') {
      return year === today.jy && month === today.jm - 1 && day === today.jd;
    }
    return year === today.year && month === today.month && day === today.day;
  }

  function formatDateForDisplay(dateStr) {
    try {
      const [year, month, day] = dateStr.split('-').map(Number);
      
      if (calendarType === 'persian') {
        const persianDate = gregorianToPersian(year, month, day);
        return `${persianDate.jd} ${persianMonths[persianDate.jm - 1]} ${persianDate.jy}`;
      } else {
        const monthNames = [
          'January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return `${day} ${monthNames[month - 1]} ${year}`;
      }
    } catch (e) {
      return dateStr;
    }
  }

  function formatDateForNote(ts) {
    try {
      const d = new Date(ts);
      const calendarType = localStorage.getItem('calendarType') || 'persian';
      
      if (calendarType === 'persian') {
        const persianDate = gregorianToPersian(d.getFullYear(), d.getMonth() + 1, d.getDate());
        return `${persianDate.jd} ${persianMonths[persianDate.jm - 1]} ${persianDate.jy} - ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      } else {
        const monthNames = [
          'January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()} - ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      }
    } catch (e) {
      return new Date(ts).toLocaleString();
    }
  }

  function getNotesForDate(dateStr) {
    const notes = loadNotes();
    return notes.filter(note => {
      try {
        const noteDate = new Date(note.createdAt);
        const noteDateStr = `${noteDate.getFullYear()}-${(noteDate.getMonth() + 1).toString().padStart(2, '0')}-${noteDate.getDate().toString().padStart(2, '0')}`;
        return noteDateStr === dateStr;
      } catch (e) {
        return false;
      }
    });
  }

  function updateCalendarIndicators() {
    const notes = loadNotes();
    const daysWithNotes = new Set();
    
    notes.forEach(note => {
      try {
        const noteDate = new Date(note.createdAt);
        const dateStr = `${noteDate.getFullYear()}-${(noteDate.getMonth() + 1).toString().padStart(2, '0')}-${noteDate.getDate().toString().padStart(2, '0')}`;
        daysWithNotes.add(dateStr);
      } catch (e) {}
    });

    const dayElements = grid.querySelectorAll('.day');
    dayElements.forEach(day => {
      const dateStr = day.dataset.date;
      if (daysWithNotes.has(dateStr)) {
        day.classList.add('has-notes');
      } else {
        day.classList.remove('has-notes');
      }
    });
  }

  function renderGregorianCalendar() {
    grid.innerHTML = '';
    const first = new Date(view.year, view.month, 1);
    const last = new Date(view.year, view.month + 1, 0);

    const firstWeekday = first.getDay();
    const daysInMonth = last.getDate();
    const prevLast = new Date(view.year, view.month, 0).getDate();
    const totalCells = 42;

    for(let i = 0; i < totalCells; i++){
      const cell = document.createElement('div');
      cell.className = 'day';
      
      const dayIndex = i - firstWeekday + 1;
      let cellYear = view.year;
      let cellMonth = view.month;
      let cellDayNum = 1;
      
      if(i < firstWeekday){
        let pm = view.month - 1;
        let py = view.year;
        if(pm < 0){ pm = 11; py -= 1; }
        const dayNum = prevLast - (firstWeekday - 1 - i);
        cellDayNum = dayNum;
        cellYear = py;
        cellMonth = pm;
        cell.classList.add('other-month');
      } else if(dayIndex > daysInMonth){
        let nm = view.month + 1;
        let ny = view.year;
        if(nm > 11){ nm = 0; ny += 1; }
        const dayNum = dayIndex - daysInMonth;
        cellDayNum = dayNum;
        cellYear = ny;
        cellMonth = nm;
        cell.classList.add('other-month');
      } else {
        cellDayNum = dayIndex;
        if(isToday(cellYear, cellMonth, cellDayNum)){
          cell.classList.add('today');
        }
      }

      const dateStr = `${cellYear.toString().padStart(4,'0')}-${(cellMonth + 1).toString().padStart(2,'0')}-${cellDayNum.toString().padStart(2,'0')}`;
      cell.dataset.date = dateStr;
      
      cell.innerHTML = `<div class="primary-date">${cellDayNum}</div>`;

      cell.addEventListener('click', () => {
        const prev = grid.querySelector('.day.selected');
        if(prev) prev.classList.remove('selected');
        
        cell.classList.add('selected');
        currentlySelectedDate = dateStr;
        
        openDateNotesModal(dateStr);
        
        document.dispatchEvent(new CustomEvent('dateSelected', { 
          detail: { dateStr } 
        }));
      });

      grid.appendChild(cell);
    }
  }

  function renderPersianCalendar() {
    grid.innerHTML = '';
    const jy = view.year;
    const jm = view.month + 1;

    const firstGregorian = persianToGregorian(jy, jm, 1);
    const firstDay = new Date(firstGregorian.gy, firstGregorian.gm - 1, firstGregorian.gd);
    
    let firstWeekday = firstDay.getDay() + 1;
    if (firstWeekday > 6) firstWeekday = 0;

    const daysInMonth = getPersianMonthLength(jy, jm);
    const totalCells = 42;

    let prevJy = jy;
    let prevJm = jm - 1;
    if (prevJm < 1) {
      prevJm = 12;
      prevJy = jy - 1;
    }
    const prevMonthLength = getPersianMonthLength(prevJy, prevJm);

    for(let i = 0; i < totalCells; i++){
      const cell = document.createElement('div');
      cell.className = 'day';
      
      const dayIndex = i - firstWeekday + 1;
      let cellJy = jy;
      let cellJm = jm;
      let cellJd = 1;
      
      if(i < firstWeekday){
        cellJd = prevMonthLength - (firstWeekday - 1 - i);
        cellJy = prevJy;
        cellJm = prevJm;
        cell.classList.add('other-month');
      } else if(dayIndex > daysInMonth){
        let nextJm = jm + 1;
        let nextJy = jy;
        if(nextJm > 12) {
          nextJm = 1;
          nextJy = jy + 1;
        }
        cellJd = dayIndex - daysInMonth;
        cellJy = nextJy;
        cellJm = nextJm;
        cell.classList.add('other-month');
      } else {
        cellJd = dayIndex;
        if(isToday(cellJy, cellJm - 1, cellJd)){
          cell.classList.add('today');
        }
      }

      const gregorianDate = persianToGregorian(cellJy, cellJm, cellJd);
      const dateStr = `${gregorianDate.gy.toString().padStart(4,'0')}-${gregorianDate.gm.toString().padStart(2,'0')}-${gregorianDate.gd.toString().padStart(2,'0')}`;
      
      cell.dataset.date = dateStr;
      
      cell.innerHTML = `<div class="primary-date">${cellJd}</div>`;

      cell.addEventListener('click', () => {
        const prev = grid.querySelector('.day.selected');
        if(prev) prev.classList.remove('selected');
        
        cell.classList.add('selected');
        currentlySelectedDate = dateStr;
        
        openDateNotesModal(dateStr);
        
        document.dispatchEvent(new CustomEvent('dateSelected', { 
          detail: { dateStr } 
        }));
      });

      grid.appendChild(cell);
    }
  }

  function render(){
    if(!grid || !calTitle) return;
    
    calTitle.textContent = getMonthName(view.year, view.month);
    
    if (calendarType === 'persian') {
      renderPersianCalendar();
    } else {
      renderGregorianCalendar();
    }
    
    setTimeout(updateCalendarIndicators, 0);
  }

  function openDateNotesModal(dateStr) {
    currentlySelectedDate = dateStr;
    
    if (calendarType === 'persian') {
      const clickedCell = grid.querySelector('.day.selected');
      if (clickedCell) {
        const persianDay = clickedCell.querySelector('.primary-date').textContent;
        const persianMonth = view.month;
        const persianYear = view.year;
        modalTitle.textContent = `یادداشت‌های ${persianDay} ${persianMonths[persianMonth]} ${persianYear}`;
      } else {
        modalTitle.textContent = `یادداشت‌های ${formatDateForDisplay(dateStr)}`;
      }
    } else {
      modalTitle.textContent = `یادداشت‌های ${formatDateForDisplay(dateStr)}`;
    }
    
    modal.style.display = 'flex';
    renderDateSpecificNotes(dateStr);
    dateNoteTitle.value = '';
    dateNoteBody.value = '';
  }

  function closeModal() {
    modal.style.display = 'none';
    currentlySelectedDate = null;
  }

  function openViewNoteModal(note) {
    viewNoteTitle.textContent = note.title || '(بدون عنوان)';
    viewNoteBody.textContent = note.body || '';
    viewNoteDate.textContent = `تاریخ: ${formatDateForNote(note.createdAt)}`;
    viewNoteModal.style.display = 'flex';
  }

  function closeViewNoteModal() {
    viewNoteModal.style.display = 'none';
  }

  function renderDateSpecificNotes(dateStr) {
    const notes = getNotesForDate(dateStr);
    dateSpecificNotesList.innerHTML = '';
    
    if (notes.length === 0) {
      const emptyMsg = document.createElement('li');
      emptyMsg.textContent = 'هیچ یادداشتی برای این تاریخ وجود ندارد.';
      emptyMsg.style.textAlign = 'center';
      emptyMsg.style.color = 'var(--muted)';
      emptyMsg.style.fontStyle = 'italic';
      dateSpecificNotesList.appendChild(emptyMsg);
      return;
    }

    notes.slice().reverse().forEach(note => {
      const li = document.createElement('li');
      
      const header = document.createElement('div');
      header.className = 'date-note-header';
      
      const title = document.createElement('div');
      title.className = 'date-note-title';
      title.textContent = note.title || '(بدون عنوان)';
      
      const actions = document.createElement('div');
      actions.className = 'date-note-actions';
      
      const viewBtn = document.createElement('button');
      viewBtn.innerHTML = '👁️';
      viewBtn.title = 'مشاهده کامل';
      viewBtn.onclick = (e) => {
        e.stopPropagation();
        openViewNoteModal(note);
      };
      
      const editBtn = document.createElement('button');
      editBtn.innerHTML = '✏️';
      editBtn.title = 'ویرایش';
      editBtn.onclick = (e) => {
        e.stopPropagation();
        editDateNote(note.id);
      };
      
      const deleteBtn = document.createElement('button');
      deleteBtn.innerHTML = '🗑️';
      deleteBtn.title = 'حذف';
      deleteBtn.onclick = (e) => {
        e.stopPropagation();
        deleteDateNote(note.id);
      };
      
      actions.appendChild(viewBtn);
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      header.appendChild(title);
      header.appendChild(actions);
      
      const body = document.createElement('div');
      body.className = 'date-note-body';
      body.textContent = note.body || '';
      
      const viewFullBtn = document.createElement('button');
      viewFullBtn.className = 'view-note-btn';
      viewFullBtn.textContent = 'مشاهده کامل یادداشت';
      viewFullBtn.onclick = (e) => {
        e.stopPropagation();
        openViewNoteModal(note);
      };
      
      li.appendChild(header);
      li.appendChild(body);
      li.appendChild(viewFullBtn);
      
      dateSpecificNotesList.appendChild(li);
    });
  }

  function addDateNote() {
    if (!currentlySelectedDate) return;
    
    const title = dateNoteTitle.value.trim();
    const body = dateNoteBody.value.trim();
    
    if (!title && !body) {
      alert('لطفاً عنوان یا متن یادداشت را وارد کنید.');
      return;
    }

    const notes = loadNotes();
    
    const [year, month, day] = currentlySelectedDate.split('-').map(Number);
    const noteDate = new Date(year, month - 1, day, 12, 0, 0);
    
    const newNote = { 
      id: Date.now().toString(), 
      title, 
      body, 
      createdAt: noteDate.getTime()
    };
    
    notes.push(newNote);
    saveNotes(notes);
    
    renderDateSpecificNotes(currentlySelectedDate);
    updateCalendarIndicators();
    
    dateNoteTitle.value = '';
    dateNoteBody.value = '';
    
    document.dispatchEvent(new CustomEvent('notesUpdated'));
  }

  function editDateNote(noteId) {
    const notes = loadNotes();
    const note = notes.find(n => n.id === noteId);
    if (!note) return;

    const newTitle = prompt('عنوان جدید:', note.title || '');
    if (newTitle === null) return;
    
    const newBody = prompt('متن جدید:', note.body || '');
    if (newBody === null) return;

    note.title = newTitle.trim();
    note.body = newBody.trim();
    saveNotes(notes);
    
    renderDateSpecificNotes(currentlySelectedDate);
    updateCalendarIndicators();
    document.dispatchEvent(new CustomEvent('notesUpdated'));
  }

  function deleteDateNote(noteId) {
    if (!confirm('آیا می‌خواهید این یادداشت حذف شود؟')) return;
    
    const notes = loadNotes();
    const filteredNotes = notes.filter(n => n.id !== noteId);
    saveNotes(filteredNotes);
    
    renderDateSpecificNotes(currentlySelectedDate);
    updateCalendarIndicators();
    document.dispatchEvent(new CustomEvent('notesUpdated'));
  }

  function gotoPrev(){
    if (calendarType === 'persian') {
      view.month -= 1;
      if(view.month < 0){ 
        view.month = 11; 
        view.year -= 1; 
      }
    } else {
      view.month -= 1;
      if(view.month < 0){ 
        view.month = 11; 
        view.year -= 1; 
      }
    }
    render();
  }
  
  function gotoNext(){
    if (calendarType === 'persian') {
      view.month += 1;
      if(view.month > 11){ 
        view.month = 0; 
        view.year += 1; 
      }
    } else {
      view.month += 1;
      if(view.month > 11){ 
        view.month = 0; 
        view.year += 1; 
      }
    }
    render();
  }
  
  function gotoToday(){
    const today = getTodayDate();
    if (calendarType === 'persian') {
      view.year = today.jy;
      view.month = today.jm - 1;
    } else {
      view.year = today.year;
      view.month = today.month;
    }
    render();
  }

  function toggleCalendarType() {
    if (calendarType === 'gregorian') {
      calendarType = 'persian';
      const persianDate = getCurrentPersianDate();
      view.year = persianDate.jy;
      view.month = persianDate.jm - 1;
    } else {
      calendarType = 'gregorian';
      const now = new Date();
      view.year = now.getFullYear();
      view.month = now.getMonth();
    }
    
    updateCalendarTypeUI();
    render();
  }

  if(btnPrev) btnPrev.addEventListener('click', gotoPrev);
  if(btnNext) btnNext.addEventListener('click', gotoNext);
  if(btnToday) btnToday.addEventListener('click', gotoToday);
  if(btnToggle) btnToggle.addEventListener('click', toggleCalendarType);
  
  if(modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  
  if(viewNoteClose) {
    viewNoteClose.addEventListener('click', closeViewNoteModal);
  }
  
  if(addDateNoteBtn) {
    addDateNoteBtn.addEventListener('click', addDateNote);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  viewNoteModal.addEventListener('click', (e) => {
    if (e.target === viewNoteModal) {
      closeViewNoteModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal.style.display === 'flex') {
        closeModal();
      }
      if (viewNoteModal.style.display === 'flex') {
        closeViewNoteModal();
      }
    }
  });

  document.addEventListener('notesUpdated', () => {
    if (currentlySelectedDate) {
      renderDateSpecificNotes(currentlySelectedDate);
    }
    updateCalendarIndicators();
  });

  updateCalendarTypeUI();
  render();
})();

(function notesModule(){
  const formTitle = document.getElementById('note-title');
  const formBody = document.getElementById('note-body');
  const addBtn = document.getElementById('add-note');
  const notesListEl = document.getElementById('notes-list');
  const filterBtn = document.getElementById('filter-by-date');
  const selectedDateDisplay = document.getElementById('selected-date-display');

  let activeFilterDate = null;
  let lastSelectedDate = null;

  function formatDate(ts){
  try{
    const d = new Date(ts);
    
    const calendarType = localStorage.getItem('calendarType') || 'persian';
    
    if (calendarType === 'persian') {
      const persianDate = gregorianToPersian(d.getFullYear(), d.getMonth() + 1, d.getDate());
      return `${persianDate.jd} ${persianMonths[persianDate.jm - 1]} ${persianDate.jy} - ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    } else {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()} - ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    }
  }catch(e){
    return new Date(ts).toLocaleString();
  }
}

  function renderNotes(){
    let notes = loadNotes();
    
    if (activeFilterDate) {
      notes = notes.filter(n => {
        try{
          const d = new Date(n.createdAt);
          const y = d.getFullYear();
          const m = d.getMonth() + 1;
          const day = d.getDate();
          const s = `${y.toString().padStart(4,'0')}-${m.toString().padStart(2,'0')}-${day.toString().padStart(2,'0')}`;
          return s === activeFilterDate;
        }catch(e){ return false; }
      });
    }
    
    if(!notesListEl) return;
    notesListEl.innerHTML = '';
    
    notes.slice().reverse().forEach(note => {
      const li = document.createElement('li');
      li.dataset.id = note.id;

      const head = document.createElement('div');
      head.className = 'note-head';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'note-title';
      titleSpan.textContent = note.title || '(بدون عنوان)';

      const dateSpan = document.createElement('span');
      dateSpan.className = 'note-date';
      dateSpan.textContent = formatDate(note.createdAt);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'note-delete';
      delBtn.title = 'حذف';
      delBtn.textContent = '🗑️';
      Object.assign(delBtn.style, { border: 'none', background: 'transparent', cursor: 'pointer' });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'note-edit';
      editBtn.title = 'ویرایش';
      editBtn.textContent = '✏️';
      Object.assign(editBtn.style, { border: 'none', background: 'transparent', cursor: 'pointer', marginLeft: '6px' });

      head.appendChild(titleSpan);
      head.appendChild(dateSpan);
      head.appendChild(editBtn);
      head.appendChild(delBtn);

      const bodyDiv = document.createElement('div');
      bodyDiv.className = 'note-body';
      bodyDiv.textContent = note.body || '';
      bodyDiv.style.display = 'none';

      li.addEventListener('click', (e) => {
        if(e.target === delBtn || e.target === editBtn) return;
        bodyDiv.style.display = bodyDiv.style.display === 'none' ? 'block' : 'none';
      });

      delBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const ok = confirm('آیا می‌خواهید این یادداشت حذف شود؟');
        if(!ok) return;
        const all = loadNotes();
        const filtered = all.filter(n => n.id !== note.id);
        saveNotes(filtered);
        renderNotes();
        document.dispatchEvent(new CustomEvent('notesUpdated'));
      });

      editBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        
        const existingEditForm = li.querySelector('.note-edit-form');
        if (existingEditForm) {
          existingEditForm.remove();
          bodyDiv.style.display = 'block';
          return;
        }

        const editForm = document.createElement('div');
        editForm.className = 'note-edit-form';
        editForm.style.display = 'flex';
        editForm.style.flexDirection = 'column';
        editForm.style.gap = '6px';
        editForm.style.marginTop = '6px';

        const editTitle = document.createElement('input');
        editTitle.type = 'text';
        editTitle.value = note.title || '';
        editTitle.style.width = '100%';
        editTitle.style.boxSizing = 'border-box';

        const editBody = document.createElement('textarea');
        editBody.value = note.body || '';
        editBody.style.width = '100%';
        editBody.style.minHeight = '80px';

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '8px';
        actions.style.justifyContent = 'flex-end';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.textContent = 'ذخیره';
        saveBtn.style.padding = '6px 10px';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.textContent = 'لغو';
        cancelBtn.style.padding = '6px 10px';

        actions.appendChild(cancelBtn);
        actions.appendChild(saveBtn);
        editForm.appendChild(editTitle);
        editForm.appendChild(editBody);
        editForm.appendChild(actions);

        li.appendChild(editForm);
        bodyDiv.style.display = 'none';

        cancelBtn.addEventListener('click', (ce) => {
          ce.stopPropagation();
          editForm.remove();
          bodyDiv.style.display = 'block';
        });

        saveBtn.addEventListener('click', (se) => {
          se.stopPropagation();
          const newTitle = editTitle.value.trim();
          const newBody = editBody.value.trim();
          const all = loadNotes();
          const idx = all.findIndex(n => n.id === note.id);
          if(idx === -1) return;
          all[idx].title = newTitle;
          all[idx].body = newBody;
          saveNotes(all);
          renderNotes();
          document.dispatchEvent(new CustomEvent('notesUpdated'));
        });
      });

      li.appendChild(head);
      li.appendChild(bodyDiv);
      notesListEl.appendChild(li);
    });
  }

  function addNote(){
    const title = (formTitle && formTitle.value || '').trim();
    const body = (formBody && formBody.value || '').trim();
    if(!title && !body){
      alert('لطفاً عنوان یا متن یادداشت را وارد کنید.');
      return;
    }
    const notes = loadNotes();
    const newNote = { 
      id: Date.now().toString(), 
      title, 
      body, 
      createdAt: Date.now() 
    };
    notes.push(newNote);
    saveNotes(notes);
    
    if(formTitle) formTitle.value = '';
    if(formBody) formBody.value = '';
    
    renderNotes();
    document.dispatchEvent(new CustomEvent('notesUpdated'));
  }

  if(addBtn){
    addBtn.addEventListener('click', addNote);
  }

  document.addEventListener('dateSelected', (ev) => {
    const newDate = ev && ev.detail && ev.detail.dateStr ? ev.detail.dateStr : null;
    lastSelectedDate = newDate;

    if(selectedDateDisplay){
      if(activeFilterDate){
        if(newDate){
          const calendarType = localStorage.getItem('calendarType') || 'persian';
          let displayDate = newDate;
          if (calendarType === 'persian') {
            const [year, month, day] = newDate.split('-').map(Number);
            const persianDate = gregorianToPersian(year, month, day);
            displayDate = `${persianDate.jd} ${persianMonths[persianDate.jm - 1]} ${persianDate.jy}`;
          }
          selectedDateDisplay.textContent = `یادداشت های تاریخ ${displayDate}`;
        } else {
          selectedDateDisplay.textContent = '';
        }
      }
    }
  });

  document.addEventListener('notesUpdated', renderNotes);

  if(filterBtn){
    filterBtn.addEventListener('click', () => {
      if(activeFilterDate){
        activeFilterDate = null;
        filterBtn.textContent = 'مشاهده یادداشت‌های تاریخ انتخابی';
        if(selectedDateDisplay) selectedDateDisplay.textContent = '';
        renderNotes();
        return;
      }
      if(!lastSelectedDate){
        alert('لطفا ابتدا یک روز را در تقویم انتخاب کنید.');
        return;
      }
      activeFilterDate = lastSelectedDate;
      filterBtn.textContent = 'نمایش همه یادداشت‌ها';
      
      const calendarType = localStorage.getItem('calendarType') || 'persian';
      let displayDate = activeFilterDate;
      if (calendarType === 'persian') {
        const [year, month, day] = activeFilterDate.split('-').map(Number);
        const persianDate = gregorianToPersian(year, month, day);
        displayDate = `${persianDate.jd} ${persianMonths[persianDate.jm - 1]} ${persianDate.jy}`;
      }
      
      if(selectedDateDisplay) selectedDateDisplay.textContent = `یادداشت های تاریخ ${displayDate}`;
      renderNotes();
    });
  }

  renderNotes();
})();