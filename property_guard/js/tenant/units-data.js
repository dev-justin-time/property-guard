/* PropertyGuard Tenant Unit Registry
   Shared list of units tenants can log in to. Plain IIFE, no modules. */
(function () {
    'use strict';
    var PG = window.PG = window.PG || {};
    var units = [];
    // Sunset Apartments — 24 units
    for (var i = 1; i <= 12; i++) {
        var a = 'A-' + String(100 + i).padStart(3, '0');
        units.push({ id: a, property: 'Sunset Apartments', address: '1234 Sunset Blvd, Los Angeles', manager: 'Rose Robles', tenant: (i === 2 ? 'Maria Lopez' : (i === 4 ? 'John Doe' : 'Tenant ' + i)), rent: 1800 + (i * 50), plate: '7ABC' + String(100 + i) });
    }
    for (var j = 1; j <= 12; j++) {
        var b = 'B-' + String(200 + j).padStart(3, '0');
        units.push({ id: b, property: 'Sunset Apartments', address: '1234 Sunset Blvd, Los Angeles', manager: 'Rose Robles', tenant: (j === 4 ? 'John Doe' : 'Tenant ' + (12 + j)), rent: 2200 + (j * 50), plate: '8XYZ' + String(200 + j) });
    }
    // Wilshire Commercial — 8 units
    for (var k = 1; k <= 8; k++) {
        var w = 'W-' + String(100 + k).padStart(3, '0');
        units.push({ id: w, property: 'Wilshire Commercial', address: '5678 Wilshire Blvd, Los Angeles', manager: 'Carlos Mendez', tenant: 'Tenant ' + (24 + k), rent: 2600 + (k * 75), plate: '9LMN' + String(100 + k) });
    }
    PG.units = PG.units || {};
    PG.units.data = units;
    PG.units.byId = function (id) { return units.find(function (u) { return u.id === id; }); };
    window.PG_UNIT_LIST = units;
})();
