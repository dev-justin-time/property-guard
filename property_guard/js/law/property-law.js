/* PropertyGuard — California Property Law page renderer.
   Builds the topic sections, form index, law index and tag index from
   PG.propertyLaw data. Plain IIFE; works from file://. */
(function () {
    'use strict';

    var PG = window.PG = window.PG || {};
    var PL = PG.propertyLaw;
    if (!PL) { return; }

    var state = { q: '', tag: null };

    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function byId(id) { return document.getElementById(id); }
    function slugOf(file) { return file.split('/').pop().replace(/\.html$/, ''); }
    function folderOf(file) { return file.split('/')[0]; }
    function formHref(file) { return '../library/' + file; }
    function lawDocHref(slug) { return 'property%20law.html#form-' + slug; }

    function topicName(id) {
        for (var i = 0; i < PL.topics.length; i++) { if (PL.topics[i].id === id) { return PL.topics[i].name; } }
        return id;
    }

    // Pre-compute search text and sorted views.
    var forms = PL.forms.slice();
    forms.forEach(function (f) {
        f.slug = slugOf(f.file);
        f.search = [f.title, f.code, f.topic, topicName(f.topic), f.tags.join(' ')]
            .concat(f.laws.map(function (l) { return l[0] + ' ' + l[1]; })).join(' ').toLowerCase();
    });
    forms.sort(function (a, b) { return a.title.localeCompare(b.title); });

    var lawMap = {};
    forms.forEach(function (f) {
        f.laws.forEach(function (l) {
            if (!lawMap[l[0]]) { lawMap[l[0]] = { cite: l[0], note: l[1], forms: [] }; }
            if (lawMap[l[0]].forms.indexOf(f) === -1) { lawMap[l[0]].forms.push(f); }
        });
    });
    var lawList = Object.keys(lawMap).map(function (k) { return lawMap[k]; });
    lawList.sort(function (a, b) { return a.cite.localeCompare(b.cite); });

    var tagMap = {};
    forms.forEach(function (f) {
        f.tags.forEach(function (t) { (tagMap[t] = tagMap[t] || []).push(f); });
    });
    var tagList = Object.keys(tagMap).sort(function (a, b) {
        return (tagMap[b].length - tagMap[a].length) || a.localeCompare(b);
    });

    function groupLetter(text) {
        var c = String(text).charAt(0).toUpperCase();
        return /[A-Z]/.test(c) ? c : '#';
    }

    function lawLineHtml(l) {
        return '<div class="law-cite"><span class="cite">' + esc(l[0]) + '</span><span class="note">' + esc(l[1]) + '</span></div>';
    }

    function renderTopics() {
        var html = '';
        PL.topics.forEach(function (t) {
            var list = forms.filter(function (f) { return f.topic === t.id; });
            if (!list.length) { return; }
            html += '<section class="law-topic" id="topic-' + esc(t.id) + '" data-topic="' + esc(t.id) + '">';
            html += '<div class="law-topic-head"><h2>' + esc(t.name) + '</h2><span class="law-count">' + list.length + ' form' + (list.length === 1 ? '' : 's') + '</span></div>';
            html += '<p class="law-topic-blurb">' + esc(t.blurb) + '</p>';
            html += '<div class="law-cards">';
            list.forEach(function (f) {
                html += '<article class="law-card" id="card-' + esc(f.slug) + '" data-slug="' + esc(f.slug) + '">';
                html += '<div class="law-card-head"><h3><a href="' + formHref(f.file) + '">' + esc(f.title) + '</a></h3>';
                html += '<span class="law-code">' + esc(f.code) + '</span></div>';
                html += '<div class="law-cites">' + f.laws.map(lawLineHtml).join('') + '</div>';
                html += '<div class="law-card-foot"><span class="law-tags">' + f.tags.map(function (tg) {
                    return '<button type="button" class="tag" data-tag="' + esc(tg) + '">#' + esc(tg) + '</button>';
                }).join('') + '</span>';
                html += '<a class="law-open" href="' + formHref(f.file) + '">Open form &rarr;</a></div>';
                html += '</article>';
            });
            html += '</div></section>';
        });
        byId('law-content').innerHTML = html;
    }

    function renderFormIndex() {
        var html = '', letter = '';
        forms.forEach(function (f) {
            var L = groupLetter(f.title);
            if (L !== letter) {
                if (letter) { html += '</div>'; }
                letter = L;
                html += '<div class="idx-group" data-letter="' + L + '"><h3 class="idx-letter">' + L + '</h3>';
            }
            html += '<div class="idx-item" id="form-' + esc(f.slug) + '" data-slug="' + esc(f.slug) + '">';
            html += '<div class="idx-title"><a href="' + formHref(f.file) + '">' + esc(f.title) + '</a>';
            html += ' <span class="law-code">' + esc(f.code) + '</span> <span class="idx-folder">' + esc(folderOf(f.file)) + '/</span></div>';
            html += '<div class="idx-law"><span class="idx-label">Governed by:</span> ' + f.laws.map(function (l) {
                return '<span class="idx-cite">' + esc(l[0]) + '</span>';
            }).join('; ') + ' <span class="idx-tags">' + f.tags.map(function (tg) { return '#' + esc(tg); }).join(' ') + '</span></div>';
            html += '</div>';
        });
        if (letter) { html += '</div>'; }
        byId('law-form-index').innerHTML = html;
    }

    function renderLawIndex() {
        var html = '', letter = '';
        lawList.forEach(function (item, i) {
            var L = groupLetter(item.cite);
            if (L !== letter) {
                if (letter) { html += '</div>'; }
                letter = L;
                html += '<div class="idx-group" data-letter="' + L + '"><h3 class="idx-letter">' + L + '</h3>';
            }
            html += '<div class="idx-item law-idx-item" id="law-' + i + '">';
            html += '<div class="idx-title"><span class="idx-cite-strong">' + esc(item.cite) + '</span></div>';
            html += '<div class="law-idx-note">' + esc(item.note) + '</div>';
            html += '<div class="law-idx-forms"><span class="idx-label">Forms:</span> ' + item.forms.map(function (f) {
                return '<a href="' + formHref(f.file) + '">' + esc(f.title) + '</a>';
            }).join(' · ') + '</div>';
            html += '</div>';
        });
        if (letter) { html += '</div>'; }
        byId('law-law-index').innerHTML = html;
    }

    function renderTagIndex() {
        var html = '';
        tagList.forEach(function (t) {
            var list = tagMap[t];
            html += '<div class="tag-row" data-tag-row="' + esc(t) + '">';
            html += '<button type="button" class="tag tag-lg" data-tag="' + esc(t) + '">#' + esc(t) + '</button>';
            html += '<span class="tag-count">' + list.length + '</span>';
            html += '<div class="tag-forms">' + list.map(function (f) {
                return '<a href="' + formHref(f.file) + '">' + esc(f.title) + '</a>';
            }).join(' · ') + '</div></div>';
        });
        byId('law-tag-index').innerHTML = html;
    }

    function renderTagBar() {
        byId('law-tag-bar').innerHTML = tagList.map(function (t) {
            return '<button type="button" class="tag' + (state.tag === t ? ' active' : '') + '" data-tag="' + esc(t) + '">#' + esc(t) + ' <span class="tag-n">' + tagMap[t].length + '</span></button>';
        }).join('');
    }

    function renderTopicNav() {
        var html = '';
        PL.topics.forEach(function (t) {
            var n = forms.filter(function (f) { return f.topic === t.id; }).length;
            html += '<a class="law-nav-link" href="#topic-' + esc(t.id) + '" data-topic-link="' + esc(t.id) + '">' + esc(t.name) + '<span class="law-nav-n">' + n + '</span></a>';
        });
        byId('law-topic-nav').innerHTML = html;
    }

    function matchesQuery(text) {
        if (!state.q) { return true; }
        var parts = state.q.split(/\s+/);
        for (var i = 0; i < parts.length; i++) {
            if (text.indexOf(parts[i]) === -1) { return false; }
        }
        return true;
    }

    function applyFilter() {
        var q = state.q, tag = state.tag, shown = 0;

        // Topic cards
        document.querySelectorAll('#law-content .law-card').forEach(function (card) {
            var f = card._form;
            var ok = matchesQuery(card._search) && (!tag || f.tags.indexOf(tag) !== -1);
            card.hidden = !ok;
            if (ok) { shown++; }
        });
        document.querySelectorAll('#law-content .law-topic').forEach(function (sec) {
            var any = false;
            sec.querySelectorAll('.law-card').forEach(function (c) { if (!c.hidden) { any = true; } });
            sec.hidden = !any;
        });

        // Form index
        document.querySelectorAll('#law-form-index .idx-item').forEach(function (el) {
            var ok = matchesQuery(el._search) && (!tag || el._tags.indexOf(tag) !== -1);
            el.hidden = !ok;
        });
        document.querySelectorAll('#law-form-index .idx-group').forEach(function (g) {
            var any = false;
            g.querySelectorAll('.idx-item').forEach(function (c) { if (!c.hidden) { any = true; } });
            g.hidden = !any;
        });

        // Law index
        document.querySelectorAll('#law-law-index .idx-item').forEach(function (el) {
            var ok = matchesQuery(el._search) && (!tag || el._tags.indexOf(tag) !== -1);
            el.hidden = !ok;
        });
        document.querySelectorAll('#law-law-index .idx-group').forEach(function (g) {
            var any = false;
            g.querySelectorAll('.idx-item').forEach(function (c) { if (!c.hidden) { any = true; } });
            g.hidden = !any;
        });

        // Tag index
        document.querySelectorAll('#tag-index .tag-row').forEach(function (row) {
            var t = row.getAttribute('data-tag-row');
            var ok = matchesQuery(t + ' ' + row.textContent.toLowerCase()) && (!tag || t === tag);
            row.hidden = !ok;
        });

        // Tag bar active state
        document.querySelectorAll('#law-tag-bar .tag').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-tag') === tag);
        });
        // Card tag buttons active state
        document.querySelectorAll('.law-card .tag').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-tag') === tag);
        });

        var none = byId('law-no-results');
        if (none) { none.hidden = shown > 0 || (!q && !tag); }
        var clearBtn = byId('law-clear');
        if (clearBtn) { clearBtn.hidden = !q && !tag; }
    }

    function attachIndexData() {
        var byFile = {};
        forms.forEach(function (f) { byFile[f.slug] = f; });
        document.querySelectorAll('#law-content .law-card').forEach(function (card) {
            var f = byFile[card.getAttribute('data-slug')];
            card._form = f;
            card._search = f.search;
        });
        document.querySelectorAll('#law-form-index .idx-item').forEach(function (el) {
            var f = byFile[el.getAttribute('data-slug')];
            el._search = f.search;
            el._tags = f.tags;
        });
        document.querySelectorAll('#law-law-index .idx-item').forEach(function (el) {
            var formsHere = [];
            el.querySelectorAll('.law-idx-forms a').forEach(function (a) { formsHere.push(a.textContent.toLowerCase()); });
            var cite = el.querySelector('.idx-cite-strong').textContent;
            var note = el.querySelector('.law-idx-note').textContent;
            var tags = {};
            el.querySelectorAll('.law-idx-forms a').forEach(function (a, i) { tags[i] = a; });
            var raw = citationIndex[cite];
            var tagSet = {};
            if (raw) { raw.forms.forEach(function (f) { f.tags.forEach(function (t) { tagSet[t] = true; }); }); }
            el._tags = Object.keys(tagSet);
            el._search = (cite + ' ' + note + ' ' + formsHere.join(' ')).toLowerCase();
        });
    }

    var citationIndex = {};
    lawList.forEach(function (item) { citationIndex[item.cite] = item; });

    function clearFilter() {
        state.q = '';
        state.tag = null;
        var input = byId('law-search');
        if (input) { input.value = ''; }
        renderTagBar();
        applyFilter();
    }

    function bindEvents() {
        var input = byId('law-search');
        if (input) {
            input.addEventListener('input', function () {
                state.q = input.value.trim().toLowerCase();
                applyFilter();
            });
        }
        document.addEventListener('click', function (e) {
            var tagBtn = e.target.closest ? e.target.closest('[data-tag]') : null;
            if (tagBtn) {
                var t = tagBtn.getAttribute('data-tag');
                state.tag = (state.tag === t) ? null : t;
                renderTagBar();
                applyFilter();
                return;
            }
            var navLink = e.target.closest ? e.target.closest('[data-topic-link]') : null;
            if (navLink) {
                if (state.q || state.tag) {
                    clearFilter();
                }
                var id = navLink.getAttribute('data-topic-link');
                var target = byId('topic-' + id);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
        var clearBtn = byId('law-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', clearFilter);
        }
    }

    function jumpToHash() {
        if (!location.hash) { return; }
        var id = '';
        try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { id = location.hash.slice(1); }
        var el = byId(id);
        if (!el) { return; }
        // Make sure the target is not hidden by a filter, then jump to it.
        if (el.closest && el.closest('[hidden]')) { clearFilter(); el = byId(id); }
        if (el) {
            var y = el.getBoundingClientRect().top + (window.pageYOffset || 0) - 24;
            if (y < 0) { y = 0; }
            window.scrollTo(0, y);
        }
    }

    function renderStats() {
        var el = byId('law-stats');
        if (!el) { return; }
        el.innerHTML = '<span><strong>' + PL.topics.length + '</strong> topics</span>'
            + '<span><strong>' + forms.length + '</strong> forms</span>'
            + '<span><strong>' + lawList.length + '</strong> law citations</span>'
            + '<span><strong>' + tagList.length + '</strong> tags</span>';
    }

    function init() {
        renderStats();
        renderTopicNav();
        renderTagBar();
        renderTopics();
        renderFormIndex();
        renderLawIndex();
        renderTagIndex();
        attachIndexData();
        bindEvents();
        applyFilter();
        jumpToHash();
        window.addEventListener('hashchange', jumpToHash);

        PG.lawPage = {
            filter: function (q, tag) { state.q = q || ''; state.tag = tag || null; var i = byId('law-search'); if (i) { i.value = state.q; } renderTagBar(); applyFilter(); },
            clear: clearFilter,
            count: forms.length
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
