export function connectedPlayers(room) {
  return [...room.players.values()].filter((p) => p.connected);
}

/** ¿Han participado ya todos los jugadores conectados? */
export function everyoneDid(room, map) {
  const conn = connectedPlayers(room);
  return conn.length > 0 && conn.every((p) => map.has(p.id));
}
