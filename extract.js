(function(){var NB_RE = /\/notebook\/([0-9a-f-]{36})/;
var HOST_ID = 'nbt-host';
var RPC_PATH = '/_/LabsTailwindUi/data/batchexecute';
var WORKERS = 3;
var old = document.getElementById(HOST_ID);
if (old) old.remove();
var host = document.createElement('div');
host.id = HOST_ID;
host.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;';
document.body.appendChild(host);
var root = host.attachShadow({ mode: 'open' });
function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}
var css = el('style');
css.textContent = [
    ':host{all:initial}',
    '.panel{box-sizing:border-box;width:420px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow:auto;',
    'background:#FFFFFF;color:#15191C;border:1px solid #E1E5E7;border-radius:8px;box-shadow:0 8px 24px rgba(21,25,28,.16);',
    'font:14px/1.6 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;padding:16px;display:grid;gap:10px}',
    '.head{display:flex;align-items:center;justify-content:space-between;gap:8px}',
    '.ttl{font-size:15px;font-weight:700}',
    'button{font:inherit;font-size:13px;line-height:1.4;padding:6px 12px;border-radius:6px;border:1px solid #E1E5E7;',
    'background:#FFFFFF;color:#15191C;cursor:pointer;white-space:nowrap}',
    'button:hover{border-color:#8A939A}',
    'button.go{background:#059669;border-color:#059669;color:#FFFFFF;font-weight:600}',
    'button:disabled{opacity:.45;cursor:default}',
    'button:focus-visible{outline:2px solid #059669;outline-offset:2px}',
    'input[type=checkbox]{flex:none;width:14px;height:14px;margin:0;accent-color:#059669;cursor:pointer}',
    '.nb{margin:0;font-weight:600;word-break:keep-all}',
    '.msg{margin:0;color:#48515A}',
    '.msg.bad{color:#B42318}',
    '.list{margin:0;list-style:none;display:grid;gap:2px;max-height:220px;overflow:auto;border:1px solid #E1E5E7;border-radius:6px;padding:6px 8px}',
    '.list li{display:flex;gap:8px;align-items:center;font-size:12.5px;min-width:0}',
    '.it{display:flex;gap:6px;align-items:center;flex:1;min-width:0;cursor:pointer}',
    '.list li.off .t{color:#8A939A}',
    '.list li.off .ic{opacity:.5}',
    '.ic{flex:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:#6F7880}',
    '.ic svg{display:block}',
    '.st{flex:none;width:4.6em;font-weight:600;color:#6F7880}',
    '.st.ok{color:#047857}.st.fail{color:#B42318}.st.load{color:#5146C9}',
    '.t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.pick{display:flex;gap:6px 14px;flex-wrap:wrap;align-items:center}',
    '.grp{display:inline-flex;gap:6px;align-items:center;font-size:13px;color:#48515A;cursor:pointer}',
    '.out{display:grid;gap:8px}',
    'textarea{box-sizing:border-box;width:100%;height:180px;resize:vertical;font:12px/1.5 ui-monospace,Consolas,monospace;',
    'border:1px solid #E1E5E7;border-radius:6px;padding:8px;color:#15191C;background:#F4F6F6}',
    '.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
    'select{font:inherit;font-size:13px;line-height:1.4;padding:5px 8px;border-radius:6px;border:1px solid #E1E5E7;background:#FFFFFF;color:#15191C;cursor:pointer}',
    'select:focus-visible{outline:2px solid #059669;outline-offset:2px}',
    '.sum{font-size:12.5px;color:#48515A}',
    '.note{margin:0;font-size:12.5px;color:#48515A}'
].join('');
root.appendChild(css);
var panel = el('div', 'panel');
root.appendChild(panel);
var head = el('div', 'head');
head.appendChild(el('strong', 'ttl', '노트북 전사 받기'));
var closeBtn = el('button', '', '닫기');
closeBtn.type = 'button';
closeBtn.onclick = function () { host.remove(); };
head.appendChild(closeBtn);
var nbLine = el('p', 'nb', '');
var msg = el('p', 'msg', '노트북 정보를 읽는 중…');
var list = el('ol', 'list');
var pick = el('div', 'pick');
var out = el('div', 'out');
panel.appendChild(head);
panel.appendChild(nbLine);
panel.appendChild(msg);
panel.appendChild(list);
panel.appendChild(out);
var m = location.pathname.match(NB_RE);
var W = window.WIZ_global_data || {};
if (!m || !W.SNlM0e) {
    msg.textContent = '노트북 화면(notebook.google.com/notebook/…)에서 눌러 주세요. 그 화면인데도 이 글이 보이면 새로고침한 뒤 다시 눌러 주세요.';
    msg.className = 'msg bad';
    list.remove();
    return;
}
var NB = m[1];
var reqSeq = 100000 + Math.floor(Math.random() * 800000);
var AUTHUSER = new URLSearchParams(location.search).get('authuser') || (/^\d{1,2}$/.test(String(W.QrtxK)) ? String(W.QrtxK) : '');
async function rpc(id, args) {
    reqSeq += 1;
    var params = {
        rpcids: id,
        'source-path': '/notebook/' + NB,
        bl: W.cfb2h || '',
        'f.sid': W.FdrFJe || '',
        hl: document.documentElement.lang || 'ko',
        _reqid: String(reqSeq),
        rt: 'c'
    };
    if (AUTHUSER) params.authuser = AUTHUSER;
    var qs = new URLSearchParams(params);
    var body = new URLSearchParams({ 'f.req': JSON.stringify([[[id, JSON.stringify(args), null, 'generic']]]), at: W.SNlM0e });
    var res = await fetch(RPC_PATH + '?' + qs.toString(), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'X-Same-Domain': '1' },
        body: body
    });
    var text = await res.text();
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var lines = text.split('\n');
    for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf('[[') !== 0) continue;
        var arr;
        try { arr = JSON.parse(lines[i]); } catch (e) { continue; }
        for (var j = 0; j < arr.length; j++) {
            var it = arr[j];
            if (it && it[0] === 'wrb.fr' && it[1] === id) {
                if (!it[2]) throw new Error('빈 응답');
                return JSON.parse(it[2]);
            }
        }
    }
    throw new Error('응답을 읽지 못함');
}
function findUrl(x, depth) {
    if (typeof x === 'string') return /^https?:\/\//.test(x) ? x : '';
    if (!Array.isArray(x) || depth > 3) return '';
    for (var i = 0; i < x.length; i++) {
        var u = findUrl(x[i], depth + 1);
        if (u) return u;
    }
    return '';
}
function readNotebook(data) {
    var top = (data && data[0]) || [];
    var raw = Array.isArray(top[1]) ? top[1] : [];
    var sources = [];
    raw.forEach(function (s) {
        var id = s && s[0] && s[0][0];
        if (!id) return;
        var meta = Array.isArray(s[2]) ? s[2] : [];
        var yt = Array.isArray(meta[5]) && typeof meta[5][0] === 'string' && /youtu/.test(meta[5][0]) ? meta[5] : null;
        var url = yt ? yt[0] : findUrl(meta, 0);
        var kind = yt ? 'yt' : meta[4] === 3 ? 'pdf' : url ? 'web' : 'doc';
        sources.push({
            id: id,
            title: s[1] || '(제목 없음)',
            url: url,
            channel: yt ? (yt[2] || '') : '',
            kind: kind,
            group: kind === 'yt' || kind === 'web' ? kind : 'file',
            sel: true,
            text: '',
            clean: '',
            guide: null,
            gstate: 'wait',
            state: 'wait',
            err: ''
        });
    });
    return { title: top[0] || '제목 없는 노트북', sources: sources };
}
function collect(x, acc) {
    if (typeof x === 'string') acc.push(x);
    else if (Array.isArray(x)) for (var i = 0; i < x.length; i++) collect(x[i], acc);
    return acc;
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var TIDY = (function () {
    var LINK_ONLY = /^(?:(?:https?:\/\/|mailto:|tel:)\S*|javascript:.*)$/i;
    var CITE_ONLY = /^\d{1,3}(?:(?:\s*,\s+|\s*[-–]\s*)\d{1,3})*$/;
    var CJK_GAP = /([぀-ヿ㐀-鿿]) (?=[぀-ヿ㐀-鿿])/g;
    var LO = 400;
    var HI = 600;
    function paras(t) {
        return t.split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
    }
    function web(t) {
        var seen = new Set();
        return paras(t).filter(function (p) {
            if (LINK_ONLY.test(p) || seen.has(p)) return false;
            seen.add(p);
            return true;
        }).join('\n\n');
    }
    function lastEnd(s, re) {
        var at = -1;
        var m;
        while ((m = re.exec(s))) at = m.index + m[0].length;
        return at;
    }
    function cutAt(s) {
        var w = s.slice(LO, HI);
        var at = lastEnd(w, /[.!?。！？]["'”’」』)]*\s/g);
        if (at < 0) at = lastEnd(w, /(?:니다|어요|아요|에요|예요|세요|네요|군요|죠|까요)\s/g);
        if (at < 0) at = lastEnd(w, /[다요]\s/g);
        if (at < 0) at = lastEnd(w, /\s/g);
        return at < 0 ? HI : LO + at;
    }
    function yt(t) {
        var s = t.replace(CJK_GAP, '$1').replace(/\s+/g, ' ').trim();
        var out = [];
        while (s.length > HI) {
            var at = cutAt(s);
            out.push(s.slice(0, at).trim());
            s = s.slice(at).trim();
        }
        if (s) out.push(s);
        return out.join('\n\n');
    }
    function doc(t) {
        var out = [];
        var cut = false;
        paras(t).forEach(function (p) {
            if (CITE_ONLY.test(p)) { cut = true; return; }
            if (cut && out.length && /^[.,!?;:)\]」』’”]/.test(p)) out[out.length - 1] += p;
            else out.push(p);
            cut = false;
        });
        return out.join('\n\n');
    }
    return {
        text: function (kind, t) {
            var r = kind === 'web' ? web(t) : kind === 'yt' ? yt(t) : kind === 'doc' ? doc(t) : t;
            return r || t;
        }
    };
})();
async function loadOne(s) {
    var args = [[s.id], [2], [2, null, [1], [1, null, null, null, null, null, null, null, null, null, [1, 3]]]];
    for (var attempt = 0; attempt < 2; attempt++) {
        try {
            var d = await rpc('hizoJc', args);
            s.text = collect(d && d[3], []).join('\n\n').trim();
            s.clean = s.text ? TIDY.text(s.kind, s.text) : '';
            s.state = s.text ? 'ok' : 'empty';
            s.err = '';
            return;
        } catch (e) {
            s.err = (e && e.message) || String(e);
            if (attempt === 0) await wait(1500);
        }
    }
    s.state = 'fail';
}
async function loadGuide(s) {
    for (var attempt = 0; attempt < 2; attempt++) {
        try {
            var d = await rpc('tr032e', [[[[s.id]]]]);
            var g = d && d[0] && d[0][0];
            s.guide = {
                summary: g && Array.isArray(g[1]) && typeof g[1][0] === 'string' ? g[1][0].trim() : '',
                topics: g && Array.isArray(g[2]) && Array.isArray(g[2][0]) ? g[2][0].filter(function (x) { return typeof x === 'string'; }) : []
            };
            s.gstate = s.guide.summary || s.guide.topics.length ? 'ok' : 'empty';
            return;
        } catch (e) {
            if (attempt === 0) await wait(1500);
        }
    }
    s.gstate = 'fail';
}
var LABEL ={ wait: '대기', load: '받는 중', ok: '완료', empty: '본문 없음', fail: '실패' };
var SVG_NS = 'http://www.w3.org/2000/svg';
var LINE = { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.75', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
var ICONS = {
    yt: { label: '유튜브', box: '0 0 28.57 20', w: 16, h: 12, parts: [
        ['path', { fill: '#FF0000', d: 'M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 2.24288e-07 14.285 0 14.285 0C14.285 0 5.35042 2.24288e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C2.24288e-07 5.35042 0 10 0 10C0 10 2.24288e-07 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324Z' }],
        ['path', { fill: '#FFFFFF', d: 'M11.4253 14.2854L18.8477 10.0004L11.4253 5.71533V14.2854Z' }]
    ] },
    pdf: { label: 'PDF', box: '0 0 512 512', w: 16, h: 16, parts: [
        ['path', { fill: '#E2E5E7', d: 'M128,0c-17.6,0-32,14.4-32,32v448c0,17.6,14.4,32,32,32h320c17.6,0,32-14.4,32-32V128L352,0H128z' }],
        ['path', { fill: '#B0B7BD', d: 'M384,128h96L352,0v96C352,113.6,366.4,128,384,128z' }],
        ['polygon', { fill: '#CAD1D8', points: '480,224 384,128 480,128' }],
        ['path', { fill: '#F15642', d: 'M416,416c0,8.8-7.2,16-16,16H48c-8.8,0-16-7.2-16-16V256c0-8.8,7.2-16,16-16h352c8.8,0,16,7.2,16,16V416z' }],
        ['path', { fill: '#FFFFFF', d: 'M101.744,303.152c0-4.224,3.328-8.832,8.688-8.832h29.552c16.64,0,31.616,11.136,31.616,32.48c0,20.224-14.976,31.488-31.616,31.488h-21.36v16.896c0,5.632-3.584,8.816-8.192,8.816c-4.224,0-8.688-3.184-8.688-8.816V303.152z M118.624,310.432v31.872h21.36c8.576,0,15.36-7.568,15.36-15.504c0-8.944-6.784-16.368-15.36-16.368H118.624z' }],
        ['path', { fill: '#FFFFFF', d: 'M196.656,384c-4.224,0-8.832-2.304-8.832-7.92v-72.672c0-4.592,4.608-7.936,8.832-7.936h29.296c58.464,0,57.184,88.528,1.152,88.528H196.656z M204.72,311.088V368.4h21.232c34.544,0,36.08-57.312,0-57.312H204.72z' }],
        ['path', { fill: '#FFFFFF', d: 'M303.872,312.112v20.336h32.624c4.608,0,9.216,4.608,9.216,9.072c0,4.224-4.608,7.68-9.216,7.68h-32.624v26.864c0,4.48-3.184,7.92-7.664,7.92c-5.632,0-9.072-3.44-9.072-7.92v-72.672c0-4.592,3.456-7.936,9.072-7.936h44.912c5.632,0,8.96,3.344,8.96,7.936c0,4.096-3.328,8.704-8.96,8.704h-37.248V312.112z' }],
        ['path', { fill: '#CAD1D8', d: 'M400,432H96v16h304c8.8,0,16-7.2,16-16v-16C416,424.8,408.8,432,400,432z' }]
    ] },
    web: { label: '웹사이트', box: '0 0 24 24', w: 16, h: 16, line: true, parts: [
        ['circle', { cx: '12', cy: '12', r: '10' }],
        ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' }],
        ['path', { d: 'M2 12h20' }]
    ] },
    doc: { label: '글', box: '0 0 24 24', w: 16, h: 16, line: true, parts: [
        ['path', { d: 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z' }],
        ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5' }],
        ['path', { d: 'M10 9H8' }],
        ['path', { d: 'M16 13H8' }],
        ['path', { d: 'M16 17H8' }]
    ] }
};
function svgEl(tag, attrs) {
    var e = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
}
function icon(kind) {
    var ic = ICONS[kind] || ICONS.doc;
    var svg = svgEl('svg', { viewBox: ic.box, width: String(ic.w), height: String(ic.h), 'aria-hidden': 'true', focusable: 'false' });
    if (ic.line) Object.keys(LINE).forEach(function (k) { svg.setAttribute(k, LINE[k]); });
    ic.parts.forEach(function (p) { svg.appendChild(svgEl(p[0], p[1])); });
    var box = el('span', 'ic');
    box.title = ic.label;
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', ic.label);
    box.appendChild(svg);
    return box;
}
var GROUPS = [['yt', '유튜브'], ['web', '웹사이트'], ['file', '파일']];
var nb = null;
var view = null;
var tidy = true;
var MODES = ['both', 'body', 'guide'];
var MODE_LABEL = { both: '본문 + 소스 가이드', body: '본문만', guide: '소스 가이드만' };
var mode = 'both';
var bdone = 0;
var gdone = 0;
var doneMsg = '';
var redrawTimer = 0;
var groupBoxes = [];
var allBtn = el('button', '', '모두 해제');
allBtn.type = 'button';
function addRow(s) {
    var li = el('li');
    s.st = el('span', 'st', LABEL.wait);
    var lab = el('label', 'it');
    s.cb = el('input');
    s.cb.type = 'checkbox';
    s.cb.onchange = function () { s.sel = s.cb.checked; changed(); };
    lab.appendChild(s.cb);
    lab.appendChild(icon(s.kind));
    lab.appendChild(el('span', 't', s.title));
    li.title = s.title;
    li.appendChild(s.st);
    li.appendChild(lab);
    list.appendChild(li);
    s.li = li;
}
function buildPick() {
    allBtn.onclick = function () {
        var on = !nb.sources.every(function (s) { return s.sel; });
        nb.sources.forEach(function (s) { s.sel = on; });
        changed();
    };
    pick.appendChild(allBtn);
    GROUPS.forEach(function (g) {
        var members = nb.sources.filter(function (s) { return s.group === g[0]; });
        if (!members.length || members.length === nb.sources.length) return;
        var lab = el('label', 'grp');
        var cb = el('input');
        cb.type = 'checkbox';
        cb.onchange = function () {
            var on = !members.every(function (s) { return s.sel; });
            members.forEach(function (s) { s.sel = on; });
            changed();
        };
        lab.appendChild(cb);
        lab.appendChild(document.createTextNode(g[1] + ' ' + members.length + '개'));
        pick.appendChild(lab);
        groupBoxes.push({ cb: cb, members: members });
    });
    panel.insertBefore(pick, out);
    sync();
}
function sync() {
    var n = 0;
    nb.sources.forEach(function (s) {
        s.cb.checked = s.sel;
        s.li.className = s.sel ? '' : 'off';
        if (s.sel) n += 1;
    });
    allBtn.textContent = n === nb.sources.length ? '모두 해제' : '모두 선택';
    groupBoxes.forEach(function (g) {
        var k = g.members.filter(function (s) { return s.sel; }).length;
        g.cb.checked = k === g.members.length;
        g.cb.indeterminate = k > 0 && k < g.members.length;
    });
    if (view) view.redraw();
}
function changed() {
    if (view) view.note.textContent = '';
    sync();
}
function paint(s) {
    s.st.textContent = LABEL[s.state] || s.state;
    s.st.className = 'st ' + s.state;
    if (s.state === 'fail' && s.err) s.li.title = s.title + ' — ' + s.err;
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
function stamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function num(n) { return n.toLocaleString('ko-KR'); }
function chosen() { return nb.sources.filter(function (s) { return s.sel && s.state === 'ok'; }); }
function bodyOf(s) { return tidy ? s.clean : s.text; }
function guideOf(s) {
    if (s.gstate === 'ok') {
        var g = [s.guide.summary];
        if (s.guide.topics.length) g.push('', '- 핵심 주제: ' + s.guide.topics.join(' · '));
        return g.join('\n').trim();
    }
    if (s.gstate === 'empty') return '(소스 가이드 없음)';
    if (s.gstate === 'fail') return '(소스 가이드를 받지 못했습니다)';
    return '(소스 가이드를 받는 중입니다 — 다 받은 뒤 다시 저장하세요)';
}
function charsOf(list) {
    return list.reduce(function (a, s) {
        return a + (mode !== 'guide' ? bodyOf(s).length : 0) + (mode !== 'body' ? guideOf(s).length : 0);
    }, 0);
}
var TIDY_NOTE = '켬 — 웹은 주소 · 반복 줄을 빼고, 유튜브는 문단을 나누고, 글은 인용 번호를 뺐습니다(PDF 는 그대로)';
function compose(when) {
    var picked = chosen();
    var L = ['# ' + nb.title, '', '- 받은 날: ' + stamp(when), '- 소스: ' + picked.length + '개 · 글자 ' + num(charsOf(picked)) + '자', '- 담은 것: ' + MODE_LABEL[mode]];
    if (mode !== 'guide') L.push('- 정리: ' + (tidy ? TIDY_NOTE : '끔 — 노트북이 준 글 그대로'));
    L.push('- 노트북: ' + location.origin + '/notebook/' + NB + (AUTHUSER && AUTHUSER !== '0' ? '?authuser=' + AUTHUSER : ''), '');
    picked.forEach(function (s, i) {
        var t = bodyOf(s);
        L.push('---', '', '## ' + (i + 1) + '. ' + s.title, '');
        L.push('- 종류: ' + (ICONS[s.kind] || ICONS.doc).label);
        if (s.channel) L.push('- 채널: ' + s.channel);
        if (s.url) L.push('- 주소: ' + s.url);
        L.push((mode === 'guide' ? '- 본문 글자(담지 않음): ' : '- 글자: ') + num(t.length) + '자', '');
        if (mode !== 'body') L.push('### 소스 가이드', '', guideOf(s), '');
        if (mode === 'both') L.push('### 본문', '');
        if (mode !== 'guide') L.push(t, '');
    });
    var missed = nb.sources.filter(function (s) { return s.sel && s.state !== 'ok'; });
    if (missed.length) {
        L.push('---', '', '## 받지 못한 소스', '');
        missed.forEach(function (s) { L.push('- ' + s.title + ' — ' + (s.state === 'empty' ? '본문 없음' : (s.err || '실패'))); });
        L.push('');
    }
    return L.join('\n');
}
function fileName(title, when) {
    var safe = String(title).replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || '노트북';
    return safe + '_전사_' + when.getFullYear() + pad(when.getMonth() + 1) + pad(when.getDate()) + '.md';
}
function finish() {
    var when = new Date();
    var ok = nb.sources.filter(function (s) { return s.state === 'ok'; });
    var bad = nb.sources.length - ok.length;
    var total = ok.reduce(function (a, s) { return a + s.text.length; }, 0);
    doneMsg = nb.sources.length + '개 중 ' + ok.length + '개 받음 · 글자 ' + num(total) + '자' + (bad ? ' · 받지 못한 소스 ' + bad + '개(목록에 표시)' : '');
    msg.className = bad ? 'msg bad' : 'msg';
    showStatus();
    var ta = el('textarea');
    ta.readOnly = true;
    ta.setAttribute('aria-label', '받은 글');
    var row = el('div', 'row');
    var saveBtn = el('button', 'go', '파일로 저장');
    saveBtn.type = 'button';
    var copyBtn = el('button', '', '복사');
    copyBtn.type = 'button';
    var sum = el('span', 'sum', '');
    var note = el('p', 'note', '');
    saveBtn.onclick = function () {
        var name = fileName(nb.title, when);
        var blob = new Blob([ta.value], { type: 'text/markdown;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        root.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
        note.textContent = '저장했습니다 — ' + name;
    };
    copyBtn.onclick = function () {
        var t = ta.value;
        var fallback = function () { ta.focus(); ta.select(); note.textContent = '글을 모두 선택해 두었습니다. Ctrl+C 로 복사하세요.'; };
        try {
            navigator.clipboard.writeText(t).then(function () { note.textContent = '복사했습니다 (' + num(t.length) + '자).'; }, fallback);
        } catch (e) { fallback(); }
    };
    var tidyLab = el('label', 'grp');
    var tidyBox = el('input');
    tidyBox.type = 'checkbox';
    tidyBox.checked = true;
    tidyBox.onchange = function () { tidy = tidyBox.checked; changed(); };
    tidyLab.title = '웹: 주소만 있는 줄 · 반복 줄 빼기 / 유튜브: 한자 띄어쓰기 지우기 · 문단 나누기 / 글: 인용 번호 빼기 / PDF: 그대로';
    tidyLab.appendChild(tidyBox);
    tidyLab.appendChild(document.createTextNode('정리해서 받기'));
    var modeSel = el('select');
    modeSel.setAttribute('aria-label', '담을 내용');
    MODES.forEach(function (k) {
        var o = el('option', '', MODE_LABEL[k]);
        o.value = k;
        modeSel.appendChild(o);
    });
    modeSel.value = mode;
    modeSel.onchange = function () { mode = modeSel.value; changed(); };
    row.appendChild(saveBtn);
    row.appendChild(copyBtn);
    row.appendChild(modeSel);
    row.appendChild(tidyLab);
    row.appendChild(sum);
    out.appendChild(row);
    out.appendChild(note);
    out.appendChild(ta);
    view = {
        note: note,
        redraw: function () {
            var picked = chosen();
            ta.value = compose(when);
            sum.textContent = '선택 ' + picked.length + '개 · 글자 ' + num(charsOf(picked)) + '자';
            saveBtn.disabled = copyBtn.disabled = !picked.length;
        }
    };
    view.redraw();
}
async function main() {
    nb = readNotebook(await rpc('rLM1Ne', [NB]));
    nbLine.textContent = nb.title + ' · 소스 ' + nb.sources.length + '개';
    if (!nb.sources.length) {
        msg.textContent = '이 노트북에는 소스가 없습니다.';
        list.remove();
        return;
    }
    nb.sources.forEach(addRow);
    buildPick();
    var next = 0;
    var gnext = 0;
    showStatus();
    async function worker() {
        while (next < nb.sources.length) {
            var s = nb.sources[next++];
            s.state = 'load';
            paint(s);
            await loadOne(s);
            bdone += 1;
            paint(s);
            showStatus();
        }
    }
    async function gworker() {
        while (gnext < nb.sources.length) {
            var s = nb.sources[gnext++];
            await loadGuide(s);
            gdone += 1;
            guideArrived();
        }
    }
    var ws = [];
    var gs = [];
    for (var k = 0; k < Math.min(WORKERS, nb.sources.length); k++) {
        ws.push(worker());
        gs.push(gworker());
    }
    await Promise.all(ws);
    finish();
    await Promise.all(gs);
}
function showStatus() {
    var n = nb.sources.length;
    var gok = nb.sources.filter(function (s) { return s.gstate === 'ok'; }).length;
    var g = gdone < n ? ' · 소스 가이드 ' + gdone + '/' + n + ' 받는 중' : ' · 소스 가이드 ' + gok + '개';
    msg.textContent = (doneMsg || n + '개 중 ' + bdone + '개 받음…') + g;
}
function guideArrived() {
    showStatus();
    if (!view) return;
    if (gdone >= nb.sources.length) {
        clearTimeout(redrawTimer);
        redrawTimer = 0;
        view.redraw();
        return;
    }
    if (!redrawTimer) redrawTimer = setTimeout(function () { redrawTimer = 0; view.redraw(); }, 500);
}
main().catch(function (e) {
    msg.textContent = '받지 못했습니다: ' + ((e && e.message) || e) + ' — 페이지를 새로고침한 뒤 다시 눌러 주세요.';
    msg.className = 'msg bad';
});})();void 0;
