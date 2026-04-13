/**
 * FGCC Media Master Suite - Core Engine
 * Manages 16 interactive modules with persistent LocalStorage
 */

const keys = {
    ros: 'fgcc_ros',
    vol: 'fgcc_vol',
    ser: 'fgcc_ser',
    wsh: 'fgcc_wsh',
    bh: 'fgcc_bh',
    pre: 'fgcc_pre',
    verse: 'fgcc_verse',
    alt: 'fgcc_alt',
    pj: 'fgcc_pj',
    kf: 'fgcc_kf',
    cc: 'fgcc_cc',
    ai: 'fgcc_ai',
    gr: 'fgcc_gr',
    notes: 'fgcc_notes',
    tf: 'fgcc_tf',
    ed: 'fgcc_ed'
};

const getDB = (k, def = []) => JSON.parse(localStorage.getItem(k)) || def;
const setDB = (k, d) => localStorage.setItem(k, JSON.stringify(d));

if (!localStorage.getItem(keys.kf)) setDB(keys.kf, {raw: [], edit: [], rev: [], final: []});

document.addEventListener('DOMContentLoaded', () => {
    // Clock/Date
    const updateTime = () => {
        const opts = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        document.getElementById('current-date').textContent = new Date().toLocaleString('en-US', opts);
    };
    updateTime(); setInterval(updateTime, 1000);

    renderAll();
    initListeners();

    // Notepad Auto-save
    const notepad = document.getElementById('ms-notepad');
    notepad.value = localStorage.getItem(keys.notes) || '';
    notepad.addEventListener('input', (e) => localStorage.setItem(keys.notes, e.target.value));
});

function renderAll() {
    renderROS(); renderVol(); renderSer(); renderWsh();
    renderBH(); renderPre(); renderVerse(); renderAlt();
    renderPJ(); renderKF(); renderCC(); renderAI();
    renderGR(); renderTF(); renderED();
}

function initListeners() {
    // Sunday Ops
    addBtn('add-ros-btn', () => {
        const t = val('ros-time'), s = val('ros-seg'); if(!s) return;
        pushDB(keys.ros, {time: t || '--:--', seg: s}); clear('ros-time','ros-seg'); renderROS();
    });
    addBtn('add-vol-btn', () => {
        const p = val('vol-pos'), n = val('vol-name'); if(!n) return;
        pushDB(keys.vol, {pos: p, name: n}); clear('vol-name'); renderVol();
    });
    addBtn('add-ser-btn', () => {
        const s = val('ser-spk'), t = val('ser-tl'); if(!s) return;
        pushDB(keys.ser, {spk: s, tl: t}); clear('ser-spk','ser-tl'); renderSer();
    });
    addBtn('add-wsh-btn', () => {
        const s = val('wsh-song'); if(!s) return;
        pushDB(keys.wsh, s); clear('wsh-song'); renderWsh();
    });
    addBtn('add-bh-btn', () => {
        const p = val('bh-plat'), s = val('bh-stat'); if(!s) return;
        pushDB(keys.bh, {p, s}); clear('bh-stat'); renderBH();
    });
    addBtn('add-pre-btn', () => {
        const t = val('pre-task'); if(!t) return;
        pushDB(keys.pre, {t, done: false}); clear('pre-task'); renderPre();
    });
    addBtn('add-v-btn', () => {
        const t = val('v-text'), r = val('v-ref'); if(!t) return;
        setDB(keys.verse, {t, r}); clear('v-text','v-ref'); renderVerse();
    });
    addBtn('add-alt-btn', () => {
        const m = val('alt-msg'); if(!m) return;
        pushDB(keys.alt, m); clear('alt-msg'); renderAlt();
    });

    // Media Production
    addBtn('add-pj-btn', () => {
        const t = val('pj-title'), g = val('pj-tag'); if(!t) return;
        pushDB(keys.pj, {t, g: g || 'Project'}); clear('pj-title','pj-tag'); renderPJ();
    });
    addBtn('add-kf-btn', () => {
        const s = val('kf-stage'), t = val('kf-title'); if(!t) return;
        let db = getDB(keys.kf); db[s].push(t); setDB(keys.kf, db); clear('kf-title'); renderKF();
    });
    addBtn('add-cc-btn', () => {
        const d = val('cc-date'), t = val('cc-title'); if(!t) return;
        pushDB(keys.cc, {d: d || 'TBD', t}); clear('cc-date','cc-title'); renderCC();
    });
    addBtn('add-ai-btn', () => {
        const p = val('ai-pri'), t = val('ai-text'); if(!t) return;
        pushDB(keys.ai, {p, t, done: false}); clear('ai-text'); renderAI();
    });
    addBtn('add-gr-btn', () => {
        const i = val('gr-item'); if(!i) return;
        pushDB(keys.gr, {i, ok: false}); clear('gr-item'); renderGR();
    });
    addBtn('add-tf-btn', () => {
        const n = val('tf-name'), m = val('tf-msg'); if(!m) return;
        let db = getDB(keys.tf); db.unshift({n: n || 'Anon', m, time: new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}); setDB(keys.tf, db); clear('tf-msg'); renderTF();
    });
    addBtn('add-ed-btn', () => {
        const i = val('ed-icon'), t = val('ed-title'); if(!t) return;
        pushDB(keys.ed, {i, t}); clear('ed-title'); renderED();
    });
}

// Helper: Delete
window.del = (k, i) => { let db = getDB(keys[k]); db.splice(i, 1); setDB(keys[k], db); renderAll(); };
window.delKF = (s, i) => { let db = getDB(keys.kf); db[s].splice(i, 1); setDB(keys.kf, db); renderKF(); };
window.tog = (k, i, prop) => { let db = getDB(keys[k]); db[i][prop] = !db[i][prop]; setDB(keys[k], db); renderAll(); };

// Helper: UI
const val = (id) => document.getElementById(id).value.trim();
const clear = (...ids) => ids.forEach(id => document.getElementById(id).value = '');
const addBtn = (id, fn) => document.getElementById(id).addEventListener('click', fn);
const pushDB = (k, o) => { let db = getDB(k); db.push(o); setDB(k, db); };

// Render Functions
function renderROS() {
    document.getElementById('ros-container').innerHTML = getDB(keys.ros).map((r, i) => `
        <div class="list-item"><span><strong>${r.time}</strong> &nbsp; ${r.seg}</span><i class="fa-solid fa-xmark del" onclick="del('ros', ${i})"></i></div>
    `).join('') || '<p style="font-size:0.7rem; color:var(--text-secondary); text-align:center;">Empty flow.</p>';
}

function renderVol() {
    document.getElementById('vol-container').innerHTML = getDB(keys.vol).map((v, i) => `
        <div class="list-item"><span><span class="badge badge-Low">${v.pos}</span> &nbsp; ${v.name}</span><i class="fa-solid fa-xmark del" onclick="del('vol', ${i})"></i></div>
    `).join('');
}

function renderSer() {
    document.getElementById('ser-container').innerHTML = getDB(keys.ser).map((s, i) => `
        <div class="list-item"><span><strong>${s.spk}</strong>: ${s.tl}</span><i class="fa-solid fa-xmark del" onclick="del('ser', ${i})"></i></div>
    `).join('');
}

function renderWsh() {
    document.getElementById('wsh-container').innerHTML = getDB(keys.wsh).map((w, i) => `
        <div class="list-item"><span><i class="fa-solid fa-music" style="font-size:0.7rem; opacity:0.5;"></i> &nbsp; ${w}</span><i class="fa-solid fa-xmark del" onclick="del('wsh', ${i})"></i></div>
    `).join('');
}

function renderBH() {
    document.getElementById('bh-container').innerHTML = getDB(keys.bh).map((b, i) => `
        <div class="list-item"><span><strong>${b.p}</strong>: ${b.s}</span><i class="fa-solid fa-xmark del" onclick="del('bh', ${i})"></i></div>
    `).join('');
}

function renderPre() {
    document.getElementById('pre-container').innerHTML = getDB(keys.pre).map((p, i) => `
        <div class="list-item" style="cursor:pointer" onclick="tog('pre', ${i}, 'done')">
            <span><i class="fa-regular ${p.done?'fa-square-check':'fa-square'}"></i> &nbsp; <span style="${p.done?'text-decoration:line-through;opacity:0.5':''}">${p.t}</span></span>
            <i class="fa-solid fa-xmark del" onclick="event.stopPropagation(); del('pre', ${i})"></i>
        </div>
    `).join('');
}

function renderVerse() {
    const v = JSON.parse(localStorage.getItem(keys.verse)) || {t: 'Let all that you do be done in love.', r: '1 Cor 16:14'};
    document.getElementById('verse-container').innerHTML = `
        <div class="verse-card">
            <p>"${v.t}"</p>
            <span>- ${v.r}</span>
        </div>
    `;
}

function renderAlt() {
    document.getElementById('alt-container').innerHTML = getDB(keys.alt).map((m, i) => `
        <div class="list-item" style="background:rgba(251,191,36,0.05); border:1px solid rgba(251,191,36,0.1)">
            <span style="color:var(--accent-live)"><i class="fa-solid fa-bell"></i> &nbsp; ${m}</span>
            <i class="fa-solid fa-xmark del" onclick="del('alt', ${i})"></i>
        </div>
    `).join('');
}

function renderPJ() {
    document.getElementById('pj-container').innerHTML = getDB(keys.pj).map((p, i) => `
        <div class="project-item" style="margin-bottom:0.5rem; display:flex; justify-content:space-between; align-items:center; background:var(--bg-color); padding:0.75rem; border-radius:8px; border:1px solid var(--border-color);">
            <div class="p-info"><h3>${p.t}</h3><p>${p.g}</p></div>
            <i class="fa-solid fa-trash del" onclick="del('pj', ${i})"></i>
        </div>
    `).join('');
}

function renderKF() {
    const db = getDB(keys.kf);
    const map = (s) => db[s].map((t, i) => `<div class="k-card"><span>${t}</span><i class="fa-solid fa-xmark del" onclick="delKF('${s}', ${i})"></i></div>`).join('');
    document.getElementById('kf-raw').innerHTML = map('raw');
    document.getElementById('kf-edit').innerHTML = map('edit');
    document.getElementById('kf-rev').innerHTML = map('rev');
    document.getElementById('kf-final').innerHTML = map('final');
}

function renderCC() {
    document.getElementById('cc-container').innerHTML = getDB(keys.cc).map((c, i) => `
        <div class="list-item"><span><strong>${c.d}</strong>: ${c.t}</span><i class="fa-solid fa-xmark del" onclick="del('cc', ${i})"></i></div>
    `).join('');
}

function renderAI() {
    document.getElementById('ai-container').innerHTML = getDB(keys.ai).map((a, i) => `
        <div class="list-item" onclick="tog('ai', ${i}, 'done')" style="cursor:pointer">
            <span><span class="badge badge-${a.p}">${a.p[0]}</span> &nbsp; <span style="${a.done?'text-decoration:line-through;opacity:0.5':''}">${a.t}</span></span>
            <i class="fa-solid fa-xmark del" onclick="event.stopPropagation(); del('ai', ${i})"></i>
        </div>
    `).join('');
}

function renderGR() {
    document.getElementById('gr-container').innerHTML = getDB(keys.gr).map((g, i) => `
        <div class="list-item" onclick="tog('gr', ${i}, 'ok')" style="cursor:pointer">
            <span><i class="fa-solid ${g.ok?'fa-check-circle':'fa-circle-notch'}" style="color:${g.ok?'var(--accent-main)':'var(--text-secondary)'}"></i> &nbsp; ${g.i}</span>
            <i class="fa-solid fa-xmark del" onclick="event.stopPropagation(); del('gr', ${i})"></i>
        </div>
    `).join('');
}

function renderTF() {
    document.getElementById('tf-container').innerHTML = getDB(keys.tf).map((f, i) => `
        <div class="msg-item" style="padding:0.5rem; background:rgba(255,255,255,0.02); border-radius:6px; margin-bottom:0.4rem;">
            <div style="display:flex; justify-content:space-between; font-size:0.65rem; color:var(--accent-main); margin-bottom:0.2rem;">
                <strong>${f.n}</strong> <span>${f.time} <i class="fa-solid fa-xmark del" onclick="del('tf', ${i})" style="margin-left:5px"></i></span>
            </div>
            <div style="font-size:0.8rem;">${f.m}</div>
        </div>
    `).join('');
}

function renderED() {
    document.getElementById('ed-container').innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem">` + getDB(keys.ed).map((e, i) => `
        <div style="background:var(--bg-color); border:1px solid var(--border-color); padding:0.5rem; border-radius:6px; display:flex; align-items:center; gap:0.5rem;">
            <i class="fa-solid ${e.i}" style="color:var(--accent-main)"></i>
            <span style="font-size:0.75rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${e.t}</span>
            <i class="fa-solid fa-circle-xmark del" style="margin-left:auto" onclick="del('ed', ${i})"></i>
        </div>
    `).join('') + `</div>`;
}
