const WarMemberService = require('../services/WarMemberService');
const { SupercellError } = require('../repositories/SupercellRepository');

function parseTag(value) {
    if (typeof value !== 'string') return null;

    const tag = value.trim().toUpperCase().replace(/^#/, '');
    return /^[A-Z0-9]{2,15}$/.test(tag) ? `#${tag}` : null;
}

function invalidTag(res) {
    return res.status(400).json({ code: 'INVALID_TAG', error: 'Informe uma tag válida.' });
}

function handleQueryError(res, error) {
    const message = 'Não foi possível obter dados da Guerra de Clãs';

    if (error instanceof SupercellError && error.status === 404) {
        return res.status(404).json({ code: error.code, error: message });
    }

    if (error instanceof SupercellError && error.status === 429) {
        return res.status(503).json({ code: 'SUPERCELL_BUSY', error: message });
    }

    console.error('Erro ao obter membros da guerra:', error.message);
    return res.status(500).json({ code: 'WAR_QUERY_FAILED', error: message });
}

async function getCurrent(req, res) {
    const { playerTag: rawPlayerTag, clanTag: rawClanTag } = req.query;
    const playerTag = parseTag(rawPlayerTag);
    const clanTag = parseTag(rawClanTag);

    if ((rawPlayerTag !== undefined && !playerTag) || (rawClanTag !== undefined && !clanTag)) {
        return invalidTag(res);
    }

    try {
        const data = await WarMemberService.getCurrentWarMembers(playerTag, clanTag);
        return res.status(200).json(data);
    } catch (error) {
        return handleQueryError(res, error);
    }
}

async function getCurrentByPlayer(req, res) {
    const playerTag = parseTag(req.query.playerTag);
    if (!playerTag) return invalidTag(res);

    try {
        const data = await WarMemberService.getCurrentWarMembersByPlayer(playerTag);
        if (!data) {
            return res.status(404).json({
                code: 'PLAYER_WITHOUT_CLAN',
                error: 'O jogador não está em um clã.',
            });
        }
        return res.status(200).json(data);
    } catch (error) {
        return handleQueryError(res, error);
    }
}

module.exports = {
    getCurrent,
    getCurrentByPlayer,
};
