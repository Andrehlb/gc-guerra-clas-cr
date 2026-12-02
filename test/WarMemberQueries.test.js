const assert = require('node:assert/strict');
const test = require('node:test');
const appConfig = require('../src/config/appConfig');
const controller = require('../src/controllers/WarMemberController');

const clan = { tag: '#QQ2Q', name: 'Clã de teste' };
const players = [
    { tag: '#PYYG', name: 'Áurea' },
    { tag: '#GLL2', name: 'Segundo' },
    { tag: '#QQL2', name: 'Terceiro' },
];

function mockSupercell(context, resources) {
    const previousToken = appConfig.supercellApiToken;
    appConfig.supercellApiToken = 'test-token';
    context.after(() => { appConfig.supercellApiToken = previousToken; });

    const fetch = context.mock.method(globalThis, 'fetch', async (url) => {
        const path = decodeURIComponent(new URL(url).pathname);
        assert.ok(Object.hasOwn(resources, path), `Unexpected API request: ${path}`);
        const resource = resources[path];
        return typeof resource === 'number'
            ? new Response(null, { status: resource })
            : Response.json(resource);
    });

    return fetch.mock;
}

async function query(handler, params) {
    const result = {};
    const response = {
        status(code) {
            result.status = code;
            return this;
        },
        json(body) {
            result.body = body;
            return this;
        },
    };

    await handler({ query: params }, response);
    return result;
}

test('global player lookup loads the full current clan and keeps the legacy filter scoped', async (context) => {
    const supercell = mockSupercell(context, {
        '/v1/players/#PYYG': { ...players[0], clan },
        '/v1/clans/#QQ2Q/members': { items: players },
        '/v1/clans/#QQ2Q/currentriverrace': {
            periodType: 'warDay',
            clan: {
                ...clan,
                participants: [
                    { tag: '#PYYG', decksUsedToday: 4 },
                    { tag: '#GLL2', decksUsedToday: 2 },
                ],
            },
        },
    });

    const global = await query(controller.getCurrentByPlayer, { playerTag: ' pyyg ' });
    assert.equal(global.status, 200);
    assert.deepEqual(global.body.clan, clan);
    assert.equal(global.body.searchedPlayerTag, '#PYYG');
    assert.deepEqual(
        global.body.members.map(({ battlesDone, battlesMissing, battleStatus }) => [battlesDone, battlesMissing, battleStatus]),
        [[4, 0, 'completed'], [2, 2, 'inProgress'], [0, 4, 'pending']],
    );

    const scoped = await query(controller.getCurrent, { clanTag: '#qq2q', playerTag: '#gll2' });
    assert.equal(scoped.status, 200);
    assert.deepEqual(scoped.body.members.map(({ tag }) => tag), ['#GLL2']);
    assert.equal(scoped.body.members[0].status, '⚠️ faltam 2 batalhas');
    assert.equal(supercell.calls.filter(({ arguments: [url] }) => url.includes('/players/')).length, 1);
});

test('a training day is marked separately and does not count missing battles', async (context) => {
    mockSupercell(context, {
        '/v1/clans/#QQ2Q/members': { items: players },
        '/v1/clans/#QQ2Q/currentriverrace': {
            periodType: 'training',
            clan: { ...clan, participants: [{ tag: '#PYYG', decksUsedToday: 1 }] },
        },
    });

    const result = await query(controller.getCurrent, { clanTag: '#QQ2Q' });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.members.map(({ battlesDone, battlesMissing, battleStatus }) =>
        [battlesDone, battlesMissing, battleStatus]), [[1, 0, 'training'], [0, 0, 'training'], [0, 0, 'training']]);
});

test('invalid, missing, and clanless player lookups never fall back to the default clan', async (context) => {
    const supercell = mockSupercell(context, {
        '/v1/players/#PYYG': players[0],
        '/v1/players/#GLL2': 404,
    });

    for (const [playerTag, status, code] of [
        [['#PYYG', '#GLL2'], 400, 'INVALID_TAG'],
        ['#GLL2', 404, 'PLAYER_NOT_FOUND'],
        ['#PYYG', 404, 'PLAYER_WITHOUT_CLAN'],
    ]) {
        const result = await query(controller.getCurrentByPlayer, { playerTag });
        assert.equal(result.status, status);
        assert.equal(result.body.code, code);
    }

    assert.equal(supercell.callCount(), 2);
});

test('unknown clans and upstream rate limits have distinct responses', async (context) => {
    mockSupercell(context, {
        '/v1/clans/#QQ2Q/members': 404,
        '/v1/players/#PYYG': 429,
    });

    const missing = await query(controller.getCurrent, { clanTag: '#QQ2Q' });
    assert.equal(missing.status, 404);
    assert.equal(missing.body.code, 'CLAN_NOT_FOUND');

    const busy = await query(controller.getCurrentByPlayer, { playerTag: '#PYYG' });
    assert.equal(busy.status, 503);
    assert.equal(busy.body.code, 'SUPERCELL_BUSY');
});
