const pathsLetters: Record<string, string> = {
  A: '15,83 34,43 49,13 68,52 82,83|28,57 68,52',
  B: '27,85 25,16 56,13 73,26 68,40 30,49 65,48 78,66 64,83 27,85',
  C: '77,26 57,14 32,21 18,49 28,76 54,85 77,72',
  D: '21,84 22,16 51,15 74,32 81,54 67,78 46,85 21,84',
  E: '77,14 26,17 23,81 76,84|25,50 61,48',
  F: '76,15 24,18 23,86|25,49 63,46',
  G: '77,26 57,14 32,21 18,49 28,76 54,85 77,72 76,51 54,52',
  H: '23,15 21,85|22,50 77,47|76,13 78,84',
  I: '29,15 50,16 71,15|50,16 48,84|28,84 48,84 69,83',
  J: '37,17 77,14|62,16 63,63 54,82 32,85 19,69',
  K: '23,16 23,84|76,15 24,54 43,40 79,84',
  L: '29,13 26,40 24,78 43,82 73,80',
  M: '13,84 19,16 50,58 80,16 87,84',
  N: '19,82 20,16 50,48 79,83 81,17',
  O: '49,13 71,21 82,50 71,77 48,86 24,73 18,45 28,23 49,13',
  P: '23,84 23,17 53,12 75,26 74,44 54,55 23,51',
  Q: '49,13 71,21 82,50 71,77 48,86 24,73 18,45 28,23 49,13|57,64 82,86',
  R: '23,84 23,17 53,12 75,26 74,44 54,55 23,51|48,54 79,84',
  S: '74,22 52,13 27,22 23,38 47,50 72,59 75,75 56,86 24,78',
  T: '15,17 51,15 83,17|51,15 49,52 48,87',
  U: '19,16 19,56 29,78 51,86 71,78 81,55 80,16',
  V: '14,16 30,54 49,86 70,45 82,14',
  W: '11,16 29,85 51,45 73,84 89,14',
  X: '20,18 53,52 81,83|79,15 53,52 21,84',
  Y: '17,16 49,52 82,14|49,52 51,86',
  Z: '18,17 79,16 51,50 19,83 81,82',
};
export function drawStar(container: Element, name: string) {
  const letter = name.normalize('NFD').toUpperCase().charAt(0);
  const points =
    pathsLetters[letter] ??
    '50,82 18,51 16,30 33,19 50,36 66,20 83,30 81,50 50,82';
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  for (const part of points.split('|')) {
    const line = document.createElementNS(ns, 'polyline');
    line.setAttribute('points', part);
    line.setAttribute('stroke', '#fff2ba');
    line.setAttribute('stroke-width', '3.5');
    line.setAttribute('fill', 'none');
    svg.append(line);
    for (const point of part.split(' ')) {
      const [x, y] = point.split(',');
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', x!);
      dot.setAttribute('cy', y!);
      dot.setAttribute('r', '4.4');
      dot.setAttribute('fill', '#fff9de');
      svg.append(dot);
    }
  }
  container.replaceChildren(svg);
}
