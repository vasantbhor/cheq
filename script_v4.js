document.addEventListener('DOMContentLoaded', () => {
    console.log('--- PROJECT 10 V4.0 SCRIPT LOADED ---');

    const dateInput = document.getElementById('dateInput');
    const payeeInput = document.getElementById('payeeInput');
    const amountInput = document.getElementById('amountInput');

    const dateOutput = document.getElementById('dateOutput');
    const payeeOutput = document.getElementById('payeeOutput');
    const amountWordsOutput = document.getElementById('amountWordsOutput');
    const amountNumberOutput = document.getElementById('amountNumberOutput');
    const amountWordsPreview = document.getElementById('amountWordsPreview');
    const chequeNoInput = document.getElementById('chequeNoInput');
    const chequeNoOutput = document.getElementById('chequeNoOutput');
    const marathiModeToggle = document.getElementById('marathiModeToggle');

    const today = new Date();
    const formattedToday = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    if (dateInput) dateInput.value = formattedToday;

    // --- Persistence Functions ---
    function saveCurrentForm() {
        const formData = {
            payee: payeeInput.value,
            amount: amountInput.value,
            date: dateInput.value,
            chequeNo: chequeNoInput.value,
            bank: bankSelect ? bankSelect.value : 'Default Template'
        };
        localStorage.setItem('chequeCurrentForm_proj10', JSON.stringify(formData));
    }

    function loadCurrentForm() {
        const saved = localStorage.getItem('chequeCurrentForm_proj10');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.payee !== undefined) payeeInput.value = data.payee;
            if (data.amount !== undefined) amountInput.value = data.amount;
            if (data.date !== undefined) dateInput.value = data.date;
            if (data.chequeNo !== undefined && chequeNoInput) chequeNoInput.value = data.chequeNo;

            // Trigger input events to update previews
            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
            if (chequeNoInput) chequeNoInput.dispatchEvent(new Event('input'));
        }
    }

    // Calendar Picker Logic
    const calendarBtn = document.getElementById('calendarBtn');
    const hiddenDatePicker = document.getElementById('hiddenDatePicker');

    if (calendarBtn && hiddenDatePicker) {
        calendarBtn.addEventListener('click', () => {
            if (hiddenDatePicker.showPicker) {
                hiddenDatePicker.showPicker();
            } else {
                hiddenDatePicker.focus();
                hiddenDatePicker.click();
            }
        });

        hiddenDatePicker.addEventListener('change', (e) => {
            if (e.target.value) {
                const parts = e.target.value.split('-');
                if (parts.length === 3) {
                    const newDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                    dateInput.value = newDate;
                    dateInput.dispatchEvent(new Event('input'));
                }
            }
        });
    }

    // --- Advanced Layout Controls & Bank Profiles ---
    const dateSpacingInput = document.getElementById('dateSpacingInput');
    const designModeToggle = document.getElementById('designModeToggle');
    const bankSelect = document.getElementById('bankSelect');
    const chequeWidthInput = document.getElementById('chequeWidthInput');
    const chequeHeightInput = document.getElementById('chequeHeightInput');
    const chequeContainer = document.querySelector('.cheque-container');

    let currentSpacing = '8.5px';
    let selectedField = null;
    let currentBank = bankSelect ? bankSelect.value : 'Default Template';

    if (bankSelect) {
        bankSelect.addEventListener('change', (e) => {
            currentBank = e.target.value;
            localStorage.setItem('chequeLastBank_proj10', currentBank);
            loadPositions();
            if (dateSpacingInput) dateSpacingInput.value = parseFloat(currentSpacing);
            renderDate();
            saveCurrentForm();
        });
    }

    if (chequeWidthInput && chequeHeightInput) {
        [chequeWidthInput, chequeHeightInput].forEach(inp => {
            inp.addEventListener('input', () => {
                chequeContainer.style.width = `${chequeWidthInput.value}in`;
                chequeContainer.style.height = `${chequeHeightInput.value}in`;
                savePositions();
            });
        });
    }

    function updateDesignMode() {
        const coordBox = document.getElementById('coordinateBox');
        if (designModeToggle.checked) {
            document.body.classList.add('design-mode');
            if (coordBox) {
                coordBox.style.display = 'block';
                updateCoordinateDisplay();
            }
        } else {
            document.body.classList.remove('design-mode');
            if (coordBox) coordBox.style.display = 'none';
            if (selectedField) selectedField.classList.remove('selected');
            selectedField = null;
        }
        localStorage.setItem('chequeDesignMode_proj10', designModeToggle.checked);
    }
    if (designModeToggle) designModeToggle.addEventListener('change', updateDesignMode);

    function renderDate() {
        let val = dateInput.value.replace(/[-/]/g, '');
        if (marathiModeToggle && marathiModeToggle.checked) {
            val = convertToMarathiNumerals(val);
        }
        dateOutput.innerHTML = val.split('').map(char => `<span style="margin-right: ${currentSpacing}; display: inline-block;">${char}</span>`).join('');
    }

    if (dateSpacingInput) {
        dateSpacingInput.addEventListener('input', (e) => {
            currentSpacing = `${e.target.value}px`;
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) {
                dateSpacingValue.textContent = e.target.value;
            }
            renderDate();
            savePositions();
        });
    }

    if (marathiModeToggle) {
        marathiModeToggle.addEventListener('change', () => {
            if (marathiModeToggle.checked) {
                document.body.classList.add('marathi-mode');
            } else {
                document.body.classList.remove('marathi-mode');
            }
            localStorage.setItem('chequeMarathiMode_proj10', marathiModeToggle.checked);
            renderDate();
            amountInput.dispatchEvent(new Event('input'));
            saveCurrentForm();
        });
    }

    dateInput.addEventListener('input', renderDate);

    if (chequeNoInput && chequeNoOutput) {
        chequeNoInput.addEventListener('input', () => {
            chequeNoOutput.textContent = chequeNoInput.value;
        });
    }

    // Tab Logic
    const tabBtns = document.querySelectorAll('.tabs-header .tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            const targetEl = document.getElementById(target);
            if (targetEl) targetEl.classList.add('active');
        });
    });

    const rightTabBtns = document.querySelectorAll('.right-tab-btn');
    const rightTabPanes = document.querySelectorAll('.right-tab-pane');
    rightTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            rightTabBtns.forEach(b => b.classList.remove('active'));
            rightTabPanes.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Draggable & Selection Logic
    const fields = document.querySelectorAll('.cheque-field');
    fields.forEach(field => {
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        field.addEventListener('mousedown', (e) => {
            if (!designModeToggle.checked) return;
            if (selectedField && selectedField !== field) {
                selectedField.classList.remove('selected');
            }
            selectedField = field;
            field.classList.add('selected');
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            const style = window.getComputedStyle(field);
            initialLeft = Math.round(parseFloat(style.left)) || 0;
            initialTop = Math.round(parseFloat(style.top)) || 0;
            updateCoordinateDisplay();
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            field.style.left = `${initialLeft + dx}px`;
            field.style.right = '';
            field.style.top = `${initialTop + dy}px`;
            updateCoordinateDisplay();
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                savePositions();
            }
        });
    });

    // Arrow Key Movement
    document.addEventListener('keydown', (e) => {
        if (!designModeToggle.checked || !selectedField) return;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }
        const style = window.getComputedStyle(selectedField);
        let left = Math.round(parseFloat(style.left)) || 0;
        let top = Math.round(parseFloat(style.top)) || 0;
        const shift = e.shiftKey ? 10 : 1;
        switch (e.key) {
            case 'ArrowLeft': left -= shift; break;
            case 'ArrowRight': left += shift; break;
            case 'ArrowUp': top -= shift; break;
            case 'ArrowDown': top += shift; break;
            default: return;
        }
        selectedField.style.left = `${left}px`;
        selectedField.style.right = '';
        selectedField.style.top = `${top}px`;
        updateCoordinateDisplay();
        savePositions();
    });

    function updateCoordinateDisplay() {
        const ids = ['dateOutput', 'payeeOutput', 'amountWordsOutput', 'amountNumberOutput'];
        ids.forEach(id => {
            const el = document.getElementById(id);
            const row = document.getElementById(`row-${id}`);
            if (!el || !row) return;
            const style = window.getComputedStyle(el);
            const top = el.style.top ? el.style.top : (style.top !== 'auto' ? Math.round(parseFloat(style.top)) + 'px' : '0px');
            const left = el.style.left ? el.style.left : (style.left !== 'auto' ? Math.round(parseFloat(style.left)) + 'px' : '0px');
            row.querySelector('.val-top').textContent = top;
            row.querySelector('.val-left').textContent = left;
            if (selectedField && selectedField.id === id) {
                row.classList.add('active-row');
            } else {
                row.classList.remove('active-row');
            }
        });
    }

    function savePositions() {
        const data = {
            positions: {},
            dateSpacing: currentSpacing,
            chequeSize: { width: chequeWidthInput.value, height: chequeHeightInput.value }
        };
        document.querySelectorAll('.cheque-field').forEach(field => {
            const style = window.getComputedStyle(field);
            const leftVal = field.style.left || (style.left !== 'auto' ? Math.round(parseFloat(style.left)) + 'px' : '');
            const topVal = field.style.top || (style.top !== 'auto' ? Math.round(parseFloat(style.top)) + 'px' : '');
            data.positions[field.id] = { left: leftVal, top: topVal };
        });
        localStorage.setItem(`chequeData_proj10_${currentBank}`, JSON.stringify(data));
    }

    function loadPositions() {
        let savedJSON = localStorage.getItem(`chequeData_proj10_${currentBank}`);
        if (!savedJSON && currentBank !== 'Default Template') {
            savedJSON = localStorage.getItem(`chequeData_proj10_Default Template`);
        }
        if (savedJSON) {
            const saved = JSON.parse(savedJSON);
            const positions = saved.positions || saved;
            document.querySelectorAll('.cheque-field').forEach(f => {
                f.style.left = ''; f.style.top = ''; f.style.right = '';
            });
            for (const id in positions) {
                const field = document.getElementById(id);
                if (field) {
                    field.style.left = positions[id].left;
                    field.style.right = '';
                    field.style.top = positions[id].top;
                }
            }
            currentSpacing = saved.dateSpacing || '8.5px';
            if (saved.chequeSize) {
                chequeWidthInput.value = saved.chequeSize.width;
                chequeHeightInput.value = saved.chequeSize.height;
                chequeContainer.style.width = `${saved.chequeSize.width}in`;
                chequeContainer.style.height = `${saved.chequeSize.height}in`;
            }
            if (dateSpacingInput) dateSpacingInput.value = parseFloat(currentSpacing);
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) dateSpacingValue.textContent = parseFloat(currentSpacing);
        } else {
            currentSpacing = '8.5px';
            chequeWidthInput.value = '8.3';
            chequeHeightInput.value = '3.75';
            chequeContainer.style.width = '8.3in';
            chequeContainer.style.height = '3.75in';
            document.querySelectorAll('.cheque-field').forEach(f => {
                f.style.left = ''; f.style.top = ''; f.style.right = '';
            });
            if (dateSpacingInput) dateSpacingInput.value = 8.5;
            const dateSpacingValue = document.getElementById('dateSpacingValue');
            if (dateSpacingValue) dateSpacingValue.textContent = '8.5';
        }
        renderDate();
    }

    // --- Records Logic ---
    let editingId = null;
    window.saveEntry = function () {
        const payee = payeeInput.value;
        const amount = amountInput.value;
        const date = dateInput.value;
        const chequeNo = chequeNoInput.value;
        const bank = bankSelect ? bankSelect.value : 'N/A';
        if (!payee || !amount || !date) { alert("Please fill in Payee Name, Amount, and Date before saving."); return; }
        const records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
        if (editingId) {
            const index = records.findIndex(r => r.id === editingId);
            if (index !== -1) {
                records[index] = { ...records[index], payee, amount, date, bank, chequeNo };
                alert("Entry updated successfully!");
            }
            editingId = null;
            document.querySelector('.save-btn').textContent = "Save Entry";
        } else {
            const newRecord = { id: Date.now(), payee, amount, date, bank, chequeNo };
            records.unshift(newRecord);
            alert("Entry saved successfully!");
        }
        localStorage.setItem('chequeRecords_proj10', JSON.stringify(records));
        renderRecords();
        saveCurrentForm();
    };

    window.editRecord = function (id) {
        const records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
        const record = records.find(r => r.id === id);
        if (record) {
            editingId = id;
            payeeInput.value = record.payee;
            amountInput.value = record.amount;
            dateInput.value = record.date;
            if (chequeNoInput) chequeNoInput.value = record.chequeNo || '';
            if (bankSelect) { bankSelect.value = record.bank; bankSelect.dispatchEvent(new Event('change')); }
            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
            document.querySelector('.save-btn').textContent = "Update Entry";
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    window.resetForm = function () {
        if (confirm("Are you sure you want to clear the form?")) {
            payeeInput.value = ''; amountInput.value = ''; if (chequeNoInput) chequeNoInput.value = '';
            const today = new Date();
            const formattedToday = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
            dateInput.value = formattedToday;
            payeeOutput.textContent = ''; amountWordsOutput.textContent = ''; amountNumberOutput.textContent = '';
            if (chequeNoOutput) chequeNoOutput.textContent = '';
            amountWordsPreview.textContent = 'Zero Only';
            renderDate();
            editingId = null;
            document.querySelector('.save-btn').textContent = "Save Entry";
            payeeInput.dispatchEvent(new Event('input'));
            amountInput.dispatchEvent(new Event('input'));
            dateInput.dispatchEvent(new Event('input'));
        }
    };

    window.deleteRecord = function (id) {
        if (confirm("Delete this record?")) {
            let records = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
            records = records.filter(r => r.id !== id);
            localStorage.setItem('chequeRecords_proj10', JSON.stringify(records));
            renderRecords();
        }
    };

    function renderRecords() {
        const tableBody = document.getElementById('historyBody');
        if (!tableBody) return;
        let allRecords = JSON.parse(localStorage.getItem('chequeRecords_proj10') || '[]');
        tableBody.innerHTML = allRecords.map(record => `
            <tr>
                <td>${record.date}</td>
                <td>${record.bank}</td>
                <td>${record.chequeNo || '-'}</td>
                <td>${record.payee}</td>
                <td>₹${parseFloat(record.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td>
                    <button onclick="editRecord(${record.id})" class="edit-btn">Edit</button>
                    <button onclick="deleteRecord(${record.id})" class="delete-btn">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    // Payee & Amount listeners
    payeeInput.addEventListener('input', (e) => {
        const cursorP = e.target.selectionStart;
        let val = e.target.value;
        val = val.split(' ').map(word => word.length > 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word).join(' ');
        e.target.value = val;
        e.target.setSelectionRange(cursorP, cursorP);
        payeeOutput.textContent = val;
    });

    amountInput.addEventListener('input', (e) => {
        const amount = parseFloat(e.target.value);
        if (!isNaN(amount)) {
            const isMarathi = marathiModeToggle && marathiModeToggle.checked;
            const rupees = Math.floor(amount);
            const paise = Math.round((amount - rupees) * 100);

            let words = "";
            let displayAmount = amount.toLocaleString('en-IN', {
                minimumFractionDigits: paise > 0 ? 2 : 0,
                maximumFractionDigits: 2
            });
            let suffix = " Only";

            if (isMarathi) {
                let mWords = "";
                if (rupees > 0) {
                    mWords = convertNumberToMarathiWords(rupees) + " रुपये";
                } else if (paise === 0) {
                    mWords = "शून्य रुपये";
                }
                if (paise > 0) {
                    if (rupees > 0) mWords += " आणि ";
                    mWords += convertNumberToMarathiWords(paise) + " पैसे";
                }
                words = mWords;
                suffix = " फक्त.**";
                displayAmount = convertToMarathiNumerals(displayAmount);
            } else {
                words = convertNumberToWords(amount);
            }

            amountNumberOutput.textContent = `${displayAmount}/-`;
            amountWordsOutput.textContent = `${words}${suffix}`;
            amountWordsPreview.textContent = `${words}${suffix}`;
        } else {
            amountNumberOutput.textContent = '';
            amountWordsOutput.textContent = '';
            amountWordsPreview.textContent = '';
        }
    });

    // Final Init
    loadPositions();
    loadCurrentForm();
    if (marathiModeToggle && localStorage.getItem('chequeMarathiMode_proj10') === 'true') {
        marathiModeToggle.checked = true;
        document.body.classList.add('marathi-mode');
        renderDate();
        amountInput.dispatchEvent(new Event('input'));
    }
    renderRecords();
});

function convertNumberToWords(num) {
    if (num === 0) return 'Zero';
    const u = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const t1 = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const t2 = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function groupToWords(n) {
        let s = '';
        if (n >= 100) { s += u[Math.floor(n / 100)] + ' Hundred '; n = Math.floor(n % 100); }
        if (n >= 20) { s += t2[Math.floor(n / 10)] + ' '; n = Math.floor(n % 10); } else if (n >= 10) { s += t1[n - 10] + ' '; n = 0; }
        if (n > 0) { s += u[Math.floor(n)] + ' '; }
        return s.trim();
    }
    let w = '';
    let temp = Math.floor(num);
    const cr = Math.floor(temp / 10000000); temp %= 10000000;
    if (cr > 0) w += groupToWords(cr) + ' Crore ';
    const la = Math.floor(temp / 100000); temp %= 100000;
    if (la > 0) w += groupToWords(la) + ' Lakh ';
    const th = Math.floor(temp / 1000); temp %= 1000;
    if (th > 0) w += groupToWords(th) + ' Thousand ';
    if (temp > 0) w += groupToWords(temp);
    return w.trim();
}

function convertToMarathiNumerals(numStr) {
    if (!numStr) return '';
    const mn = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    return numStr.toString().split('').map(char => "0123456789".indexOf(char) > -1 ? mn["0123456789".indexOf(char)] : char).join('');
}

function convertNumberToMarathiWords(num) {
    if (num === 0) return 'शून्य';
    const mu = ['', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा', 'सात', 'आठ', 'नऊ'];
    const mt1 = ['दहा', 'अकरा', 'बारा', 'तेरा', 'चौदा', 'पंधरा', 'सोळा', 'सतरा', 'अठरा', 'एकोणीस'];
    const mt2 = ['', '', 'वीस', 'तीस', 'चाळीस', 'पन्नास', 'साठ', 'सत्तर', 'ऐंशी', 'नव्वद'];
    const ms = { 21: 'एकवीस', 22: 'बावीस', 23: 'तेवीस', 24: 'चोवीस', 25: 'पंचवीस', 26: 'सव्वीस', 27: 'सत्तावीस', 28: 'अठ्ठावीस', 29: 'एकोणतीस', 31: 'एकतीस', 32: 'बत्तीस', 33: 'तेहेतीस', 34: 'चौतीस', 35: 'पस्तीस', 36: 'छत्तीस', 37: 'सदुतीस', 38: 'अडतीस', 39: 'एकोणचाळीस', 41: 'एक्केचाळीस', 42: 'बेचाळीस', 43: 'त्रेचाळीस', 44: 'चव्वेचाळीस', 45: 'पंचेचाळीस', 46: 'सेहेचाळीस', 47: 'सत्तेचाळीस', 48: 'अठ्ठेचाळीस', 49: 'एकोणपन्नास', 51: 'एक्कावन्न', 52: 'बावन्न', 53: 'त्रेपन्न', 54: 'चौपन्न', 55: 'पंचावन्न', 56: 'छप्पन', 57: 'सत्तावन्न', 58: 'अठ्ठावन्न', 59: 'एकोणसाठ', 61: 'एकसष्ठ', 62: 'पासष्ठ', 63: 'त्रेसष्ठ', 64: 'चौसष्ठ', 65: 'पासष्ठ', 66: 'सहासष्ठ', 67: 'सदुसष्ठ', 68: 'अडुसष्ठ', 69: 'एकूणसत्तर', 71: 'एक्काहत्तर', 72: 'बाहत्तर', 73: 'त्र्याहत्तर', 74: 'चौऱ्याहत्तर', 75: 'पंच्याहत्तर', 76: 'शहात्तर', 77: 'सत्याहत्तर', 78: 'अठ्ठ्याहत्तर', 79: 'एकोणाऐंशी', 80: 'ऐंशी', 81: 'एक्क्याऐंशी', 82: 'ब्यांशी', 83: 'त्र्याऐंशी', 84: 'चौऱ्याऐंशी', 85: 'पंच्याऐंशी', 86: 'शहाऐंशी', 87: 'सत्याऐंशी', 88: 'अठ्ठ्याऐंशी', 89: 'एकोणनव्वद', 90: 'नव्वद', 91: 'एक्क्याण्णव', 92: 'ब्याण्णव', 93: 'त्र्याण्णव', 94: 'चौऱ्याण्णव', 95: 'पंच्याण्णव', 96: 'शहाण्णव', 97: 'सत्याण्णव', 98: 'अठ्ठाण्णव', 99: 'नव्व्याण्णव' };
    function mG(n) {
        let s = ''; if (n >= 100) { s += mu[Math.floor(n / 100)] + ' शे '; n %= 100; }
        if (n > 0) { if (ms[Math.floor(n)]) s += ms[Math.floor(n)] + ' '; else if (n >= 20) { s += mt2[Math.floor(n / 10)] + ' '; n %= 10; if (n > 0) s += mu[Math.floor(n)] + ' '; } else if (n >= 10) s += mt1[Math.floor(n - 10)] + ' '; else s += mu[Math.floor(n)] + ' '; }
        return s.trim();
    }
    let w = ''; let t = Math.floor(num);
    const cr = Math.floor(t / 10000000); t %= 10000000; if (cr > 0) w += mG(cr) + ' कोटी ';
    const la = Math.floor(t / 100000); t %= 100000; if (la > 0) w += mG(la) + ' लाख ';
    const th = Math.floor(t / 1000); t %= 1000; if (th > 0) w += mG(th) + ' हजार ';
    if (t > 0) w += mG(t); return w.trim();
}
