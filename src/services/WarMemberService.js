const SupercellRepository = require('../repositories/SupercellRepository');

async function getCurrentWarMembers(
    playerTag = null,
    clanTag = null
) {
    const members = await SupercellRepository.getClanMembers(clanTag);
    const riverRace = await SupercellRepository.getCurrentRiverRace(clanTag);
    const isTrainingDay = riverRace?.periodType === 'training';

    const participants = riverRace?.clan?.participants || [];

    const participantsByTag = new Map(
        participants.map((participant) => [
            participant.tag,
            participant,
        ])
    );

    const result = members.map((member) => {
        const participant = participantsByTag.get(member.tag);

        const battlesDone = Number(participant?.decksUsedToday || 0);
        const battlesMissing = isTrainingDay
            ? 0
            : Math.max(0, 4 - battlesDone);

        let status;
        let battleStatus;

        if (isTrainingDay) {
            status = '🏋️‍♂️ dia de treino';
            battleStatus = 'training';
        } else if (battlesDone >= 4) {
            status = '✅ fez todas as batalhas';
            battleStatus = 'completed';
        } else if (battlesDone > 0) {
            status = `⚠️ faltam ${battlesMissing} batalhas`;
            battleStatus = 'inProgress';
        } else {
            status = '⏳ faltam 4 batalhas';
            battleStatus = 'pending';
        }

        return {
            tag: member.tag,
            name: member.name,
            battlesDone,
            battlesMissing,
            status,
            battleStatus,
        };
    });

    const filteredMembers = playerTag
        ? result.filter((member) => member.tag === playerTag)
        : result;

    return {
        clan: {
            name: riverRace?.clan?.name || 'Clã não encontrado',
            tag: riverRace?.clan?.tag || clanTag,
        },
        members: filteredMembers,
    };
}

async function getCurrentWarMembersByPlayer(playerTag) {
    const player = await SupercellRepository.getPlayer(playerTag);
    if (!player.clan?.tag) return null;

    const data = await getCurrentWarMembers(null, player.clan.tag);
    return { ...data, searchedPlayerTag: player.tag || playerTag };
}

module.exports = {
    getCurrentWarMembers,
    getCurrentWarMembersByPlayer,
};
