const appConfig = require('../config/appConfig');

class SupercellError extends Error {
    constructor(status, code) {
        super(`Supercell HTTP ${status}: ${code}`);
        this.status = status;
        this.code = code;
    }
}

async function getResource(path, notFoundCode) {
    if (!appConfig.supercellApiToken) {
        throw new Error('Token da Supercell não configurado.');
    }

    const response = await fetch(`https://api.clashroyale.com/v1${path}`, {
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${appConfig.supercellApiToken}`,
        },
        signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
        const code = response.status === 404 ? notFoundCode : 'SUPERCELL_ERROR';
        throw new SupercellError(response.status, code);
    }

    return response.json();
}

function getCurrentRiverRace(clanTag) {
    const tag = encodeURIComponent(clanTag || appConfig.clanTag);
    return getResource(`/clans/${tag}/currentriverrace`, 'NO_CURRENT_WAR');
}

async function getClanMembers(clanTag) {
    const tag = encodeURIComponent(clanTag || appConfig.clanTag);
    const data = await getResource(`/clans/${tag}/members`, 'CLAN_NOT_FOUND');
    return data.items || [];
}

function getPlayer(playerTag) {
    const tag = encodeURIComponent(playerTag);
    return getResource(`/players/${tag}`, 'PLAYER_NOT_FOUND');
}

module.exports = {
    SupercellError,
    getCurrentRiverRace,
    getClanMembers,
    getPlayer,
};
