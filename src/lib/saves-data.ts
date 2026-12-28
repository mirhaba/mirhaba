/** People with "data saver" on didn't ask for background downloads: they get sounds and pages when they open them. */
export const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
