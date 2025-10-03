export function generateRoundRobin(ids, rounds = 1) {
  const teams = [...ids];
  const hasBye = teams.length % 2 === 1;
  if (hasBye) teams.push(null); // BYE
  const n = teams.length;
  const roundsCount = n - 1;
  const jornadas = [];
  for (let r = 0; r < roundsCount; r++) {
    const partidos = [];
    for (let i = 0; i < n / 2; i++) {
      const home = teams[i];
      const away = teams[n - 1 - i];
      if (home !== null && away !== null) partidos.push([home, away]);
    }
    jornadas.push(partidos);
    // rotación
    const fixed = teams[0];
    const rest = teams.slice(1);
    rest.unshift(rest.pop());
    teams.splice(0, teams.length, fixed, ...rest);
  }
  // si rounds=2, duplicamos invirtiendo localía
  if (rounds === 2) {
    const vuelta = jornadas.map((partidos) => partidos.map(([h, a]) => [a, h]));
    return jornadas.concat(vuelta);
  }
  return jornadas;
}
