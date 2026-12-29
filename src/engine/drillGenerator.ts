const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'] as const;

const HOME_ROW = 'asdfghjkl';
const REPETITION_COUNT = 3;

function getSupportingKeys(weakKey: string): string[] {
  const rowIndex = KEYBOARD_ROWS.findIndex((row) => row.includes(weakKey));

  if (rowIndex === -1) {
    return [];
  }

  const row = KEYBOARD_ROWS[rowIndex];
  const keyIndex = row.indexOf(weakKey);

  const neighboringKeys = [row[keyIndex - 1], row[keyIndex + 1]].filter(
    (key): key is string => Boolean(key),
  );

  let anchorKeys: string[] = [];

  if (rowIndex === 0) {
    anchorKeys = [HOME_ROW[keyIndex - 1], HOME_ROW[keyIndex]].filter(
      (key): key is string => Boolean(key),
    );
  }

  if (rowIndex === 2) {
    anchorKeys = [HOME_ROW[keyIndex], HOME_ROW[keyIndex + 1]].filter(
      (key): key is string => Boolean(key),
    );
  }

  return [...new Set([...neighboringKeys, ...anchorKeys])];
}

export function generateWeakKeyDrill(weakKeys: string[]): string {
  const normalizedKeys = [
    ...new Set(
      weakKeys
        .map((key) => key.trim().toLowerCase())
        .filter((key) => /^[a-z]$/.test(key)),
    ),
  ];

  if (normalizedKeys.length === 0) {
    return '';
  }

  const drillGroups = normalizedKeys.map((weakKey) => {
    const supportingKeys = getSupportingKeys(weakKey);

    const pattern = [weakKey, ...supportingKeys, weakKey];

    return Array.from({ length: REPETITION_COUNT }, () =>
      pattern.join(' '),
    ).join(' ');
  });

  return drillGroups.join(' ');
}
