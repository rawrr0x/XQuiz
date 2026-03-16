import { Period } from '../enums/period.enum';

export const calculatePeriod = (period: Period) => {
  const dateEnd = new Date();
  dateEnd.setHours(23, 59, 59, 999);

  const dateStart = new Date();
  dateStart.setDate(dateEnd.getDate() - period);

  return {
    dateStart,
    dateEnd,
  };
};
