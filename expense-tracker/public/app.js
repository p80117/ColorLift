'use strict';

const cfg = window.APP_CONFIG;

// ── 狀態 ──
const state = {
    type: '支出',
    amount: '0',
    category: null,
};

// ── DOM ──
const $ = (id) => document.getElementById(id);
const els = {
    amount: $('amount'),
    categories: $('categories'),
    payment: $('payment'),
    date: $('date'),
    note: $('note'),
    submit: $('submit'),
    toast: $('toast'),
    typeToggle: $('typeToggle'),
    keypad: $('keypad'),
    recentList: $('recentList'),
    sumExpense: $('sumExpense'),
    sumIncome: $('sumIncome'),
    sumBalance: $('sumBalance'),
};

// ── PIN（存在 localStorage）──
function getPin() {
    return localStorage.getItem('app_pin') || '';
}
function setPin(v) {
    if (v) localStorage.setItem('app_pin', v);
    else localStorage.removeItem('app_pin');
}

// ── 初始化 ──
function init() {
    els.date.value = todayLocal();
    renderPayments();
    renderCategories();
    bindTypeToggle();
    bindKeypad();
    els.submit.addEventListener('click', submit);
    loadSummary();
    registerSW();
}

function renderPayments() {
    els.payment.innerHTML = cfg.payments
        .map((p) => `<option value="${p}">${p}</option>`)
        .join('');
}

function renderCategories() {
    const list = state.type === '收入' ? cfg.incomeCategories : cfg.expenseCategories;
    els.categories.innerHTML = '';
    state.category = null;
    list.forEach((c, i) => {
        const btn = document.createElement('button');
        btn.className = 'chip' + (i === 0 ? ' active' : '');
        btn.textContent = `${c.emoji} ${c.name}`;
        btn.dataset.name = c.name;
        btn.addEventListener('click', () => {
            [...els.categories.children].forEach((el) => el.classList.remove('active'));
            btn.classList.add('active');
            state.category = c.name;
        });
        els.categories.appendChild(btn);
    });
    state.category = list[0]?.name || null;
}

function bindTypeToggle() {
    els.typeToggle.addEventListener('click', (e) => {
        const btn = e.target.closest('.type-btn');
        if (!btn) return;
        [...els.typeToggle.children].forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        state.type = btn.dataset.type;
        renderCategories();
    });
}

function bindKeypad() {
    els.keypad.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const key = btn.dataset.key;
        if (key === 'del') {
            state.amount = state.amount.length > 1 ? state.amount.slice(0, -1) : '0';
        } else if (key === '.') {
            if (!state.amount.includes('.')) state.amount += '.';
        } else {
            // 數字
            if (state.amount === '0') state.amount = key;
            else if (state.amount.includes('.') && state.amount.split('.')[1].length >= 2) {
                /* 小數點後最多兩位 */
            } else if (state.amount.replace('.', '').length < 9) {
                state.amount += key;
            }
        }
        els.amount.textContent = state.amount;
    });
}

// ── 送出 ──
async function submit() {
    const amount = parseFloat(state.amount);
    if (!amount || amount <= 0) {
        toast('請輸入金額', 'error');
        return;
    }

    els.submit.disabled = true;
    els.submit.textContent = '儲存中…';

    const payload = {
        amount,
        type: state.type,
        category: state.category,
        date: els.date.value || todayLocal(),
        payment: els.payment.value,
        note: els.note.value.trim(),
    };

    try {
        const res = await api('/api/add-expense', { method: 'POST', body: JSON.stringify(payload) });
        if (res.status === 401) {
            const pin = prompt('請輸入通行碼 (PIN)：');
            if (pin) {
                setPin(pin);
                els.submit.disabled = false;
                els.submit.textContent = '儲存到 Notion';
                return submit();
            }
            throw new Error('需要通行碼');
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '儲存失敗');

        toast('✓ 已記錄', 'success');
        resetForm();
        loadSummary();
    } catch (err) {
        toast(err.message || '發生錯誤', 'error');
    } finally {
        els.submit.disabled = false;
        els.submit.textContent = '儲存到 Notion';
    }
}

function resetForm() {
    state.amount = '0';
    els.amount.textContent = '0';
    els.note.value = '';
}

// ── 統計 + 最近記錄 ──
async function loadSummary() {
    try {
        const res = await api('/api/summary');
        if (!res.ok) return;
        const data = await res.json();
        els.sumExpense.textContent = fmt(data.expense);
        els.sumIncome.textContent = fmt(data.income);
        els.sumBalance.textContent = fmt(data.balance);
        renderRecent(data.recent || []);
    } catch (_) {
        /* 離線時忽略 */
    }
}

function renderRecent(items) {
    if (!items.length) {
        els.recentList.innerHTML = '<li class="recent-empty">尚無資料</li>';
        return;
    }
    els.recentList.innerHTML = items
        .map((it) => {
            const sign = it.type === '收入' ? '+' : '-';
            const cls = it.type === '收入' ? 'income' : 'expense';
            const meta = [it.category, it.date?.slice(5)].filter(Boolean).join(' · ');
            return `<li class="recent-item">
        <div class="recent-left">
          <span class="recent-name">${escapeHtml(it.title || it.category || '記錄')}</span>
          <span class="recent-meta">${escapeHtml(meta)}</span>
        </div>
        <span class="recent-amt ${cls}">${sign}${fmt(it.amount)}</span>
      </li>`;
        })
        .join('');
}

// ── 工具 ──
function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const pin = getPin();
    if (pin) headers['X-App-Pin'] = pin;
    return fetch(path, { ...opts, headers });
}

function fmt(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
}

function todayLocal() {
    const d = new Date();
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d - tz).toISOString().slice(0, 10);
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

let toastTimer;
function toast(msg, type = '') {
    els.toast.textContent = msg;
    els.toast.className = 'toast show ' + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        els.toast.className = 'toast ' + type;
    }, 2200);
}

function registerSW() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
}

init();
